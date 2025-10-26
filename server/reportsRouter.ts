import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { chartOfAccounts, journalEntries, journalEntryLines } from "../drizzle/schema";
import { and, between, eq, gte, lte, sql } from "drizzle-orm";

export const reportsRouter = router({
  trialBalance: protectedProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Get all accounts with their balances
      const accountsList = await db
        .select()
        .from(chartOfAccounts)
        .where(eq(chartOfAccounts.companyId, companyId));

      const accountsWithBalances = await Promise.all(
        accountsList.map(async (account) => {
          const lines = await db
            .select()
            .from(journalEntryLines)
            .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
            .where(
              and(
                eq(journalEntryLines.accountId, account.id),
                gte(journalEntries.entryDate, new Date(input.startDate)),
                lte(journalEntries.entryDate, new Date(input.endDate))
              )
            );

          // Calculate transaction balances from journal entries
          const transactionDebit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.debit), 0);
          const transactionCredit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.credit), 0);

          // Add opening balances from chart of accounts
          const totalDebit = (Number(account.openingDebit) + transactionDebit) / 100;
          const totalCredit = (Number(account.openingCredit) + transactionCredit) / 100;

          return {
            ...account,
            debit: totalDebit,
            credit: totalCredit,
          };
        })
      );

      const totalDebit = accountsWithBalances.reduce((sum, acc) => sum + acc.debit, 0);
      const totalCredit = accountsWithBalances.reduce((sum, acc) => sum + acc.credit, 0);

      return {
        accounts: accountsWithBalances.filter(acc => acc.debit > 0 || acc.credit > 0),
        totalDebit,
        totalCredit,
      };
    }),

  incomeStatement: protectedProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const accountsList = await db
        .select()
        .from(chartOfAccounts)
        .where(eq(chartOfAccounts.companyId, companyId));

      const getAccountBalance = async (accountId: number) => {
        // Get account opening balances
        const account = accountsList.find(a => a.id === accountId);
        const openingDebit = Number(account?.openingDebit || 0);
        const openingCredit = Number(account?.openingCredit || 0);

        // Get transaction balances
        const lines = await db
          .select()
          .from(journalEntryLines)
          .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
          .where(
            and(
              eq(journalEntryLines.accountId, accountId),
              gte(journalEntries.entryDate, new Date(input.startDate)),
              lte(journalEntries.entryDate, new Date(input.endDate))
            )
          );

        const transactionDebit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.debit), 0);
        const transactionCredit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.credit), 0);
        
        // Total = opening + transactions
        const totalCredit = openingCredit + transactionCredit;
        const totalDebit = openingDebit + transactionDebit;
        
        return (totalCredit - totalDebit) / 100; // Revenue/Income is credit balance
      };

      const revenue = await Promise.all(
        accountsList
          .filter(acc => acc.category === "revenue")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id),
          }))
      );

      const costOfSales = await Promise.all(
        accountsList
          .filter(acc => acc.category === "cost_of_sales")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id),
          }))
      );

      const expenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id),
          }))
      );

      const totalRevenue = revenue.reduce((sum, item) => sum + item.amount, 0);
      const totalCostOfSales = costOfSales.reduce((sum, item) => sum + item.amount, 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
      const grossProfit = totalRevenue - totalCostOfSales;
      const netProfit = grossProfit - totalExpenses;

      return {
        revenue: revenue.filter(r => r.amount > 0),
        costOfSales: costOfSales.filter(c => c.amount > 0),
        expenses: expenses.filter(e => e.amount > 0),
        totalRevenue,
        totalCostOfSales,
        totalExpenses,
        grossProfit,
        netProfit,
      };
    }),

  balanceSheet: protectedProcedure
    .input(z.object({
      asOfDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const accountsList = await db
        .select()
        .from(chartOfAccounts)
        .where(eq(chartOfAccounts.companyId, companyId));

      const getAccountBalance = async (accountId: number) => {
        // Get account opening balances
        const account = accountsList.find(a => a.id === accountId);
        const openingDebit = Number(account?.openingDebit || 0);
        const openingCredit = Number(account?.openingCredit || 0);

        // Get transaction balances
        const lines = await db
          .select()
          .from(journalEntryLines)
          .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
          .where(
            and(
              eq(journalEntryLines.accountId, accountId),
              lte(journalEntries.entryDate, new Date(input.asOfDate))
            )
          );

        const transactionDebit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.debit), 0);
        const transactionCredit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.credit), 0);
        
        // Total = opening + transactions
        const totalDebit = openingDebit + transactionDebit;
        const totalCredit = openingCredit + transactionCredit;
        
        return (totalDebit - totalCredit) / 100; // Assets/Expenses are debit balance
      };

      const assets = await Promise.all(
        accountsList
          .filter(acc => acc.category === "asset")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id),
          }))
      );

      const liabilities = await Promise.all(
        accountsList
          .filter(acc => acc.category === "liability")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: Math.abs(await getAccountBalance(acc.id)),
          }))
      );

      const equity = await Promise.all(
        accountsList
          .filter(acc => acc.category === "equity")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: Math.abs(await getAccountBalance(acc.id)),
          }))
      );

      const totalAssets = assets.reduce((sum, item) => sum + item.amount, 0);
      const totalLiabilities = liabilities.reduce((sum, item) => sum + item.amount, 0);
      const totalEquity = equity.reduce((sum, item) => sum + item.amount, 0);

      return {
        assets: assets.filter(a => a.amount > 0),
        liabilities: liabilities.filter(l => l.amount > 0),
        equity: equity.filter(e => e.amount > 0),
        totalAssets,
        totalLiabilities,
        totalEquity,
        totalLiabilitiesAndEquity: totalLiabilities + totalEquity,
      };
    }),

  equityStatement: protectedProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const accountsList = await db
        .select()
        .from(chartOfAccounts)
        .where(eq(chartOfAccounts.companyId, companyId));

      const getAccountBalance = async (accountId: number) => {
        const account = accountsList.find(a => a.id === accountId);
        const openingDebit = Number(account?.openingDebit || 0);
        const openingCredit = Number(account?.openingCredit || 0);

        const lines = await db
          .select()
          .from(journalEntryLines)
          .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
          .where(
            and(
              eq(journalEntryLines.accountId, accountId),
              gte(journalEntries.entryDate, new Date(input.startDate)),
              lte(journalEntries.entryDate, new Date(input.endDate))
            )
          );

        const transactionDebit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.debit), 0);
        const transactionCredit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.credit), 0);
        
        return {
          opening: (openingCredit - openingDebit) / 100,
          changes: (transactionCredit - transactionDebit) / 100,
          closing: ((openingCredit + transactionCredit) - (openingDebit + transactionDebit)) / 100
        };
      };

      const equityAccounts = await Promise.all(
        accountsList
          .filter(acc => acc.category === "equity")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            ...await getAccountBalance(acc.id)
          }))
      );

      const totalOpening = equityAccounts.reduce((sum, item) => sum + item.opening, 0);
      const totalChanges = equityAccounts.reduce((sum, item) => sum + item.changes, 0);
      const totalClosing = equityAccounts.reduce((sum, item) => sum + item.closing, 0);

      return {
        equityAccounts,
        totalOpening,
        totalChanges,
        totalClosing,
      };
    }),

  cashFlow: protectedProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Get all accounts
      const accountsList = await db
        .select()
        .from(chartOfAccounts)
        .where(eq(chartOfAccounts.companyId, companyId));

      // Get cash accounts (Banks and Cash category)
      const cashAccounts = accountsList.filter(acc => 
        acc.category?.toLowerCase().includes('cash') || 
        acc.category?.toLowerCase().includes('bank')
      );

      // Calculate cash flow for each cash account
      const getAccountCashFlow = async (accountId: number) => {
        const account = accountsList.find(a => a.id === accountId);
        const openingDebit = Number(account?.openingDebit || 0);
        const openingCredit = Number(account?.openingCredit || 0);

        const lines = await db
          .select()
          .from(journalEntryLines)
          .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
          .where(
            and(
              eq(journalEntryLines.accountId, accountId),
              gte(journalEntries.entryDate, new Date(input.startDate)),
              lte(journalEntries.entryDate, new Date(input.endDate))
            )
          );

        const transactionDebit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.debit), 0);
        const transactionCredit = lines.reduce((sum, line) => sum + Number(line.journalEntryLines.credit), 0);
        
        return {
          opening: (openingDebit - openingCredit) / 100,
          inflow: transactionDebit / 100,
          outflow: transactionCredit / 100,
          closing: ((openingDebit + transactionDebit) - (openingCredit + transactionCredit)) / 100
        };
      };

      const cashFlows = await Promise.all(
        cashAccounts.map(async (acc) => ({
          accountName: acc.name,
          ...await getAccountCashFlow(acc.id)
        }))
      );

      const totalOpening = cashFlows.reduce((sum, cf) => sum + cf.opening, 0);
      const totalInflow = cashFlows.reduce((sum, cf) => sum + cf.inflow, 0);
      const totalOutflow = cashFlows.reduce((sum, cf) => sum + cf.outflow, 0);
      const totalClosing = cashFlows.reduce((sum, cf) => sum + cf.closing, 0);

      return {
        cashAccounts: cashFlows,
        totalOpening,
        totalInflow,
        totalOutflow,
        netCashChange: totalInflow - totalOutflow,
        totalClosing,
      };
    }),
});
