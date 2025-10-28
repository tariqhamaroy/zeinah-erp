import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

const clientProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user.companyId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "User not associated with a company" });
  }
  return next({ ctx });
});

export const salesInvoiceRouter = router({
  create: clientProcedure
    .input(z.object({
      invoiceDate: z.string(),
      customerName: z.string(),
      customerTrn: z.string().optional(),
      items: z.array(z.object({
        description: z.string(),
        quantity: z.number(),
        unitPrice: z.number(),
      })),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const companyId = ctx.user.companyId!;
      const invoiceNumber = `INV-${Date.now()}`;
      
      let subtotal = 0;
      const items = input.items.map((item) => {
        const amount = item.quantity * item.unitPrice;
        subtotal += amount;
        return { ...item, amount };
      });
      
      const vatAmount = Math.round(subtotal * 0.05);
      const total = subtotal + vatAmount;
      
      const invoiceId = await db.createSalesInvoice({
        companyId,
        invoiceNumber,
        invoiceDate: new Date(input.invoiceDate),
        customerName: input.customerName,
        customerTrn: input.customerTrn,
        subtotal,
        vatAmount,
        total,
        status: "issued",
        notes: input.notes,
      });
      
      for (const item of items) {
        await db.createSalesInvoiceItem({
          invoiceId,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.amount,
          vatRate: 5,
        });
      }
      
      const accounts = await db.getAccountsByCompany(companyId);
      const arAccount = accounts.find(a => a.code === "1200" || a.name.toLowerCase().includes("receivable"));
      const salesAccount = accounts.find(a => a.code === "4000" || a.name.toLowerCase().includes("sales"));
      const vatPayableAccount = accounts.find(a => a.code === "2100" || a.name.toLowerCase().includes("vat payable"));
      
      if (arAccount && salesAccount && vatPayableAccount) {
        const entryNumber = `JE-${Date.now()}`;
        const jeId = await db.createJournalEntry({
          companyId,
          entryNumber,
          entryDate: new Date(input.invoiceDate),
          reference: invoiceNumber,
          description: `Sales Invoice - ${input.customerName}`,
          status: "posted",
          createdBy: ctx.user.id,
          isBalanced: true,
          totalDebit: total,
          totalCredit: total,
        });
        
        await db.createJournalEntryLines([
          { journalEntryId: jeId, accountId: arAccount.id, debit: total, credit: 0, lineNumber: 1 },
          { journalEntryId: jeId, accountId: salesAccount.id, debit: 0, credit: subtotal, lineNumber: 2 },
          { journalEntryId: jeId, accountId: vatPayableAccount.id, debit: 0, credit: vatAmount, lineNumber: 3 },
        ]);
        
        await db.updateSalesInvoiceJournalEntry(invoiceId, jeId);
      }
      
      return { success: true, invoiceId, invoiceNumber };
    }),
    
  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getSalesInvoicesByCompany(ctx.user.companyId!);
  }),
  
  getById: clientProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const invoice = await db.getSalesInvoiceById(input.id);
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND" });
      const items = await db.getSalesInvoiceItems(input.id);
      return { ...invoice, items };
    }),
});

export const cashReceiptRouter = router({
  create: clientProcedure
    .input(z.object({
      receiptDate: z.string(),
      receivedFrom: z.string(),
      amount: z.number(),
      paymentMethod: z.enum(["cash", "bank_transfer", "cheque", "card"]),
      accountId: z.number(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const companyId = ctx.user.companyId!;
      const receiptNumber = `CR-${Date.now()}`;
      
      const receipt = await db.createCashReceipt({
        companyId,
        receiptNumber,
        receiptDate: new Date(input.receiptDate),
        receivedFrom: input.receivedFrom,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        accountId: input.accountId,
        description: input.description,
      });
      
      const accounts = await db.getAccountsByCompany(companyId);
      const cashAccount = accounts.find(a => a.id === input.accountId);
      const arAccount = accounts.find(a => a.code === "1200" || a.name.toLowerCase().includes("receivable"));
      
      if (cashAccount && arAccount) {
        const entryNumber = `JE-${Date.now()}`;
        const jeId = await db.createJournalEntry({
          companyId,
          entryNumber,
          entryDate: new Date(input.receiptDate),
          reference: receiptNumber,
          description: `Cash Receipt from ${input.receivedFrom}`,
          status: "posted",
          createdBy: ctx.user.id,
          isBalanced: true,
          totalDebit: input.amount,
          totalCredit: input.amount,
        });
        
        await db.createJournalEntryLines([
          { journalEntryId: jeId, accountId: cashAccount.id, debit: input.amount, credit: 0, lineNumber: 1 },
          { journalEntryId: jeId, accountId: arAccount.id, debit: 0, credit: input.amount, lineNumber: 2 },
        ]);
        
        await db.updateCashReceiptJournalEntry(receipt.id, jeId);
      }
      
      return { success: true, receiptId: receipt.id, receiptNumber };
    }),
    
  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getCashReceiptsByCompany(ctx.user.companyId!);
  }),
});

export const cashPaymentRouter = router({
  create: clientProcedure
    .input(z.object({
      paymentDate: z.string(),
      paidTo: z.string(),
      amount: z.number(),
      paymentMethod: z.enum(["cash", "bank_transfer", "cheque", "card"]),
      accountId: z.number(),
      expenseAccountId: z.number(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const companyId = ctx.user.companyId!;
      const paymentNumber = `CP-${Date.now()}`;
      
      const payment = await db.createCashPayment({
        companyId,
        paymentNumber,
        paymentDate: new Date(input.paymentDate),
        paidTo: input.paidTo,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        accountId: input.accountId,
        description: input.description,
      });
      
      const accounts = await db.getAccountsByCompany(companyId);
      const cashAccount = accounts.find(a => a.id === input.accountId);
      const expenseAccount = accounts.find(a => a.id === input.expenseAccountId);
      
      if (cashAccount && expenseAccount) {
        const entryNumber = `JE-${Date.now()}`;
        const jeId = await db.createJournalEntry({
          companyId,
          entryNumber,
          entryDate: new Date(input.paymentDate),
          reference: paymentNumber,
          description: `Cash Payment to ${input.paidTo}`,
          status: "posted",
          createdBy: ctx.user.id,
          isBalanced: true,
          totalDebit: input.amount,
          totalCredit: input.amount,
        });
        
        await db.createJournalEntryLines([
          { journalEntryId: jeId, accountId: expenseAccount.id, debit: input.amount, credit: 0, lineNumber: 1 },
          { journalEntryId: jeId, accountId: cashAccount.id, debit: 0, credit: input.amount, lineNumber: 2 },
        ]);
        
        await db.updateCashPaymentJournalEntry(payment.id, jeId);
      }
      
      return { success: true, paymentId: payment.id, paymentNumber };
    }),
    
  list: clientProcedure.query(async ({ ctx }) => {
    return await db.getCashPaymentsByCompany(ctx.user.companyId!);
  }),
});
