import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  suppliers,
  purchaseOrders,
  purchaseOrderItems,
  goodsReceiptNotes,
  purchaseInvoices,
  supplierPayments,
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import * as db from "./db";

export const procurementRouter = router({
  // ==================== SUPPLIERS ====================
  
  createSupplier: protectedProcedure
    .input(z.object({
      supplierName: z.string(),
      supplierCode: z.string().optional(),
      contactPerson: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      trn: z.string().optional(),
      paymentTerms: z.number().default(30),
      creditLimit: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(suppliers).values({
        companyId,
        ...input,
        creditLimit: Math.round(input.creditLimit * 100), // Convert to fils
      });

      return { success: true, supplierId: Number(result.insertId) };
    }),

  listSuppliers: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(suppliers)
      .where(eq(suppliers.companyId, companyId))
      .orderBy(desc(suppliers.createdAt));

    return results.map(s => ({
      ...s,
      creditLimit: (s.creditLimit || 0) / 100,
    }));
  }),

  // ==================== PURCHASE ORDERS ====================
  
  createPurchaseOrder: protectedProcedure
    .input(z.object({
      supplierId: z.number(),
      poNumber: z.string(),
      poDate: z.string(),
      expectedDeliveryDate: z.string().optional(),
      items: z.array(z.object({
        itemDescription: z.string(),
        quantity: z.number(),
        unitPrice: z.number(),
      })),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Calculate totals
      let subtotal = 0;
      const itemsWithTotals = input.items.map(item => {
        const unitPriceFils = Math.round(item.unitPrice * 100);
        const total = unitPriceFils * item.quantity;
        subtotal += total;
        return {
          ...item,
          unitPrice: unitPriceFils,
          total,
        };
      });

      const vatAmount = Math.round((subtotal * 5) / 100); // 5% VAT
      const total = subtotal + vatAmount;

      // Create PO
      const [poResult] = await database.insert(purchaseOrders).values({
        companyId,
        supplierId: input.supplierId,
        poNumber: input.poNumber,
        poDate: new Date(input.poDate),
        expectedDeliveryDate: input.expectedDeliveryDate ? new Date(input.expectedDeliveryDate) : null,
        subtotal,
        vatAmount,
        total,
        notes: input.notes,
      });

      const poId = Number(poResult.insertId);

      // Create PO items
      for (const item of itemsWithTotals) {
        await database.insert(purchaseOrderItems).values({
          purchaseOrderId: poId,
          itemDescription: item.itemDescription,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        });
      }

      return { success: true, poId };
    }),

  listPurchaseOrders: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(purchaseOrders)
      .where(eq(purchaseOrders.companyId, companyId))
      .orderBy(desc(purchaseOrders.createdAt));

    return results.map(po => ({
      ...po,
      subtotal: po.subtotal / 100,
      vatAmount: po.vatAmount / 100,
      total: po.total / 100,
    }));
  }),

  // ==================== PURCHASE INVOICES ====================
  
  createPurchaseInvoice: protectedProcedure
    .input(z.object({
      supplierId: z.number(),
      purchaseOrderId: z.number().optional(),
      invoiceNumber: z.string(),
      invoiceDate: z.string(),
      dueDate: z.string().optional(),
      subtotal: z.number(),
      vatAmount: z.number(),
      notes: z.string().optional(),
      expenseAccountId: z.number(), // Which expense account to debit
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const subtotalFils = Math.round(input.subtotal * 100);
      const vatAmountFils = Math.round(input.vatAmount * 100);
      const totalFils = subtotalFils + vatAmountFils;

      // Create purchase invoice
      const [invResult] = await database.insert(purchaseInvoices).values({
        companyId,
        supplierId: input.supplierId,
        purchaseOrderId: input.purchaseOrderId,
        invoiceNumber: input.invoiceNumber,
        invoiceDate: new Date(input.invoiceDate),
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        subtotal: subtotalFils,
        vatAmount: vatAmountFils,
        total: totalFils,
        notes: input.notes,
        status: "posted",
      });

      const invoiceId = Number(invResult.insertId);

      // Create journal entry: Dr: Expense/Inventory, Dr: Input VAT, Cr: Accounts Payable
      const jeId = await db.createJournalEntry({
        companyId,
        entryDate: new Date(input.invoiceDate),
        entryNumber: `PI-${input.invoiceNumber}`,
        description: `Purchase Invoice ${input.invoiceNumber}`,
        reference: `Purchase Invoice #${input.invoiceNumber}`,
        status: "posted",
        createdBy: ctx.user.id,
      });

      // Find Accounts Payable account (assuming it exists in CoA)
      const accounts = await db.getAccountsByCompany(companyId);
      const apAccount = accounts.find(a => a.name.toLowerCase().includes("accounts payable"));
      
      if (!apAccount) {
        throw new Error("Accounts Payable account not found. Please create it in Chart of Accounts.");
      }

      // Find Input VAT account
      const inputVatAccount = accounts.find(a => a.name.toLowerCase().includes("input vat") || a.name.toLowerCase().includes("vat receivable"));
      
      if (!inputVatAccount) {
        throw new Error("Input VAT account not found. Please create it in Chart of Accounts.");
      }

      await db.createJournalEntryLines([
        { journalEntryId: jeId, accountId: input.expenseAccountId, debit: subtotalFils, credit: 0, lineNumber: 1 },
        { journalEntryId: jeId, accountId: inputVatAccount.id, debit: vatAmountFils, credit: 0, lineNumber: 2 },
        { journalEntryId: jeId, accountId: apAccount.id, debit: 0, credit: totalFils, lineNumber: 3 },
      ]);

      // Link journal entry to invoice
      await database
        .update(purchaseInvoices)
        .set({ journalEntryId: jeId })
        .where(eq(purchaseInvoices.id, invoiceId));

      return { success: true, invoiceId, journalEntryId: jeId };
    }),

  listPurchaseInvoices: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(purchaseInvoices)
      .where(eq(purchaseInvoices.companyId, companyId))
      .orderBy(desc(purchaseInvoices.createdAt));

    return results.map(inv => ({
      ...inv,
      subtotal: inv.subtotal / 100,
      vatAmount: inv.vatAmount / 100,
      total: inv.total / 100,
      paidAmount: inv.paidAmount / 100,
    }));
  }),

  // ==================== SUPPLIER PAYMENTS ====================
  
  createSupplierPayment: protectedProcedure
    .input(z.object({
      supplierId: z.number(),
      paymentNumber: z.string(),
      paymentDate: z.string(),
      amount: z.number(),
      paymentMethod: z.enum(["cash", "bank_transfer", "cheque", "card"]),
      accountId: z.number(), // Cash/Bank account to credit
      reference: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const amountFils = Math.round(input.amount * 100);

      // Create supplier payment
      const [payResult] = await database.insert(supplierPayments).values({
        companyId,
        supplierId: input.supplierId,
        paymentNumber: input.paymentNumber,
        paymentDate: new Date(input.paymentDate),
        amount: amountFils,
        paymentMethod: input.paymentMethod,
        accountId: input.accountId,
        reference: input.reference,
        notes: input.notes,
      });

      const paymentId = Number(payResult.insertId);

      // Create journal entry: Dr: Accounts Payable, Cr: Cash/Bank
      const jeId = await db.createJournalEntry({
        companyId,
        entryDate: new Date(input.paymentDate),
        entryNumber: `SP-${input.paymentNumber}`,
        description: `Supplier Payment ${input.paymentNumber}`,
        reference: input.reference || `Payment #${input.paymentNumber}`,
        status: "posted",
        createdBy: ctx.user.id,
      });

      // Find Accounts Payable account
      const accounts = await db.getAccountsByCompany(companyId);
      const apAccount = accounts.find(a => a.name.toLowerCase().includes("accounts payable"));
      
      if (!apAccount) {
        throw new Error("Accounts Payable account not found");
      }

      await db.createJournalEntryLines([
        { journalEntryId: jeId, accountId: apAccount.id, debit: amountFils, credit: 0, lineNumber: 1 },
        { journalEntryId: jeId, accountId: input.accountId, debit: 0, credit: amountFils, lineNumber: 2 },
      ]);

      // Link journal entry to payment
      await database
        .update(supplierPayments)
        .set({ journalEntryId: jeId })
        .where(eq(supplierPayments.id, paymentId));

      return { success: true, paymentId, journalEntryId: jeId };
    }),

  listSupplierPayments: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(supplierPayments)
      .where(eq(supplierPayments.companyId, companyId))
      .orderBy(desc(supplierPayments.createdAt));

    return results.map(pay => ({
      ...pay,
      amount: pay.amount / 100,
    }));
  }),
});
