import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { vatTransactions, vatReturns, corporateTaxReturns } from "../drizzle/schema";
import { and, between, eq, gte, lte, sql } from "drizzle-orm";

export const vatRouter = router({
  // Create VAT transaction
  createVatTransaction: protectedProcedure
    .input(z.object({
      transactionDate: z.string(),
      transactionType: z.enum(["sale", "purchase", "import", "export"]),
      vatType: z.enum(["standard", "zero_rated", "exempt", "out_of_scope", "reverse_charge"]),
      vatRate: z.number().default(5),
      netAmount: z.number(),
      invoiceNumber: z.string().optional(),
      supplierTrn: z.string().optional(),
      customerTrn: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Calculate VAT amount
      const netAmountFils = Math.round(input.netAmount * 100);
      const vatAmountFils = Math.round((netAmountFils * input.vatRate) / 100);
      const grossAmountFils = netAmountFils + vatAmountFils;

      // Determine VAT direction
      const isInputVat = input.transactionType === "purchase" || input.transactionType === "import";
      const isOutputVat = input.transactionType === "sale" || input.transactionType === "export";

      await db.insert(vatTransactions).values({
        companyId,
        transactionDate: new Date(input.transactionDate),
        transactionType: input.transactionType,
        vatType: input.vatType,
        vatRate: input.vatRate,
        netAmount: netAmountFils,
        vatAmount: vatAmountFils,
        grossAmount: grossAmountFils,
        isInputVat,
        isOutputVat,
        isBlocked: false,
        invoiceNumber: input.invoiceNumber,
        supplierTrn: input.supplierTrn,
        customerTrn: input.customerTrn,
        description: input.description,
      });

      return { success: true };
    }),

  // List VAT transactions
  listVatTransactions: protectedProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const conditions = [eq(vatTransactions.companyId, companyId)];
      
      if (input.startDate && input.endDate) {
        conditions.push(
          gte(vatTransactions.transactionDate, new Date(input.startDate)),
          lte(vatTransactions.transactionDate, new Date(input.endDate))
        );
      }

      const transactions = await db
        .select()
        .from(vatTransactions)
        .where(and(...conditions))
        .orderBy(sql`${vatTransactions.transactionDate} DESC`);

      return transactions.map(t => ({
        ...t,
        netAmount: t.netAmount / 100,
        vatAmount: t.vatAmount / 100,
        grossAmount: t.grossAmount / 100,
      }));
    }),

  // Generate VAT Return (Form 201)
  generateVatReturn: protectedProcedure
    .input(z.object({
      periodStart: z.string(),
      periodEnd: z.string(),
      returnPeriod: z.enum(["monthly", "quarterly"]),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Get all VAT transactions for the period
      const transactions = await db
        .select()
        .from(vatTransactions)
        .where(
          and(
            eq(vatTransactions.companyId, companyId),
            gte(vatTransactions.transactionDate, new Date(input.periodStart)),
            lte(vatTransactions.transactionDate, new Date(input.periodEnd))
          )
        );

      // Calculate Form 201 boxes
      let box1 = 0, box2 = 0, box4 = 0, box5 = 0, box6 = 0, box8 = 0, box9 = 0;

      transactions.forEach(t => {
        if (t.isOutputVat) {
          // Sales/Output VAT
          if (t.vatType === "standard") {
            box1 += t.netAmount; // Standard rated supplies
            box2 += t.vatAmount; // Output VAT
          } else if (t.vatType === "zero_rated") {
            box4 += t.netAmount; // Zero-rated supplies
          } else if (t.vatType === "exempt") {
            box5 += t.netAmount; // Exempt supplies
          }
        }

        if (t.isInputVat && !t.isBlocked) {
          // Purchases/Input VAT (recoverable)
          if (t.transactionType === "import") {
            box6 += t.netAmount; // Goods imported
          }
          if (t.vatType === "standard") {
            box8 += t.netAmount; // Standard rated expenses
            box9 += t.vatAmount; // Recoverable VAT
          }
        }
      });

      // Box 11: Net VAT = Output VAT - Input VAT
      const box11 = box2 - box9;

      // Create VAT return
      const [result] = await db.insert(vatReturns).values({
        companyId,
        periodStart: new Date(input.periodStart),
        periodEnd: new Date(input.periodEnd),
        returnPeriod: input.returnPeriod,
        box1StandardSupplies: box1,
        box2StandardVat: box2,
        box3TouristRefunds: 0,
        box4ZeroRatedSupplies: box4,
        box5ExemptSupplies: box5,
        box6GoodsImported: box6,
        box7ImportAdjustments: 0,
        box8StandardExpenses: box8,
        box9RecoverableVat: box9,
        box10VatAdjustments: 0,
        box11NetVat: box11,
        status: "draft",
      });

      return { success: true, returnId: result.insertId };
    }),

  // List VAT returns
  listVatReturns: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const returns = await db
      .select()
      .from(vatReturns)
      .where(eq(vatReturns.companyId, companyId))
      .orderBy(sql`${vatReturns.periodEnd} DESC`);

    return returns.map(r => ({
      ...r,
      box1StandardSupplies: r.box1StandardSupplies / 100,
      box2StandardVat: r.box2StandardVat / 100,
      box3TouristRefunds: r.box3TouristRefunds / 100,
      box4ZeroRatedSupplies: r.box4ZeroRatedSupplies / 100,
      box5ExemptSupplies: r.box5ExemptSupplies / 100,
      box6GoodsImported: r.box6GoodsImported / 100,
      box7ImportAdjustments: r.box7ImportAdjustments / 100,
      box8StandardExpenses: r.box8StandardExpenses / 100,
      box9RecoverableVat: r.box9RecoverableVat / 100,
      box10VatAdjustments: r.box10VatAdjustments / 100,
      box11NetVat: r.box11NetVat / 100,
    }));
  }),

  // Submit VAT return
  submitVatReturn: protectedProcedure
    .input(z.object({ returnId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(vatReturns)
        .set({
          status: "submitted",
          submittedAt: new Date(),
          submittedBy: ctx.user.id,
        })
        .where(eq(vatReturns.id, input.returnId));

      return { success: true };
    }),

  // Calculate Corporate Tax
  calculateCorporateTax: protectedProcedure
    .input(z.object({
      taxYear: z.number(),
      periodStart: z.string(),
      periodEnd: z.string(),
      accountingProfit: z.number(),
      taxAdjustments: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const accountingProfitFils = Math.round(input.accountingProfit * 100);
      const taxAdjustmentsFils = Math.round(input.taxAdjustments * 100);
      const taxableIncomeFils = accountingProfitFils + taxAdjustmentsFils;

      const threshold = 37500000; // 375,000 AED in fils
      const taxableAmountFils = Math.max(0, taxableIncomeFils - threshold);
      const taxDueFils = Math.round((taxableAmountFils * 9) / 100);

      await db.insert(corporateTaxReturns).values({
        companyId,
        taxYear: input.taxYear,
        periodStart: new Date(input.periodStart),
        periodEnd: new Date(input.periodEnd),
        accountingProfit: accountingProfitFils,
        taxAdjustments: taxAdjustmentsFils,
        taxableIncome: taxableIncomeFils,
        taxFreeThreshold: threshold,
        taxableAmount: taxableAmountFils,
        taxRate: 9,
        taxDue: taxDueFils,
        taxPaid: 0,
        taxCredits: 0,
        netTaxPayable: taxDueFils,
        status: "draft",
      });

      return { success: true, taxDue: taxDueFils / 100 };
    }),

  // List Corporate Tax returns
  listCorporateTaxReturns: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const returns = await db
      .select()
      .from(corporateTaxReturns)
      .where(eq(corporateTaxReturns.companyId, companyId))
      .orderBy(sql`${corporateTaxReturns.taxYear} DESC`);

    return returns.map(r => ({
      ...r,
      accountingProfit: r.accountingProfit / 100,
      taxAdjustments: r.taxAdjustments / 100,
      taxableIncome: r.taxableIncome / 100,
      taxFreeThreshold: r.taxFreeThreshold / 100,
      taxableAmount: r.taxableAmount / 100,
      taxDue: r.taxDue / 100,
      taxPaid: r.taxPaid / 100,
      taxCredits: r.taxCredits / 100,
      netTaxPayable: r.netTaxPayable / 100,
    }));
  }),
});
