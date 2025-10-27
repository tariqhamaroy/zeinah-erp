import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { DocumentAIService } from './documentAIService';
import { documents, chartOfAccounts } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

export const documentAIRouter = router({
  /**
   * Process uploaded document with AI
   * Extracts data and suggests journal entry
   */
  processDocument: protectedProcedure
    .input(z.object({
      documentId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const companyId = ctx.user.companyId;
      if (!companyId) {
        throw new Error('User not associated with a company');
      }

      // Get document
      const document = await ctx.db.query.documents.findFirst({
        where: eq(documents.id, input.documentId),
      });

      if (!document) {
        throw new Error('Document not found');
      }

      if (document.companyId !== companyId) {
        throw new Error('Unauthorized access to document');
      }

      // Get company's chart of accounts
      const accounts = await ctx.db.query.chartOfAccounts.findMany({
        where: eq(chartOfAccounts.companyId, companyId),
      });

      const accountsList = accounts.map(acc => ({
        code: acc.code,
        name: acc.name,
        type: acc.type,
      }));

      // Process document with AI
      const aiService = new DocumentAIService();
      const result = await aiService.processDocument(document.fileUrl, accountsList);

      return {
        documentId: document.id,
        fileName: document.fileName,
        extracted: result.extracted,
        suggested: result.suggested,
      };
    }),

  /**
   * Analyze document only (extract data without suggesting JV)
   */
  analyzeDocument: protectedProcedure
    .input(z.object({
      documentId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const companyId = ctx.user.companyId;
      if (!companyId) {
        throw new Error('User not associated with a company');
      }

      // Get document
      const document = await ctx.db.query.documents.findFirst({
        where: eq(documents.id, input.documentId),
      });

      if (!document) {
        throw new Error('Document not found');
      }

      if (document.companyId !== companyId) {
        throw new Error('Unauthorized access to document');
      }

      // Analyze document with AI
      const aiService = new DocumentAIService();
      const extracted = await aiService.analyzeDocument(document.fileUrl);

      return {
        documentId: document.id,
        fileName: document.fileName,
        extracted,
      };
    }),

  /**
   * Generate journal entry suggestion from extracted data
   */
  suggestJournalEntry: protectedProcedure
    .input(z.object({
      extracted: z.object({
        documentType: z.enum(['purchase_invoice', 'sales_invoice', 'receipt', 'payment', 'bank_statement', 'other']),
        vendor: z.string().optional(),
        customer: z.string().optional(),
        date: z.string().optional(),
        invoiceNumber: z.string().optional(),
        subtotal: z.number().optional(),
        vatAmount: z.number().optional(),
        total: z.number().optional(),
        lineItems: z.array(z.object({
          description: z.string(),
          quantity: z.number().optional(),
          unitPrice: z.number().optional(),
          amount: z.number(),
        })).optional(),
        confidence: z.number(),
      }),
    }))
    .mutation(async ({ input, ctx }) => {
      const companyId = ctx.user.companyId;
      if (!companyId) {
        throw new Error('User not associated with a company');
      }

      // Get company's chart of accounts
      const accounts = await ctx.db.query.chartOfAccounts.findMany({
        where: eq(chartOfAccounts.companyId, companyId),
      });

      const accountsList = accounts.map(acc => ({
        code: acc.code,
        name: acc.name,
        type: acc.type,
      }));

      // Generate journal entry suggestion
      const aiService = new DocumentAIService();
      const suggested = await aiService.suggestJournalEntry(input.extracted, accountsList);

      return { suggested };
    }),
});

