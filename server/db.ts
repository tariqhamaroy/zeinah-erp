import bcrypt from "bcryptjs";
import { eq, and, desc, asc, sql, gte, lte, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  companies,
  InsertCompany,
  chartOfAccounts,
  InsertChartOfAccount,
  journalEntries,
  InsertJournalEntry,
  journalEntryLines,
  InsertJournalEntryLine,
  documents,
  InsertDocument,
  salesInvoices,
  InsertSalesInvoice,
  salesInvoiceItems,
  InsertSalesInvoiceItem,
  cashReceipts,
  InsertCashReceipt,
  cashPayments,
  InsertCashPayment,
  costCenters,
  InsertCostCenter,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER MANAGEMENT ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId && !user.email) {
    throw new Error("User openId or email is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId || null,
      email: user.email || "",
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      if (field === 'email') {
        // Email must be a string, not null
        const emailValue = value || "";
        values[field] = emailValue;
        updateSet[field] = emailValue;
      } else {
        const normalized = value ?? null;
        values[field] = normalized;
        updateSet[field] = normalized;
      }
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (user.companyId !== undefined) {
      values.companyId = user.companyId;
      updateSet.companyId = user.companyId;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUsersByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).where(eq(users.companyId, companyId));
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).orderBy(desc(users.createdAt));
}

// ==================== COMPANY MANAGEMENT ====================

export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(companies).values(company);
  return result[0].insertId;
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) {
    console.log('[getCompanyById] Database connection failed');
    return undefined;
  }

  console.log('[getCompanyById] Querying for company ID:', id, 'Type:', typeof id);
  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  console.log('[getCompanyById] Query result:', result);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompanyByTradeLicense(tradeLicenseNo: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(companies)
    .where(eq(companies.tradeLicenseNo, tradeLicenseNo))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllCompanies() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(companies).orderBy(desc(companies.createdAt));
}

export async function updateCompany(id: number, updates: Partial<InsertCompany>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(companies).set(updates).where(eq(companies.id, id));
}

export async function getCompaniesByStatus(status: "pending" | "active" | "suspended" | "cancelled") {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(companies)
    .where(eq(companies.subscriptionStatus, status))
    .orderBy(desc(companies.createdAt));
}

// ==================== CHART OF ACCOUNTS ====================

export async function createAccount(account: InsertChartOfAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(chartOfAccounts).values(account);
  return result[0].insertId;
}

export async function bulkCreateAccounts(accounts: InsertChartOfAccount[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(chartOfAccounts).values(accounts);
}

export async function getAccountsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(chartOfAccounts)
    .where(eq(chartOfAccounts.companyId, companyId))
    .orderBy(asc(chartOfAccounts.code));
}

export async function getAccountById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(chartOfAccounts).where(eq(chartOfAccounts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAccountByCode(companyId: number, code: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(chartOfAccounts)
    .where(and(eq(chartOfAccounts.companyId, companyId), eq(chartOfAccounts.code, code)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAccount(id: number, updates: Partial<InsertChartOfAccount>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(chartOfAccounts).set(updates).where(eq(chartOfAccounts.id, id));
}

export async function getAccountsByCategory(
  companyId: number,
  category: "asset" | "liability" | "equity" | "revenue" | "expense" | "cost_of_sales"
) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(chartOfAccounts)
    .where(and(eq(chartOfAccounts.companyId, companyId), eq(chartOfAccounts.category, category)))
    .orderBy(asc(chartOfAccounts.code));
}

export async function clearChartOfAccounts(companyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(chartOfAccounts).where(eq(chartOfAccounts.companyId, companyId));
}

// ==================== JOURNAL ENTRIES ====================

export async function createJournalEntry(entry: InsertJournalEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(journalEntries).values(entry);
  return result[0].insertId;
}

export async function createJournalEntryLines(lines: InsertJournalEntryLine[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(journalEntryLines).values(lines);
}

export async function getJournalEntryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(journalEntries).where(eq(journalEntries.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJournalEntryLines(journalEntryId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, journalEntryId))
    .orderBy(asc(journalEntryLines.lineNumber));
}

export async function getJournalEntriesByCompany(companyId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.companyId, companyId))
    .orderBy(desc(journalEntries.entryDate))
    .limit(limit);
}

export async function getJournalEntriesByDateRange(
  companyId: number,
  startDate: Date,
  endDate: Date
) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        gte(journalEntries.entryDate, startDate),
        lte(journalEntries.entryDate, endDate),
        eq(journalEntries.status, "posted")
      )
    )
    .orderBy(asc(journalEntries.entryDate));
}

export async function updateJournalEntry(id: number, updates: Partial<InsertJournalEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(journalEntries).set(updates).where(eq(journalEntries.id, id));
}

export async function getNextJournalEntryNumber(companyId: number, year: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        sql`YEAR(${journalEntries.entryDate}) = ${year}`
      )
    );

  const count = result[0]?.count || 0;
  return `JE-${year}-${String(count + 1).padStart(6, "0")}`;
}

// ==================== DOCUMENTS & OCR ====================

export async function createDocument(document: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(documents).values(document);
  return result[0].insertId;
}

export async function getDocumentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getDocumentsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(documents)
    .where(eq(documents.companyId, companyId))
    .orderBy(desc(documents.createdAt));
}

export async function getPendingOCRDocuments(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(documents)
    .where(and(eq(documents.companyId, companyId), eq(documents.ocrStatus, "pending")))
    .orderBy(asc(documents.createdAt));
}

export async function updateDocument(id: number, updates: Partial<InsertDocument>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(documents).set(updates).where(eq(documents.id, id));
}

// ==================== VAT TRANSACTIONS ====================

// export async function createVatTransaction(transaction: InsertVatTransaction) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(vatTransactions).values(transaction);
//   return result[0].insertId;
// }

// export async function getVatTransactionsByPeriod(companyId: number, vatPeriod: string) {
//   const db = await getDb();
//   if (!db) return [];

//   return await db
//     .select()
//     .from(vatTransactions)
//     .where(and(eq(vatTransactions.companyId, companyId), eq(vatTransactions.vatPeriod, vatPeriod)))
//     .orderBy(asc(vatTransactions.transactionDate));
// }

// ==================== CORPORATE TAX ====================

// export async function createCorporateTaxTransaction(transaction: InsertCorporateTaxTransaction) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(corporateTaxTransactions).values(transaction);
//   return result[0].insertId;
// }

// export async function getCorporateTaxByYear(companyId: number, fiscalYear: string) {
//   const db = await getDb();
//   if (!db) return undefined;

//   const result = await db
//     .select()
//     .from(corporateTaxTransactions)
//     .where(
//       and(
//         eq(corporateTaxTransactions.companyId, companyId),
//         eq(corporateTaxTransactions.fiscalYear, fiscalYear)
//       )
//     )
//     .limit(1);
//   return result.length > 0 ? result[0] : undefined;
// }

// ==================== INVENTORY ====================

// export async function createInventoryItem(item: InsertInventoryItem) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(inventoryItems).values(item);
//   return result[0].insertId;
// }

// export async function getInventoryItemsByCompany(companyId: number) {
//   const db = await getDb();
//   if (!db) return [];

//   return await db
//     .select()
//     .from(inventoryItems)
//     .where(eq(inventoryItems.companyId, companyId))
//     .orderBy(asc(inventoryItems.itemCode));
// }

// export async function createInventoryMovement(movement: InsertInventoryMovement) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(inventoryMovements).values(movement);
//   return result[0].insertId;
// }

// export async function getInventoryMovementsByItem(itemId: number) {
//   const db = await getDb();
//   if (!db) return [];

//   return await db
//     .select()
//     .from(inventoryMovements)
//     .where(eq(inventoryMovements.itemId, itemId))
//     .orderBy(desc(inventoryMovements.movementDate));
// }

// ==================== EMPLOYEES & PAYROLL ====================

// export async function createEmployee(employee: InsertEmployee) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(employees).values(employee);
//   return result[0].insertId;
// }

// export async function getEmployeesByCompany(companyId: number) {
//   const db = await getDb();
//   if (!db) return [];

//   return await db
//     .select()
//     .from(employees)
//     .where(eq(employees.companyId, companyId))
//     .orderBy(asc(employees.employeeCode));
// }

// export async function createPayrollRecord(record: InsertPayrollRecord) {
//   const db = await getDb();
//   if (!db) throw new Error("Database not available");

//   const result = await db.insert(payrollRecords).values(record);
//   return result[0].insertId;
// }

// export async function getPayrollRecordsByPeriod(companyId: number, payrollPeriod: string) {
//   const db = await getDb();
//   if (!db) return [];

//   return await db
//     .select()
//     .from(payrollRecords)
//     .where(
//       and(eq(payrollRecords.companyId, companyId), eq(payrollRecords.payrollPeriod, payrollPeriod))
//     )
//     .orderBy(asc(payrollRecords.employeeId));
// }

// ==================== COST CENTERS ====================

export async function createCostCenter(costCenter: InsertCostCenter) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(costCenters).values(costCenter);
  return result[0].insertId;
}

export async function getCostCentersByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(costCenters)
    .where(eq(costCenters.companyId, companyId))
    .orderBy(asc(costCenters.code));
}

// ==================== AUDIT LOG ====================

export async function createAuditLog(log: any) {
  const db = await getDb();
  if (!db) return;
  // Audit log functionality temporarily disabled
  // try {
  //   await db.insert(auditLogs).values(log);
  // } catch (error) {
  //   console.error("[Database] Failed to create audit log:", error);
  // }
}
// 
// export async function getAuditLogsByCompany(companyId: number, limit = 100) {
//   const db = await getDb();
//   if (!db) return [];
// 
//   return await db
//     .select()
//     .from(auditLogs)
//     .where(eq(auditLogs.companyId, companyId))
//     .orderBy(desc(auditLogs.createdAt))
//     .limit(limit);
// }

// ==================== FINANCIAL REPORTING HELPERS ====================

/**
 * Get account balances for a specific period
 * This is the foundation for Trial Balance and other reports
 */
export async function getAccountBalances(
  companyId: number,
  startDate: Date,
  endDate: Date
) {
  const db = await getDb();
  if (!db) return [];

  // Get all accounts for the company
  const accounts = await getAccountsByCompany(companyId);

  // Get all posted journal entry lines for the period
  const entries = await db
    .select({
      accountId: journalEntryLines.accountId,
      debit: journalEntryLines.debit,
      credit: journalEntryLines.credit,
    })
    .from(journalEntryLines)
    .innerJoin(journalEntries, eq(journalEntries.id, journalEntryLines.journalEntryId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        gte(journalEntries.entryDate, startDate),
        lte(journalEntries.entryDate, endDate),
        eq(journalEntries.status, "posted")
      )
    );

  // Calculate balances
  const balanceMap = new Map<number, { debit: number; credit: number }>();

  for (const entry of entries) {
    const current = balanceMap.get(entry.accountId) || { debit: 0, credit: 0 };
    current.debit += entry.debit;
    current.credit += entry.credit;
    balanceMap.set(entry.accountId, current);
  }

  // Combine with account details and opening balances
  return accounts.map((account) => {
    const balance = balanceMap.get(account.id) || { debit: 0, credit: 0 };
    const totalDebit = account.openingDebit + balance.debit;
    const totalCredit = account.openingCredit + balance.credit;
    const netBalance = totalDebit - totalCredit;

    return {
      ...account,
      periodDebit: balance.debit,
      periodCredit: balance.credit,
      totalDebit,
      totalCredit,
      netBalance,
    };
  });
}




// Document Management
export async function saveDocument(data: {
  companyId: number;
  uploadedBy: number;
  fileName: string;
  fileUrl: string;
  fileKey: string;
  fileSize?: number;
  mimeType?: string;
  documentType?: "invoice" | "receipt" | "cheque" | "grn" | "payment_voucher" | "other";
  ocrResult?: string;
  journalEntryId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(documents).values([data]);
  return { id: Number(result.insertId), ...data };
}

export async function getDocuments(companyId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(documents)
    .where(eq(documents.companyId, companyId))
    .orderBy(desc(documents.createdAt))
    .limit(limit);
}




// ==================== SALES INVOICES ====================

export async function createSalesInvoice(invoice: InsertSalesInvoice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(salesInvoices).values([invoice]);
  return Number(result.insertId);
}

export async function createSalesInvoiceItem(item: InsertSalesInvoiceItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(salesInvoiceItems).values([item]);
  return { id: Number(result.insertId), ...item };
}

export async function getSalesInvoicesByCompany(companyId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(salesInvoices)
    .where(eq(salesInvoices.companyId, companyId))
    .orderBy(desc(salesInvoices.createdAt))
    .limit(limit);
}

export async function getSalesInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(salesInvoices).where(eq(salesInvoices.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSalesInvoiceItems(invoiceId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(salesInvoiceItems)
    .where(eq(salesInvoiceItems.invoiceId, invoiceId));
}

export async function updateSalesInvoice(id: number, updates: Partial<InsertSalesInvoice>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(salesInvoices).set(updates).where(eq(salesInvoices.id, id));
  return { success: true };
}

// ==================== CASH RECEIPTS ====================

export async function createCashReceipt(receipt: InsertCashReceipt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(cashReceipts).values([receipt]);
  return { id: Number(result.insertId), ...receipt };
}

export async function getCashReceiptsByCompany(companyId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(cashReceipts)
    .where(eq(cashReceipts.companyId, companyId))
    .orderBy(desc(cashReceipts.createdAt))
    .limit(limit);
}

export async function getCashReceiptById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(cashReceipts).where(eq(cashReceipts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ==================== CASH PAYMENTS ====================

export async function createCashPayment(payment: InsertCashPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(cashPayments).values([payment]);
  return { id: Number(result.insertId), ...payment };
}

export async function getCashPaymentsByCompany(companyId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(cashPayments)
    .where(eq(cashPayments.companyId, companyId))
    .orderBy(desc(cashPayments.createdAt))
    .limit(limit);
}

export async function getCashPaymentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(cashPayments).where(eq(cashPayments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}


// ==================== UPDATE FUNCTIONS FOR JOURNAL ENTRY LINKING ====================

export async function updateSalesInvoiceJournalEntry(invoiceId: number, journalEntryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(salesInvoices)
    .set({ journalEntryId })
    .where(eq(salesInvoices.id, invoiceId));
  
  return { success: true };
}

export async function updateCashReceiptJournalEntry(receiptId: number, journalEntryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(cashReceipts)
    .set({ journalEntryId })
    .where(eq(cashReceipts.id, receiptId));
  
  return { success: true };
}

export async function updateCashPaymentJournalEntry(paymentId: number, journalEntryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(cashPayments)
    .set({ journalEntryId })
    .where(eq(cashPayments.id, paymentId));
  
  return { success: true };
}



// Authentication functions
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUser(user: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Hash password if provided
  let userData = { ...user };
  if (user.password) {
    userData.password = await bcrypt.hash(user.password, 10);
  }
  
  const result = await db.insert(users).values(userData);
  return result[0].insertId;
}



export async function updateUserLastSignIn(userId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ lastSignedIn: new Date() })
    .where(eq(users.id, userId));
}

// ==================== USER MANAGEMENT ====================

export async function updateUserPassword(userId: number, hashedPassword: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, userId));
}

export async function updateUserStatus(userId: number, isActive: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users)
    .set({ isActive })
    .where(eq(users.id, userId));
}

export async function updateUserRole(userId: number, role: "user" | "admin" | "client_admin"): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ==================== SUBSCRIPTION MANAGEMENT ====================

export async function updateSubscriptionTier(companyId: number, tier: "basic" | "primary" | "premium" | "enterprise"): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(companies).set({ subscriptionTier: tier }).where(eq(companies.id, companyId));
}

export async function updateSubscriptionPayment(companyId: number, amountPaid: number, paymentStatus: "paid" | "unpaid" | "overdue" | "partial", outstandingBalance?: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(companies).set({ 
    amountPaid,
    paymentStatus,
    lastPaymentDate: new Date(),
    ...(outstandingBalance !== undefined && { outstandingBalance }),
  }).where(eq(companies.id, companyId));
}
