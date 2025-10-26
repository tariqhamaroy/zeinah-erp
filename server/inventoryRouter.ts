import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  inventoryItems,
  stockMovements,
  stockAdjustments,
  stockAdjustmentItems,
} from "../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import * as db from "./db";

export const inventoryRouter = router({
  // ==================== INVENTORY ITEMS ====================
  
  createItem: protectedProcedure
    .input(z.object({
      itemCode: z.string(),
      itemName: z.string(),
      description: z.string().optional(),
      category: z.string().optional(),
      unit: z.string().default("pcs"),
      costPrice: z.number(),
      sellingPrice: z.number(),
      reorderLevel: z.number().default(0),
      inventoryAccountId: z.number().optional(),
      cogsAccountId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const [result] = await database.insert(inventoryItems).values({
        companyId,
        ...input,
        costPrice: Math.round(input.costPrice * 100),
        sellingPrice: Math.round(input.sellingPrice * 100),
      });

      return { success: true, itemId: Number(result.insertId) };
    }),

  listItems: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(inventoryItems)
      .where(eq(inventoryItems.companyId, companyId))
      .orderBy(desc(inventoryItems.createdAt));

    return results.map(item => ({
      ...item,
      costPrice: item.costPrice / 100,
      sellingPrice: item.sellingPrice / 100,
    }));
  }),

  updateStock: protectedProcedure
    .input(z.object({
      itemId: z.number(),
      quantity: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .update(inventoryItems)
        .set({
          currentStock: sql`${inventoryItems.currentStock} + ${input.quantity}`,
        })
        .where(eq(inventoryItems.id, input.itemId));

      return { success: true };
    }),

  // ==================== STOCK MOVEMENTS ====================
  
  recordMovement: protectedProcedure
    .input(z.object({
      itemId: z.number(),
      movementType: z.enum(["purchase", "sale", "adjustment", "transfer"]),
      quantity: z.number(),
      unitCost: z.number(),
      movementDate: z.string(),
      referenceType: z.string().optional(),
      referenceId: z.number().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const unitCostFils = Math.round(input.unitCost * 100);
      const totalCostFils = unitCostFils * Math.abs(input.quantity);

      const [result] = await database.insert(stockMovements).values({
        companyId,
        itemId: input.itemId,
        movementType: input.movementType,
        quantity: input.quantity,
        unitCost: unitCostFils,
        totalCost: totalCostFils,
        movementDate: new Date(input.movementDate),
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        notes: input.notes,
      });

      // Update item stock
      await database
        .update(inventoryItems)
        .set({
          currentStock: sql`${inventoryItems.currentStock} + ${input.quantity}`,
        })
        .where(eq(inventoryItems.id, input.itemId));

      return { success: true, movementId: Number(result.insertId) };
    }),

  listMovements: protectedProcedure
    .input(z.object({
      itemId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      const whereConditions = input.itemId
        ? and(
            eq(stockMovements.companyId, companyId),
            eq(stockMovements.itemId, input.itemId)
          )
        : eq(stockMovements.companyId, companyId);

      const results = await database
        .select()
        .from(stockMovements)
        .where(whereConditions)
        .orderBy(desc(stockMovements.createdAt));

      return results.map(mov => ({
        ...mov,
        unitCost: mov.unitCost / 100,
        totalCost: mov.totalCost / 100,
      }));
    }),

  // ==================== STOCK ADJUSTMENTS ====================
  
  createAdjustment: protectedProcedure
    .input(z.object({
      adjustmentNumber: z.string(),
      adjustmentDate: z.string(),
      adjustmentType: z.enum(["increase", "decrease"]),
      reason: z.string().optional(),
      items: z.array(z.object({
        itemId: z.number(),
        quantity: z.number(),
        unitCost: z.number(),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const companyId = ctx.user.companyId;
      if (!companyId) throw new Error("User not associated with a company");

      // Create adjustment
      const [adjResult] = await database.insert(stockAdjustments).values({
        companyId,
        adjustmentNumber: input.adjustmentNumber,
        adjustmentDate: new Date(input.adjustmentDate),
        adjustmentType: input.adjustmentType,
        reason: input.reason,
        status: "posted",
      });

      const adjustmentId = Number(adjResult.insertId);
      let totalValue = 0;

      // Create adjustment items and update stock
      for (const item of input.items) {
        const unitCostFils = Math.round(item.unitCost * 100);
        const totalCostFils = unitCostFils * item.quantity;
        totalValue += totalCostFils;

        await database.insert(stockAdjustmentItems).values({
          adjustmentId,
          itemId: item.itemId,
          quantity: item.quantity,
          unitCost: unitCostFils,
          totalCost: totalCostFils,
        });

        // Update stock (positive for increase, negative for decrease)
        const quantityChange = input.adjustmentType === "increase" ? item.quantity : -item.quantity;
        
        await database
          .update(inventoryItems)
          .set({
            currentStock: sql`${inventoryItems.currentStock} + ${quantityChange}`,
          })
          .where(eq(inventoryItems.id, item.itemId));

        // Record stock movement
        await database.insert(stockMovements).values({
          companyId,
          itemId: item.itemId,
          movementType: "adjustment",
          quantity: quantityChange,
          unitCost: unitCostFils,
          totalCost: totalCostFils,
          movementDate: new Date(input.adjustmentDate),
          referenceType: "stock_adjustment",
          referenceId: adjustmentId,
        });
      }

      // Create journal entry for adjustment
      const jeId = await db.createJournalEntry({
        companyId,
        entryDate: new Date(input.adjustmentDate),
        entryNumber: `ADJ-${input.adjustmentNumber}`,
        description: `Stock Adjustment ${input.adjustmentNumber}`,
        reference: input.reason || `Adjustment #${input.adjustmentNumber}`,
        status: "posted",
        createdBy: ctx.user.id,
      });

      // Find inventory and adjustment accounts
      const accounts = await db.getAccountsByCompany(companyId);
      const inventoryAccount = accounts.find(a => a.name.toLowerCase().includes("inventory"));
      const adjustmentAccount = accounts.find(a => a.name.toLowerCase().includes("inventory adjustment") || a.name.toLowerCase().includes("stock adjustment"));

      if (!inventoryAccount || !adjustmentAccount) {
        throw new Error("Inventory or Adjustment account not found in Chart of Accounts");
      }

      // Dr: Inventory (increase) or Cr: Inventory (decrease)
      // Cr: Inventory Adjustment (increase) or Dr: Inventory Adjustment (decrease)
      if (input.adjustmentType === "increase") {
        await db.createJournalEntryLines([
          { journalEntryId: jeId, accountId: inventoryAccount.id, debit: totalValue, credit: 0, lineNumber: 1 },
          { journalEntryId: jeId, accountId: adjustmentAccount.id, debit: 0, credit: totalValue, lineNumber: 2 },
        ]);
      } else {
        await db.createJournalEntryLines([
          { journalEntryId: jeId, accountId: adjustmentAccount.id, debit: totalValue, credit: 0, lineNumber: 1 },
          { journalEntryId: jeId, accountId: inventoryAccount.id, debit: 0, credit: totalValue, lineNumber: 2 },
        ]);
      }

      // Link journal entry
      await database
        .update(stockAdjustments)
        .set({ journalEntryId: jeId })
        .where(eq(stockAdjustments.id, adjustmentId));

      return { success: true, adjustmentId, journalEntryId: jeId };
    }),

  listAdjustments: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const results = await database
      .select()
      .from(stockAdjustments)
      .where(eq(stockAdjustments.companyId, companyId))
      .orderBy(desc(stockAdjustments.createdAt));

    return results;
  }),

  // ==================== INVENTORY VALUATION ====================
  
  getInventoryValuation: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const companyId = ctx.user.companyId;
    if (!companyId) throw new Error("User not associated with a company");

    const items = await database
      .select()
      .from(inventoryItems)
      .where(eq(inventoryItems.companyId, companyId));

    let totalValue = 0;
    const valuation = items.map(item => {
      const value = item.currentStock * item.costPrice;
      totalValue += value;
      return {
        itemId: item.id,
        itemCode: item.itemCode,
        itemName: item.itemName,
        currentStock: item.currentStock,
        costPrice: item.costPrice / 100,
        totalValue: value / 100,
      };
    });

    return {
      items: valuation,
      totalValue: totalValue / 100,
    };
  }),
});
