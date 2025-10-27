import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  employees,
  payrollRuns,
  payrollItems,
  employeeLoans,
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import * as db from "./db";

export const payrollRouter = router({
  // ==================== EMPLOYEES ====================
  
  createEmployee: protectedProcedure
    .input(z.object({
      employeeCode: z.string(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string().optional(),
      phone: z.string().optional(),
      department: z.string().optional(),
      position: z.string().optional(),
      hireDate: z.string(),
      basicSalary: z.number(),
      housingAllowance: z.number().default(0),
      transportAllowance: z.number().default(0),
      otherAllowances: z.number().default(0),
      bankName: z.string().optional(),
      bankAccountNumber: z.string().optional(),
      iban: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(employees).values({
        companyId,
        ...input,
        hireDate: new Date(input.hireDate),
        basicSalary: Math.round(input.basicSalary * 100),
        housingAllowance: Math.round(input.housingAllowance * 100),
        transportAllowance: Math.round(input.transportAllowance * 100),
        otherAllowances: Math.round(input.otherAllowances * 100),
      });

      return { success: true, employeeId: Number(result.insertId) };
    }),

  updateEmployee: protectedProcedure
    .input(z.object({
      id: z.number(),
      employeeCode: z.string(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string().optional(),
      phone: z.string().optional(),
      department: z.string().optional(),
      position: z.string().optional(),
      hireDate: z.string(),
      basicSalary: z.number(),
      housingAllowance: z.number().default(0),
      transportAllowance: z.number().default(0),
      otherAllowances: z.number().default(0),
      bankName: z.string().optional(),
      bankAccountNumber: z.string().optional(),
      iban: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const { id, ...updateData } = input;

      await database.update(employees)
        .set({
          ...updateData,
          hireDate: new Date(updateData.hireDate),
          basicSalary: Math.round(updateData.basicSalary * 100),
          housingAllowance: Math.round(updateData.housingAllowance * 100),
          transportAllowance: Math.round(updateData.transportAllowance * 100),
          otherAllowances: Math.round(updateData.otherAllowances * 100),
        })
        .where(and(eq(employees.id, id), eq(employees.companyId, companyId)));

      return { success: true };
    }),

  listEmployees: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(employees)
      .where(eq(employees.companyId, companyId))
      .orderBy(desc(employees.createdAt));

    return results.map(emp => ({
      ...emp,
      hireDate: emp.hireDate instanceof Date ? emp.hireDate.toISOString() : emp.hireDate,
      basicSalary: emp.basicSalary / 100,
      housingAllowance: emp.housingAllowance / 100,
      transportAllowance: emp.transportAllowance / 100,
      otherAllowances: emp.otherAllowances / 100,
    }));
  }),

  // ==================== PAYROLL RUNS ====================
  
  createPayrollRun: protectedProcedure
    .input(z.object({
      payrollNumber: z.string(),
      periodStart: z.string(),
      periodEnd: z.string(),
      paymentDate: z.string(),
      employeeIds: z.array(z.number()).optional(), // If empty, process all active employees
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Get employees to process
      let employeesToProcess;
      if (input.employeeIds && input.employeeIds.length > 0) {
        employeesToProcess = await database
          .select()
          .from(employees)
          .where(and(
            eq(employees.companyId, companyId),
            eq(employees.status, "active")
          ));
        employeesToProcess = employeesToProcess.filter(e => input.employeeIds!.includes(e.id));
      } else {
        employeesToProcess = await database
          .select()
          .from(employees)
          .where(and(
            eq(employees.companyId, companyId),
            eq(employees.status, "active")
          ));
      }

      if (employeesToProcess.length === 0) {
        throw new Error("No active employees to process");
      }

      // Calculate totals
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      const payrollItemsData = [];

      for (const employee of employeesToProcess) {
        const grossSalary = employee.basicSalary + employee.housingAllowance + 
                           employee.transportAllowance + employee.otherAllowances;

        // Get active loans for deductions
        const loans = await database
          .select()
          .from(employeeLoans)
          .where(and(
            eq(employeeLoans.employeeId, employee.id),
            eq(employeeLoans.status, "active")
          ));

        let loanDeduction = 0;
        for (const loan of loans) {
          loanDeduction += loan.installmentAmount;
        }

        const totalDeduction = loanDeduction; // Can add other deductions here
        const netSalary = grossSalary - totalDeduction;

        totalGross += grossSalary;
        totalDeductions += totalDeduction;
        totalNet += netSalary;

        payrollItemsData.push({
          employeeId: employee.id,
          basicSalary: employee.basicSalary,
          housingAllowance: employee.housingAllowance,
          transportAllowance: employee.transportAllowance,
          otherAllowances: employee.otherAllowances,
          overtimePay: 0,
          grossSalary,
          absenceDeduction: 0,
          lateDeduction: 0,
          loanDeduction,
          otherDeductions: 0,
          totalDeductions: totalDeduction,
          netSalary,
        });
      }

      // Create payroll run
      const [runResult] = await database.insert(payrollRuns).values({
        companyId,
        payrollNumber: input.payrollNumber,
        periodStart: new Date(input.periodStart),
        periodEnd: new Date(input.periodEnd),
        paymentDate: new Date(input.paymentDate),
        totalGrossSalary: totalGross,
        totalDeductions,
        totalNetSalary: totalNet,
        status: "processed",
        processedAt: new Date(),
      });

      const payrollRunId = Number(runResult.insertId);

      // Create payroll items
      for (const item of payrollItemsData) {
        await database.insert(payrollItems).values({
          payrollRunId,
          ...item,
        });

        // Update loan balances
        if (item.loanDeduction > 0) {
          const loans = await database
            .select()
            .from(employeeLoans)
            .where(and(
              eq(employeeLoans.employeeId, item.employeeId),
              eq(employeeLoans.status, "active")
            ));

          for (const loan of loans) {
            const newBalance = loan.remainingBalance - loan.installmentAmount;
            await database
              .update(employeeLoans)
              .set({
                remainingBalance: newBalance,
                status: newBalance <= 0 ? "paid" : "active",
              })
              .where(eq(employeeLoans.id, loan.id));
          }
        }
      }

      // Create journal entry
      const jeId = await db.createJournalEntry({
        companyId,
        entryDate: new Date(input.paymentDate),
        entryNumber: `PAY-${input.payrollNumber}`,
        description: `Payroll ${input.payrollNumber}`,
        reference: `Period: ${input.periodStart} to ${input.periodEnd}`,
        status: "posted",
        createdBy: ctx.user.id,
      });

      // Find salary and payable accounts
      const accounts = await db.getAccountsByCompany(companyId);
      const salaryExpenseAccount = accounts.find(a => 
        a.name.toLowerCase().includes("salary") || 
        a.name.toLowerCase().includes("payroll") ||
        a.name.toLowerCase().includes("wages")
      );
      const salaryPayableAccount = accounts.find(a => 
        a.name.toLowerCase().includes("salary payable") || 
        a.name.toLowerCase().includes("payroll payable") ||
        a.name.toLowerCase().includes("wages payable")
      );

      if (!salaryExpenseAccount || !salaryPayableAccount) {
        throw new Error("Salary Expense or Salary Payable account not found in Chart of Accounts");
      }

      // Dr: Salary Expense (gross salary)
      // Cr: Salary Payable (net salary)
      await db.createJournalEntryLines([
        { journalEntryId: jeId, accountId: salaryExpenseAccount.id, debit: totalGross, credit: 0, lineNumber: 1 },
        { journalEntryId: jeId, accountId: salaryPayableAccount.id, debit: 0, credit: totalNet, lineNumber: 2 },
      ]);

      // If there are deductions, add them
      if (totalDeductions > 0) {
        const deductionsAccount = accounts.find(a => 
          a.name.toLowerCase().includes("deduction") ||
          a.name.toLowerCase().includes("loan")
        );
        if (deductionsAccount) {
          await db.createJournalEntryLines([
            { journalEntryId: jeId, accountId: deductionsAccount.id, debit: 0, credit: totalDeductions, lineNumber: 3 },
          ]);
        }
      }

      // Link journal entry
      await database
        .update(payrollRuns)
        .set({ journalEntryId: jeId })
        .where(eq(payrollRuns.id, payrollRunId));

      return { success: true, payrollRunId, journalEntryId: jeId };
    }),

  listPayrollRuns: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(payrollRuns)
      .where(eq(payrollRuns.companyId, companyId))
      .orderBy(desc(payrollRuns.createdAt));

    return results.map(run => ({
      ...run,
      totalGrossSalary: run.totalGrossSalary / 100,
      totalDeductions: run.totalDeductions / 100,
      totalNetSalary: run.totalNetSalary / 100,
    }));
  }),

  getPayrollDetails: protectedProcedure
    .input(z.object({
      payrollRunId: z.number(),
    }))
    .query(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const items = await database
        .select()
        .from(payrollItems)
        .where(eq(payrollItems.payrollRunId, input.payrollRunId));

      return items.map(item => ({
        ...item,
        basicSalary: item.basicSalary / 100,
        housingAllowance: item.housingAllowance / 100,
        transportAllowance: item.transportAllowance / 100,
        otherAllowances: item.otherAllowances / 100,
        overtimePay: item.overtimePay / 100,
        grossSalary: item.grossSalary / 100,
        absenceDeduction: item.absenceDeduction / 100,
        lateDeduction: item.lateDeduction / 100,
        loanDeduction: item.loanDeduction / 100,
        otherDeductions: item.otherDeductions / 100,
        totalDeductions: item.totalDeductions / 100,
        netSalary: item.netSalary / 100,
      }));
    }),

  // ==================== EMPLOYEE LOANS ====================
  
  createLoan: protectedProcedure
    .input(z.object({
      employeeId: z.number(),
      loanNumber: z.string(),
      loanAmount: z.number(),
      installmentAmount: z.number(),
      loanDate: z.string(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(employeeLoans).values({
        companyId,
        employeeId: input.employeeId,
        loanNumber: input.loanNumber,
        loanAmount: Math.round(input.loanAmount * 100),
        installmentAmount: Math.round(input.installmentAmount * 100),
        remainingBalance: Math.round(input.loanAmount * 100),
        loanDate: new Date(input.loanDate),
        notes: input.notes,
      });

      return { success: true, loanId: Number(result.insertId) };
    }),

  listLoans: protectedProcedure
    .input(z.object({
      employeeId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const whereConditions = input.employeeId
        ? and(
            eq(employeeLoans.companyId, companyId),
            eq(employeeLoans.employeeId, input.employeeId)
          )
        : eq(employeeLoans.companyId, companyId);

      const results = await database
        .select()
        .from(employeeLoans)
        .where(whereConditions)
        .orderBy(desc(employeeLoans.createdAt));

      return results.map(loan => ({
        ...loan,
        loanAmount: loan.loanAmount / 100,
        installmentAmount: loan.installmentAmount / 100,
        remainingBalance: loan.remainingBalance / 100,
      }));
    }),
});
