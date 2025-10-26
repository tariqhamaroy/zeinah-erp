import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

// Client user procedure (must belong to a company)
const clientProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user.companyId && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Company access required" });
  }
  return next({ ctx });
});

export const salesInvoiceRouter = router({
  create: clientProcedure
    .input(
      z.object({
        invoiceDate: z.string(),
        dueDate: z.string().optional(),
        customerName: z.string(),
        customerEmail: z.string().optional(),
        customerPhone: z.string().optional(),
        customerAddress: z.string().optional(),
        customerTaxNumber: z.string().optional(),
        taxRate: z.number().default(5),
        discount: z.number().default(0),
        notes: z.string().optional(),
        terms: z.string().optional(),
        items: z.array(
          z.object({
            description: z.string(),
            quantity: z.number(),
            unitPrice: z.number(),
            accountCode: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const subtotal = input.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const taxAmount = Math.round((subtotal * input.taxRate) / 100);
      const total = subtotal + taxAmount - input.discount;
      const invoiceNumber = `INV-${Date.now()}`;

      const invoice = await db.createSalesInvoice({
        companyId: ctx.user.companyId!,
        invoiceNumber,
        invoiceDate: new Date(input.invoiceDate),
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        customerAddress: input.customerAddress,
        customerTaxNumber: input.customerTaxNumber,
        subtotal,
        taxAmount,
        taxRate: input.taxRate,
        discount: input.discount,
        total,
        paidAmount: 0,
        status: "draft",
        notes: input.notes,
        terms: input.terms,
        createdBy: ctx.user.id,
      });

      for (const item of input.items) {
        await db.createSalesInvoiceItem({
          invoiceId: invoice.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice,
          accountCode: item.accountCode,
        });
      }

      return { success: true, invoiceId: invoice.id, invoiceNumber };
    }),

  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getSalesInvoicesByCompany(ctx.user.companyId!);
  }),

  getById: clientProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const invoice = await db.getSalesInvoiceById(input.id);
      if (!invoice) return null;
      const items = await db.getSalesInvoiceItems(input.id);
      return { ...invoice, items };
    }),
});

export const cashReceiptRouter = router({
  create: clientProcedure
    .input(
      z.object({
        receiptDate: z.string(),
        receivedFrom: z.string(),
        amount: z.number(),
        paymentMethod: z.enum(["cash", "cheque", "bank_transfer", "card", "other"]),
        referenceNumber: z.string().optional(),
        cashAccountId: z.number(),
        revenueAccountId: z.number(),
        description: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const receiptNumber = `CR-${Date.now()}`;

      const receipt = await db.createCashReceipt({
        companyId: ctx.user.companyId!,
        receiptNumber,
        receiptDate: new Date(input.receiptDate),
        receivedFrom: input.receivedFrom,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        referenceNumber: input.referenceNumber,
        cashAccountCode: String(input.cashAccountId),
        revenueAccountCode: String(input.revenueAccountId),
        description: input.description,
        notes: input.notes,
        createdBy: ctx.user.id,
      });

      const entryNumber = `JE-${Date.now()}`;
      const entry = await db.createJournalEntry({
        companyId: ctx.user.companyId!,
        entryNumber,
        entryDate: new Date(input.receiptDate),
        description: `Cash Receipt: ${input.receivedFrom}`,
        reference: receiptNumber,
        status: "posted",
        isBalanced: true,
        totalDebit: input.amount,
        totalCredit: input.amount,
        createdBy: ctx.user.id,
        postedBy: ctx.user.id,
        postedAt: new Date(),
      });

      await db.createJournalEntryLines([
        {
          journalEntryId: entry,
          accountId: input.cashAccountId,
          lineNumber: 1,
          debit: input.amount,
          credit: 0,
          description: `Cash received from ${input.receivedFrom}`,
        },
        {
          journalEntryId: entry,
          accountId: input.revenueAccountId,
          lineNumber: 2,
          debit: 0,
          credit: input.amount,
          description: `Revenue from ${input.receivedFrom}`,
        },
      ]);

      return { success: true, receiptId: receipt.id, receiptNumber, journalEntryId: entry };
    }),

  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getCashReceiptsByCompany(ctx.user.companyId!);
  }),
});

export const cashPaymentRouter = router({
  create: clientProcedure
    .input(
      z.object({
        paymentDate: z.string(),
        paidTo: z.string(),
        amount: z.number(),
        paymentMethod: z.enum(["cash", "cheque", "bank_transfer", "card", "other"]),
        referenceNumber: z.string().optional(),
        cashAccountId: z.number(),
        expenseAccountId: z.number(),
        description: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const paymentNumber = `CP-${Date.now()}`;

      const payment = await db.createCashPayment({
        companyId: ctx.user.companyId!,
        paymentNumber,
        paymentDate: new Date(input.paymentDate),
        paidTo: input.paidTo,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        referenceNumber: input.referenceNumber,
        cashAccountCode: String(input.cashAccountId),
        expenseAccountCode: String(input.expenseAccountId),
        description: input.description,
        notes: input.notes,
        createdBy: ctx.user.id,
      });

      const entryNumber = `JE-${Date.now()}`;
      const entry = await db.createJournalEntry({
        companyId: ctx.user.companyId!,
        entryNumber,
        entryDate: new Date(input.paymentDate),
        description: `Cash Payment: ${input.paidTo}`,
        reference: paymentNumber,
        status: "posted",
        isBalanced: true,
        totalDebit: input.amount,
        totalCredit: input.amount,
        createdBy: ctx.user.id,
        postedBy: ctx.user.id,
        postedAt: new Date(),
      });

      await db.createJournalEntryLines([
        {
          journalEntryId: entry,
          accountId: input.expenseAccountId,
          lineNumber: 1,
          debit: input.amount,
          credit: 0,
          description: `Payment to ${input.paidTo}`,
        },
        {
          journalEntryId: entry,
          accountId: input.cashAccountId,
          lineNumber: 2,
          debit: 0,
          credit: input.amount,
          description: `Cash paid to ${input.paidTo}`,
        },
      ]);

      return { success: true, paymentId: payment.id, paymentNumber, journalEntryId: entry };
    }),

  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getCashPaymentsByCompany(ctx.user.companyId!);
  }),
});
