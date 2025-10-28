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
            accountId: account.id,
            accountCode: account.code,
            accountName: account.name,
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

      const getAccountBalance = async (accountId: number, category: string) => {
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
        
        // Revenue has credit balance, Expenses/COGS have debit balance
        if (category === 'revenue') {
          return (totalCredit - totalDebit) / 100;
        } else {
          return (totalDebit - totalCredit) / 100;
        }
      };

      const revenue = await Promise.all(
        accountsList
          .filter(acc => acc.category === "revenue")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'revenue'),
          }))
      );

      const costOfSales = await Promise.all(
        accountsList
          .filter(acc => acc.category === "cost_of_sales")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'cost_of_sales'),
          }))
      );

      // Import expense type constants
      const { OPERATING_EXPENSE_TYPES, ADMINISTRATIVE_EXPENSE_TYPES, SELLING_EXPENSE_TYPES, FINANCIAL_EXPENSE_TYPES } = await import('../shared/accountTypes');

      // Classify expenses by type
      const operatingExpenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense" && OPERATING_EXPENSE_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'expense'),
          }))
      );

      const administrativeExpenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense" && ADMINISTRATIVE_EXPENSE_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'expense'),
          }))
      );

      const sellingExpenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense" && SELLING_EXPENSE_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'expense'),
          }))
      );

      const financialExpenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense" && FINANCIAL_EXPENSE_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'expense'),
          }))
      );

      const otherExpenses = await Promise.all(
        accountsList
          .filter(acc => acc.category === "expense" && ![...OPERATING_EXPENSE_TYPES, ...ADMINISTRATIVE_EXPENSE_TYPES, ...SELLING_EXPENSE_TYPES, ...FINANCIAL_EXPENSE_TYPES].includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'expense'),
          }))
      );

      const totalRevenue = revenue.reduce((sum, item) => sum + item.amount, 0);
      const totalCostOfSales = costOfSales.reduce((sum, item) => sum + item.amount, 0);
      
      const totalOperatingExpenses = operatingExpenses.reduce((sum, item) => sum + item.amount, 0);
      const totalAdministrativeExpenses = administrativeExpenses.reduce((sum, item) => sum + item.amount, 0);
      const totalSellingExpenses = sellingExpenses.reduce((sum, item) => sum + item.amount, 0);
      const totalFinancialExpenses = financialExpenses.reduce((sum, item) => sum + item.amount, 0);
      const totalOtherExpenses = otherExpenses.reduce((sum, item) => sum + item.amount, 0);
      const totalExpenses = totalOperatingExpenses + totalAdministrativeExpenses + totalSellingExpenses + totalFinancialExpenses + totalOtherExpenses;
      
      const grossProfit = totalRevenue - totalCostOfSales;
      const operatingIncome = grossProfit - totalOperatingExpenses;
      const netProfit = grossProfit - totalExpenses;

      return {
        revenue: revenue.filter(r => r.amount > 0),
        costOfSales: costOfSales.filter(c => c.amount > 0),
        operatingExpenses: operatingExpenses.filter(e => e.amount > 0),
        administrativeExpenses: administrativeExpenses.filter(e => e.amount > 0),
        sellingExpenses: sellingExpenses.filter(e => e.amount > 0),
        financialExpenses: financialExpenses.filter(e => e.amount > 0),
        otherExpenses: otherExpenses.filter(e => e.amount > 0),
        totalRevenue,
        totalCostOfSales,
        totalOperatingExpenses,
        totalAdministrativeExpenses,
        totalSellingExpenses,
        totalFinancialExpenses,
        totalOtherExpenses,
        totalExpenses,
        grossProfit,
        operatingIncome,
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

      const getAccountBalance = async (accountId: number, category: string) => {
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
        
        // Assets have debit balance, Liabilities/Equity have credit balance
        if (category === 'asset') {
          return (totalDebit - totalCredit) / 100;
        } else {
          return (totalCredit - totalDebit) / 100;
        }
      };

      // Import standardized account types
      const { CURRENT_ASSET_TYPES, FIXED_ASSET_TYPES, CURRENT_LIABILITY_TYPES, LONG_TERM_LIABILITY_TYPES } = await import('../shared/accountTypes');

      // Group assets by type (Current Assets: Cash, Bank, AR, Other Current Assets)
      const currentAssets = await Promise.all(
        accountsList
          .filter(acc => acc.category === "asset" && CURRENT_ASSET_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'asset'),
          }))
      );

      const fixedAssets = await Promise.all(
        accountsList
          .filter(acc => acc.category === "asset" && FIXED_ASSET_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'asset'),
          }))
      );

      const otherAssets = await Promise.all(
        accountsList
          .filter(acc => acc.category === "asset" && ![...CURRENT_ASSET_TYPES, ...FIXED_ASSET_TYPES].includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'asset'),
          }))
      );

      // Group liabilities by type (Current Liabilities: AP, Credit Card, Other Current Liabilities)
      const currentLiabilities = await Promise.all(
        accountsList
          .filter(acc => acc.category === "liability" && CURRENT_LIABILITY_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'liability'),
          }))
      );

      const longTermLiabilities = await Promise.all(
        accountsList
          .filter(acc => acc.category === "liability" && LONG_TERM_LIABILITY_TYPES.includes(acc.accountType))
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'liability'),
          }))
      );

      const equity = await Promise.all(
        accountsList
          .filter(acc => acc.category === "equity")
          .map(async (acc) => ({
            accountId: acc.id,
            accountName: acc.name,
            amount: await getAccountBalance(acc.id, 'equity'),
          }))
      );

      const totalCurrentAssets = currentAssets.reduce((sum, item) => sum + item.amount, 0);
      const totalFixedAssets = fixedAssets.reduce((sum, item) => sum + item.amount, 0);
      const totalOtherAssets = otherAssets.reduce((sum, item) => sum + item.amount, 0);
      const totalAssets = totalCurrentAssets + totalFixedAssets + totalOtherAssets;

      const totalCurrentLiabilities = currentLiabilities.reduce((sum, item) => sum + item.amount, 0);
      const totalLongTermLiabilities = longTermLiabilities.reduce((sum, item) => sum + item.amount, 0);
      const totalLiabilities = totalCurrentLiabilities + totalLongTermLiabilities;

      const totalEquity = equity.reduce((sum, item) => sum + item.amount, 0);

      return {
        currentAssets: currentAssets.filter(a => a.amount > 0),
        fixedAssets: fixedAssets.filter(a => a.amount > 0),
        otherAssets: otherAssets.filter(a => a.amount > 0),
        currentLiabilities: currentLiabilities.filter(l => l.amount > 0),
        longTermLiabilities: longTermLiabilities.filter(l => l.amount > 0),
        equity: equity.filter(e => e.amount > 0),
        totalCurrentAssets,
        totalFixedAssets,
        totalOtherAssets,
        totalAssets,
        totalCurrentLiabilities,
        totalLongTermLiabilities,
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

      // Get cash accounts (Banks and Cash from accountType)
      const cashAccounts = accountsList.filter(acc => 
        acc.accountType?.toLowerCase().includes('cash') || 
        acc.accountType?.toLowerCase().includes('bank') ||
        acc.name?.toLowerCase().includes('cash') ||
        acc.name?.toLowerCase().includes('bank')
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
