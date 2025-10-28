import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  costCenters,
  bankAccounts,
  bankReconciliations,
  bankReconciliationItems,
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const advancedRouter = router({
  // ==================== COST CENTERS ====================
  
  createCostCenter: protectedProcedure
    .input(z.object({
      code: z.string(),
      name: z.string(),
      description: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(costCenters).values({
        companyId,
        code: input.code,
        name: input.name,
        description: input.description,
      });

      return { success: true, costCenterId: Number(result.insertId) };
    }),

  listCostCenters: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    return await database
      .select()
      .from(costCenters)
      .where(eq(costCenters.companyId, companyId))
      .orderBy(costCenters.code);
  }),

  // ==================== BANK ACCOUNTS ====================
  
  createBankAccount: protectedProcedure
    .input(z.object({
      accountId: z.number(),
      bankName: z.string(),
      accountNumber: z.string(),
      iban: z.string().optional(),
      currency: z.string().default("AED"),
      currentBalance: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(bankAccounts).values({
        companyId,
        accountId: input.accountId,
        bankName: input.bankName,
        accountNumber: input.accountNumber,
        iban: input.iban,
        currency: input.currency,
        currentBalance: Math.round(input.currentBalance * 100),
      });

      return { success: true, bankAccountId: Number(result.insertId) };
    }),

  listBankAccounts: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.companyId, companyId))
      .orderBy(desc(bankAccounts.createdAt));

    return results.map(acc => ({
      ...acc,
      currentBalance: acc.currentBalance / 100,
    }));
  }),

  // ==================== BANK RECONCILIATION ====================
  
  createReconciliation: protectedProcedure
    .input(z.object({
      bankAccountId: z.number(),
      reconciliationNumber: z.string(),
      reconciliationDate: z.string(),
      statementDate: z.string(),
      statementBalance: z.number(),
      bookBalance: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(bankReconciliations).values({
        companyId,
        bankAccountId: input.bankAccountId,
        reconciliationNumber: input.reconciliationNumber,
        reconciliationDate: new Date(input.reconciliationDate),
        statementDate: new Date(input.statementDate),
        statementBalance: Math.round(input.statementBalance * 100),
        bookBalance: Math.round(input.bookBalance * 100),
        status: "draft",
      });

      return { success: true, reconciliationId: Number(result.insertId) };
    }),

  addReconciliationItem: protectedProcedure
    .input(z.object({
      reconciliationId: z.number(),
      transactionType: z.enum(["deposit_in_transit", "outstanding_check", "bank_charge", "bank_interest", "error"]),
      description: z.string(),
      amount: z.number(),
      transactionDate: z.string(),
      journalEntryId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const [result] = await database.insert(bankReconciliationItems).values({
        reconciliationId: input.reconciliationId,
        transactionType: input.transactionType,
        description: input.description,
        amount: Math.round(input.amount * 100),
        transactionDate: new Date(input.transactionDate),
        journalEntryId: input.journalEntryId,
      });

      return { success: true, itemId: Number(result.insertId) };
    }),

  listReconciliations: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(bankReconciliations)
      .where(eq(bankReconciliations.companyId, companyId))
      .orderBy(desc(bankReconciliations.createdAt));

    return results.map(rec => ({
      ...rec,
      statementBalance: rec.statementBalance / 100,
      bookBalance: rec.bookBalance / 100,
    }));
  }),

  getReconciliationItems: protectedProcedure
    .input(z.object({
      reconciliationId: z.number(),
    }))
    .query(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const results = await database
        .select()
        .from(bankReconciliationItems)
        .where(eq(bankReconciliationItems.reconciliationId, input.reconciliationId));

      return results.map(item => ({
        ...item,
        amount: item.amount / 100,
      }));
    }),

  completeReconciliation: protectedProcedure
    .input(z.object({
      reconciliationId: z.number(),
    }))
    .mutation(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .update(bankReconciliations)
        .set({
          status: "completed",
          completedAt: new Date(),
        })
        .where(eq(bankReconciliations.id, input.reconciliationId));

      return { success: true };
    }),
});
