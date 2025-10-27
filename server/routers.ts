import { TRPCError } from "@trpc/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { salesInvoiceRouter, cashReceiptRouter, cashPaymentRouter } from "./transactionRouters";
import { reportsRouter } from "./reportsRouter";
import { vatRouter } from "./vatRouter";
import { procurementRouter } from "./procurementRouter";
import { inventoryRouter } from "./inventoryRouter";
import { payrollRouter } from "./payrollRouter";
import { advancedRouter } from "./advancedRouter";
import { authRouter } from "./authRouter";

import { sdk } from "./_core/sdk";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Client user procedure (must belong to a company)
const clientProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user.companyId && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Company access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  // Use the new authRouter with email/password authentication
  auth: authRouter,

  // Company Management
  company: router({
    // Register a new company (public - for initial registration)
    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          tradeLicenseNo: z.string().min(1),
          taxRegistrationNo: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().email().optional(),
          address: z.string().optional(),
          industry: z.string().optional(),
          legalStructure: z.string().optional(),
          financialYearStart: z.string().optional(),
          vatPeriod: z.enum(["monthly", "quarterly"]).optional(),
          userName: z.string().min(1),
          userEmail: z.string().email(),
          password: z.string().min(6),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Check if trade license already exists
        const existing = await db.getCompanyByTradeLicense(input.tradeLicenseNo);
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Trade license number already registered",
          });
        }

        // Check if user email already exists
        const existingUser = await db.getUserByEmail(input.userEmail);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email already registered",
          });
        }

        // Create company
        const companyId = await db.createCompany({
          name: input.name,
          tradeLicenseNo: input.tradeLicenseNo,
          taxRegistrationNo: input.taxRegistrationNo,
          phone: input.phone,
          email: input.email,
          address: input.address,
          industry: input.industry,
          legalStructure: input.legalStructure,
          financialYearStart: input.financialYearStart,
          vatPeriod: input.vatPeriod,
          subscriptionStatus: "pending",
          subscriptionTier: "basic",
        });

        // Create user account for the company
        const userId = await db.createUser({
          name: input.userName,
          email: input.userEmail,
          password: input.password,
          role: "client",
          companyId: companyId,
          isActive: 1,
        });

        // Create session for auto-login
        const sessionToken = await sdk.createSessionToken(input.userEmail, {
          name: input.userName,
          expiresInMs: 365 * 24 * 60 * 60 * 1000, // 1 year
        });

        ctx.res.setHeader(
          "Set-Cookie",
          `${COOKIE_NAME}=${sessionToken}; ${getSessionCookieOptions(ctx.req)}`
        );

        return { companyId, userId, success: true };
      }),

    // Get company details (for authenticated users)
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        // Admin can view any company, users can only view their own
        if (ctx.user.role !== "admin" && ctx.user.companyId !== input.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const company = await db.getCompanyById(input.id);
        if (!company) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Company not found" });
        }

        return company;
      }),

    // Get current user's company
    getMy: clientProcedure.query(async ({ ctx }) => {
      console.log('[company.getMy] User:', { id: ctx.user.id, email: ctx.user.email, companyId: ctx.user.companyId });
      
      if (!ctx.user.companyId) {
        console.log('[company.getMy] No companyId, returning null');
        return null;
      }

      const company = await db.getCompanyById(ctx.user.companyId);
      console.log('[company.getMy] Company found:', company ? { id: company.id, name: company.name } : null);
      return company || null;
    }),

    // Admin: List all companies
    listAll: adminProcedure.query(async () => {
      return await db.getAllCompanies();
    }),

    // Admin: List companies by status
    listByStatus: adminProcedure
      .input(z.object({ status: z.enum(["pending", "active", "suspended", "cancelled"]) }))
      .query(async ({ input }) => {
        return await db.getCompaniesByStatus(input.status);
      }),

    // Admin: Approve subscription
    approveSubscription: adminProcedure
      .input(
        z.object({
          companyId: z.number(),
          tier: z.enum(["basic", "primary", "premium", "enterprise"]),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateCompany(input.companyId, {
          subscriptionStatus: "active",
          subscriptionTier: input.tier,
          subscriptionStartDate: input.startDate || new Date(),
          subscriptionEndDate: input.endDate,
        });

        await db.createAuditLog({
          companyId: input.companyId,
          userId: 0, // System action
          action: "subscription_approved",
          entityType: "company",
          entityId: input.companyId,
          changes: JSON.stringify({ tier: input.tier, status: "active" }),
        });

        return { success: true };
      }),

    // Admin: Update company
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          updates: z.object({
            name: z.string().optional(),
            phone: z.string().optional(),
            email: z.string().optional(),
            address: z.string().optional(),
            subscriptionStatus: z.enum(["pending", "active", "suspended", "cancelled"]).optional(),
            subscriptionTier: z.enum(["basic", "primary", "premium", "enterprise"]).optional(),
            financialYearStart: z.string().optional(),
            vatPeriod: z.enum(["monthly", "quarterly"]).optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.updateCompany(input.id, input.updates);

        await db.createAuditLog({
          companyId: input.id,
          userId: ctx.user.id,
          action: "company_updated",
          entityType: "company",
          entityId: input.id,
          changes: JSON.stringify(input.updates),
        });

        return { success: true };
      }),

    // Admin: Change subscription tier
    changeTier: adminProcedure
      .input(
        z.object({
          companyId: z.number(),
          tier: z.enum(["basic", "primary", "premium", "enterprise"]),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateSubscriptionTier(input.companyId, input.tier);
        return { success: true };
      }),

    // Admin: Update payment
    updatePayment: adminProcedure
      .input(
        z.object({
          companyId: z.number(),
          amountPaid: z.number(),
          paymentStatus: z.enum(["paid", "unpaid", "overdue", "partial"]),
          outstandingBalance: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateSubscriptionPayment(
          input.companyId,
          input.amountPaid,
          input.paymentStatus,
          input.outstandingBalance
        );
        return { success: true };
      }),

    // Admin: Clear chart of accounts for a company
    clearChartOfAccounts: adminProcedure
      .input(
        z.object({
          companyId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        await db.clearChartOfAccounts(input.companyId);
        return { success: true };
      }),
  }),

  // Chart of Accounts Management
  chartOfAccounts: router({
    // List accounts for a company
    list: clientProcedure.query(async ({ ctx }) => {
      const companyId = ctx.user.role === "admin" ? 0 : ctx.user.companyId!;
      return await db.getAccountsByCompany(companyId);
    }),

    // Get accounts by category
    listByCategory: clientProcedure
      .input(
        z.object({
          category: z.enum(["asset", "liability", "equity", "revenue", "expense", "cost_of_sales"]),
        })
      )
      .query(async ({ input, ctx }) => {
        const companyId = ctx.user.companyId!;
        return await db.getAccountsByCategory(companyId, input.category);
      }),

    // Create a single account
    create: clientProcedure
      .input(
        z.object({
          code: z.string().min(1),
          name: z.string().min(1),
          category: z.enum(["asset", "liability", "equity", "revenue", "expense", "cost_of_sales"]),
          accountType: z.string(),
          parentAccountId: z.number().optional(),
          openingDebit: z.number().default(0),
          openingCredit: z.number().default(0),
          openingBalanceDate: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const companyId = ctx.user.companyId!;

        // Check if code already exists
        const existing = await db.getAccountByCode(companyId, input.code);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "Account code already exists" });
        }

        const accountId = await db.createAccount({
          ...input,
          companyId,
        });

        await db.createAuditLog({
          companyId,
          userId: ctx.user.id,
          action: "account_created",
          entityType: "chartOfAccounts",
          entityId: accountId,
        });

        return { accountId, success: true };
      }),

    // Bulk upload accounts (from Excel/CSV)
    bulkCreate: clientProcedure
      .input(
        z.object({
          accounts: z.array(
            z.object({
              code: z.string(),
              name: z.string(),
              category: z.enum([
                "asset",
                "liability",
                "equity",
                "revenue",
                "expense",
                "cost_of_sales",
              ]),
              accountType: z.string(),
              openingDebit: z.number().default(0),
              openingCredit: z.number().default(0),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const companyId = ctx.user.companyId!;

        // Check for duplicate codes in the input
        const codes = input.accounts.map(a => a.code);
        const duplicatesInInput = codes.filter((code, index) => codes.indexOf(code) !== index);
        if (duplicatesInInput.length > 0) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: `Duplicate account codes in file: ${duplicatesInInput.join(", ")}` 
          });
        }

        // Check for existing codes in database
        const existingAccounts = await db.getAccountsByCompany(companyId);
        const existingCodes = new Set(existingAccounts.map(a => a.code));
        const duplicatesInDb = codes.filter(code => existingCodes.has(code));
        if (duplicatesInDb.length > 0) {
          throw new TRPCError({ 
            code: "CONFLICT", 
            message: `Account codes already exist: ${duplicatesInDb.join(", ")}` 
          });
        }

        const accountsToInsert = input.accounts.map((acc) => ({
          ...acc,
          companyId,
        }));

        await db.bulkCreateAccounts(accountsToInsert);

        await db.createAuditLog({
          companyId,
          userId: ctx.user.id,
          action: "accounts_bulk_created",
          entityType: "chartOfAccounts",
          changes: JSON.stringify({ count: input.accounts.length }),
        });

        return { success: true, count: input.accounts.length };
      }),

    // Update account
    update: clientProcedure
      .input(
        z.object({
          id: z.number(),
          updates: z.object({
            name: z.string().optional(),
            isActive: z.boolean().optional(),
            openingDebit: z.number().optional(),
            openingCredit: z.number().optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.updateAccount(input.id, input.updates);

        await db.createAuditLog({
          companyId: ctx.user.companyId!,
          userId: ctx.user.id,
          action: "account_updated",
          entityType: "chartOfAccounts",
          entityId: input.id,
          changes: JSON.stringify(input.updates),
        });

        return { success: true };
      }),
  }),

  // Journal Entries
  journalEntry: router({
    // List journal entries
    list: clientProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input, ctx }) => {
        const companyId = ctx.user.companyId!;
        return await db.getJournalEntriesByCompany(companyId, input.limit);
      }),

    // Get single entry with lines
    getById: clientProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
      const entry = await db.getJournalEntryById(input.id);
      if (!entry) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      // Check access
      if (ctx.user.role !== "admin" && entry.companyId !== ctx.user.companyId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const lines = await db.getJournalEntryLines(input.id);
      return { entry, lines };
    }),

    // Create manual journal entry
    create: clientProcedure
      .input(
        z.object({
          entryDate: z.date(),
          description: z.string(),
          reference: z.string().optional(),
          lines: z.array(
            z.object({
              accountId: z.number(),
              description: z.string().optional(),
              debit: z.number().default(0),
              credit: z.number().default(0),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const companyId = ctx.user.companyId!;

        // Validate: Dr = Cr
        const totalDebit = input.lines.reduce((sum, line) => sum + line.debit, 0);
        const totalCredit = input.lines.reduce((sum, line) => sum + line.credit, 0);

        if (totalDebit !== totalCredit) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Journal entry is not balanced. Total debits must equal total credits.",
          });
        }

        // Generate entry number
        const year = input.entryDate.getFullYear();
        const entryNumber = await db.getNextJournalEntryNumber(companyId, year);

        // Create entry
        const entryId = await db.createJournalEntry({
          companyId,
          entryNumber,
          entryDate: input.entryDate,
          description: input.description,
          reference: input.reference,
          entrySource: "manual",
          isBalanced: true,
          totalDebit,
          totalCredit,
          status: "draft",
          createdBy: ctx.user.id,
        });

        // Create lines
        const lines = input.lines.map((line, index) => ({
          journalEntryId: entryId,
          accountId: line.accountId,
          description: line.description,
          debit: line.debit,
          credit: line.credit,
          lineNumber: index + 1,
        }));

        await db.createJournalEntryLines(lines);

        await db.createAuditLog({
          companyId,
          userId: ctx.user.id,
          action: "journal_entry_created",
          entityType: "journalEntry",
          entityId: entryId,
        });

        return { entryId, entryNumber, success: true };
      }),

    // Post journal entry (make it final)
    post: clientProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const entry = await db.getJournalEntryById(input.id);
        if (!entry) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        if (entry.companyId !== ctx.user.companyId && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        if (entry.status === "posted") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Entry already posted" });
        }

        if (!entry.isBalanced) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot post unbalanced entry" });
        }

        await db.updateJournalEntry(input.id, {
          status: "posted",
          postedAt: new Date(),
          postedBy: ctx.user.id,
        });

        await db.createAuditLog({
          companyId: entry.companyId,
          userId: ctx.user.id,
          action: "journal_entry_posted",
          entityType: "journalEntry",
          entityId: input.id,
        });

        return { success: true };
      }),
  }),

  // User Management (Admin)
  user: router({
    listAll: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),

    listByCompany: adminProcedure
      .input(z.object({ companyId: z.number() }))
      .query(async ({ input }) => {
        return await db.getUsersByCompany(input.companyId);
      }),

    // Admin: Create user for a company
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          password: z.string().min(6),
          companyId: z.number(),
          role: z.enum(["user", "admin", "client_admin"]).default("user"),
        })
      )
      .mutation(async ({ input }) => {
        // Check if email already exists
        const existing = await db.getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(input.password, 10);

        const userId = await db.createUser({
          name: input.name,
          email: input.email,
          password: hashedPassword,
          companyId: input.companyId,
          role: input.role,
          loginMethod: "email",
          isActive: 1,
        });

        return { success: true, userId };
      }),

    // Admin: Reset user password
    resetPassword: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          newPassword: z.string().min(6),
        })
      )
      .mutation(async ({ input }) => {
        const hashedPassword = await bcrypt.hash(input.newPassword, 10);
        await db.updateUserPassword(input.userId, hashedPassword);
        return { success: true };
      }),

    // Admin: Change user role
    changeRole: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          role: z.enum(["user", "admin", "client_admin"]),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),

    // Admin: Activate/Deactivate user
    updateStatus: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          isActive: z.number().min(0).max(1),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.isActive);
        return { success: true };
      }),

    // Admin: Toggle user status (active/inactive)
    toggleStatus: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          status: z.enum(["active", "inactive"]),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.status === "active" ? 1 : 0);
        return { success: true };
      }),
  }),

  // Document Processing with AI
  document: router({
    // Analyze document text and generate journal entry recommendation
    analyzeAndGenerateJV: clientProcedure
      .input(
        z.object({
          documentText: z.string().min(1),
          documentUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { analyzeDocument, generateJournalEntry } = await import("./aiService");
        
        // Step 1: Analyze the document
        const analysis = await analyzeDocument(input.documentText);
        
        // Step 2: Get chart of accounts
        const accounts = await db.getAccountsByCompany(ctx.user.companyId!);
        
        // Step 3: Generate journal entry recommendation
        const recommendation = await generateJournalEntry(analysis, accounts);
        
        return {
          analysis,
          recommendation,
          documentUrl: input.documentUrl,
        };
      }),

    // List uploaded documents
    list: clientProcedure
      .input(z.object({ limit: z.number().optional().default(50) }))
      .query(async ({ ctx, input }) => {
        return await db.getDocuments(ctx.user.companyId!, input.limit);
      }),

    // Save document metadata after upload
    save: clientProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileUrl: z.string(),
          fileKey: z.string(),
          fileSize: z.number().optional(),
          mimeType: z.string().optional(),
          documentType: z.enum(["invoice", "receipt", "cheque", "grn", "payment_voucher", "other"]).optional(),
          ocrResult: z.string().optional(),
          journalEntryId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.saveDocument({
          ...input,
          companyId: ctx.user.companyId!,
          uploadedBy: ctx.user.id,
        });
      }),
  }),

  // Sales Invoices
  salesInvoice: salesInvoiceRouter,

  // Cash Receipts
  cashReceipt: cashReceiptRouter,

  // Cash Payments
  cashPayment: cashPaymentRouter,

  // Financial Reports
  reports: reportsRouter,

  // VAT & Tax Compliance
  vat: vatRouter,

  // Procurement
  procurement: procurementRouter,

  // Inventory
  inventory: inventoryRouter,
  payroll: payrollRouter,
  advanced: advancedRouter,

  // AI Document Processing


});

export type AppRouter = typeof appRouter;

