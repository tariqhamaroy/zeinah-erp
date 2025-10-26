import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, index, uniqueIndex, date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control for admin and client users.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "client_admin"]).default("user").notNull(),
  companyId: int("companyId"), // Link to company for client users
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, (table) => ({
  companyIdx: index("company_idx").on(table.companyId),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Companies/Client Organizations
 * Stores all client company information with mandatory registration details
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  tradeLicenseNo: varchar("tradeLicenseNo", { length: 100 }).notNull().unique(),
  taxRegistrationNo: varchar("taxRegistrationNo", { length: 100 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  industry: varchar("industry", { length: 100 }),
  legalStructure: varchar("legalStructure", { length: 100 }), // LLC, Sole Proprietorship, etc.
  
  // Subscription details
  subscriptionTier: mysqlEnum("subscriptionTier", ["basic", "primary", "premium", "enterprise"]).default("basic").notNull(),
  subscriptionStatus: mysqlEnum("subscriptionStatus", ["pending", "active", "suspended", "cancelled"]).default("pending").notNull(),
  subscriptionStartDate: timestamp("subscriptionStartDate"),
  subscriptionEndDate: timestamp("subscriptionEndDate"),
  
  // Financial settings
  financialYearStart: varchar("financialYearStart", { length: 5 }), // MM-DD format
  vatPeriod: mysqlEnum("vatPeriod", ["monthly", "quarterly"]).default("quarterly"),
  baseCurrency: varchar("baseCurrency", { length: 3 }).default("AED"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Chart of Accounts
 * Account structure for each company following IFRS classification
 */
export const chartOfAccounts = mysqlTable("chartOfAccounts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", [
    "asset", "liability", "equity", "revenue", "expense", "cost_of_sales"
  ]).notNull(),
  accountType: varchar("accountType", { length: 100 }).notNull(), // Current Asset, Fixed Asset, etc.
  parentAccountId: int("parentAccountId"), // For hierarchical accounts
  isActive: boolean("isActive").default(true).notNull(),
  
  // Opening balances
  openingDebit: int("openingDebit").default(0).notNull(), // Store in smallest currency unit (fils)
  openingCredit: int("openingCredit").default(0).notNull(),
  openingBalanceDate: timestamp("openingBalanceDate"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyCodeIdx: uniqueIndex("company_code_idx").on(table.companyId, table.code),
  companyIdx: index("coa_company_idx").on(table.companyId),
  categoryIdx: index("category_idx").on(table.category),
}));

export type ChartOfAccount = typeof chartOfAccounts.$inferSelect;
export type InsertChartOfAccount = typeof chartOfAccounts.$inferInsert;

/**
 * Journal Entries (Header)
 * Main journal entry records with auto-numbering
 */
export const journalEntries = mysqlTable("journalEntries", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  entryNumber: varchar("entryNumber", { length: 50 }).notNull(),
  entryDate: timestamp("entryDate").notNull(),
  description: text("description"),
  reference: varchar("reference", { length: 100 }), // External reference (invoice no, etc.)
  
  // Source tracking
  entrySource: mysqlEnum("entrySource", ["manual", "auto_ocr", "import"]).default("manual").notNull(),
  documentId: int("documentId"), // Link to uploaded document if auto-generated
  
  // Validation
  isBalanced: boolean("isBalanced").default(false).notNull(),
  totalDebit: int("totalDebit").default(0).notNull(),
  totalCredit: int("totalCredit").default(0).notNull(),
  
  // Status
  status: mysqlEnum("status", ["draft", "posted", "void"]).default("draft").notNull(),
  postedAt: timestamp("postedAt"),
  postedBy: int("postedBy"),
  
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyNumberIdx: uniqueIndex("company_number_idx").on(table.companyId, table.entryNumber),
  companyDateIdx: index("company_date_idx").on(table.companyId, table.entryDate),
  statusIdx: index("status_idx").on(table.status),
}));

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = typeof journalEntries.$inferInsert;

/**
 * Journal Entry Lines (Detail)
 * Individual debit/credit lines for each journal entry
 */
export const journalEntryLines = mysqlTable("journalEntryLines", {
  id: int("id").autoincrement().primaryKey(),
  journalEntryId: int("journalEntryId").notNull(),
  accountId: int("accountId").notNull(),
  description: text("description"),
  debit: int("debit").default(0).notNull(),
  credit: int("credit").default(0).notNull(),
  lineNumber: int("lineNumber").notNull(), // Order within the entry
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  entryIdx: index("entry_idx").on(table.journalEntryId),
  accountIdx: index("account_idx").on(table.accountId),
}));

export type JournalEntryLine = typeof journalEntryLines.$inferSelect;
export type InsertJournalEntryLine = typeof journalEntryLines.$inferInsert;

/**
 * Uploaded Documents
 * Stores information about uploaded documents for OCR processing
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(), // S3 URL
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // S3 key
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  
  // OCR processing
  documentType: mysqlEnum("documentType", [
    "invoice", "receipt", "cheque", "grn", "payment_voucher", "other"
  ]),
  ocrStatus: mysqlEnum("ocrStatus", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  ocrResult: text("ocrResult"), // JSON of extracted data
  ocrProcessedAt: timestamp("ocrProcessedAt"),
  
  // Journal entry generation
  journalEntryId: int("journalEntryId"), // Link to auto-generated JE
  isProcessed: boolean("isProcessed").default(false).notNull(),
  
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyIdx: index("doc_company_idx").on(table.companyId),
  statusIdx: index("ocr_status_idx").on(table.ocrStatus),
}));

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * VAT Transactions
 * Tracks VAT-related transactions for reporting
 */
export const vatTransactions = mysqlTable("vatTransactions", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  journalEntryId: int("journalEntryId").notNull(),
  transactionDate: timestamp("transactionDate").notNull(),
  
  vatType: mysqlEnum("vatType", ["input", "output"]).notNull(),
  vatRate: int("vatRate").notNull(), // Percentage * 100 (e.g., 5% = 500)
  taxableAmount: int("taxableAmount").notNull(),
  vatAmount: int("vatAmount").notNull(),
  
  vatPeriod: varchar("vatPeriod", { length: 7 }).notNull(), // YYYY-MM or YYYY-QX format
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyPeriodIdx: index("company_period_idx").on(table.companyId, table.vatPeriod),
  companyDateIdx: index("vat_company_date_idx").on(table.companyId, table.transactionDate),
}));

export type VatTransaction = typeof vatTransactions.$inferSelect;
export type InsertVatTransaction = typeof vatTransactions.$inferInsert;

/**
 * Corporate Tax Transactions
 * Tracks corporate tax-related transactions
 */
export const corporateTaxTransactions = mysqlTable("corporateTaxTransactions", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  fiscalYear: varchar("fiscalYear", { length: 9 }).notNull(), // YYYY-YYYY format
  
  taxableIncome: int("taxableIncome").notNull(),
  taxRate: int("taxRate").notNull(), // Percentage * 100
  taxAmount: int("taxAmount").notNull(),
  
  adjustments: text("adjustments"), // JSON of tax adjustments
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyYearIdx: uniqueIndex("company_year_idx").on(table.companyId, table.fiscalYear),
}));

export type CorporateTaxTransaction = typeof corporateTaxTransactions.$inferSelect;
export type InsertCorporateTaxTransaction = typeof corporateTaxTransactions.$inferInsert;

/**
 * Inventory Items (for Premium/Enterprise tiers)
 */
export const inventoryItems = mysqlTable("inventoryItems", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  itemCode: varchar("itemCode", { length: 50 }).notNull(),
  itemName: varchar("itemName", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  unitOfMeasure: varchar("unitOfMeasure", { length: 50 }),
  
  unitCost: int("unitCost").default(0).notNull(),
  unitPrice: int("unitPrice").default(0).notNull(),
  
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyCodeIdx: uniqueIndex("inv_company_code_idx").on(table.companyId, table.itemCode),
}));

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type InsertInventoryItem = typeof inventoryItems.$inferInsert;

/**
 * Inventory Movements
 * Tracks stock in/out movements
 */
export const inventoryMovements = mysqlTable("inventoryMovements", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  itemId: int("itemId").notNull(),
  movementDate: timestamp("movementDate").notNull(),
  movementType: mysqlEnum("movementType", ["in", "out", "adjustment"]).notNull(),
  quantity: int("quantity").notNull(),
  unitCost: int("unitCost").notNull(),
  reference: varchar("reference", { length: 100 }),
  warehouseId: int("warehouseId"),
  
  journalEntryId: int("journalEntryId"), // Link to accounting entry
  
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  itemDateIdx: index("item_date_idx").on(table.itemId, table.movementDate),
  companyIdx: index("inv_mov_company_idx").on(table.companyId),
}));

export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type InsertInventoryMovement = typeof inventoryMovements.$inferInsert;

/**
 * Employees (for Payroll - Premium tier)
 */
export const employees = mysqlTable("employees", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  employeeCode: varchar("employeeCode", { length: 50 }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  
  position: varchar("position", { length: 100 }),
  department: varchar("department", { length: 100 }),
  hireDate: timestamp("hireDate"),
  
  basicSalary: int("basicSalary").notNull(),
  allowances: text("allowances"), // JSON of various allowances
  
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyCodeIdx: uniqueIndex("emp_company_code_idx").on(table.companyId, table.employeeCode),
}));

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

/**
 * Payroll Records
 */
export const payrollRecords = mysqlTable("payrollRecords", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  employeeId: int("employeeId").notNull(),
  payrollPeriod: varchar("payrollPeriod", { length: 7 }).notNull(), // YYYY-MM format
  
  basicSalary: int("basicSalary").notNull(),
  allowances: int("allowances").default(0).notNull(),
  deductions: int("deductions").default(0).notNull(),
  netSalary: int("netSalary").notNull(),
  
  paymentDate: timestamp("paymentDate"),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid"]).default("pending").notNull(),
  
  journalEntryId: int("journalEntryId"),
  
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyPeriodIdx: index("payroll_company_period_idx").on(table.companyId, table.payrollPeriod),
  employeeIdx: index("employee_idx").on(table.employeeId),
}));

export type PayrollRecord = typeof payrollRecords.$inferSelect;
export type InsertPayrollRecord = typeof payrollRecords.$inferInsert;

/**
 * Cost Centers
 */
export const costCenters = mysqlTable("costCenters", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyCodeIdx: uniqueIndex("cc_company_code_idx").on(table.companyId, table.code),
}));

export type CostCenter = typeof costCenters.$inferSelect;
export type InsertCostCenter = typeof costCenters.$inferInsert;

/**
 * Audit Log
 * Tracks all important actions for compliance
 */
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId"),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 100 }),
  entityId: int("entityId"),
  changes: text("changes"), // JSON of before/after values
  ipAddress: varchar("ipAddress", { length: 45 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyIdx: index("audit_company_idx").on(table.companyId),
  userIdx: index("user_idx").on(table.userId),
  createdAtIdx: index("created_at_idx").on(table.createdAt),
}));

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;




/**
 * Sales Invoices
 * Customer invoices with line items
 */
export const salesInvoices = mysqlTable("salesInvoices", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: date("invoiceDate").notNull(),
  dueDate: date("dueDate"),
  
  // Customer information
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 255 }),
  customerPhone: varchar("customerPhone", { length: 50 }),
  customerAddress: text("customerAddress"),
  customerTaxNumber: varchar("customerTaxNumber", { length: 100 }),
  
  // Amounts (in fils)
  subtotal: int("subtotal").notNull(), // Amount before tax
  taxAmount: int("taxAmount").default(0).notNull(), // VAT amount
  taxRate: int("taxRate").default(5).notNull(), // VAT rate (5% for UAE)
  discount: int("discount").default(0).notNull(),
  total: int("total").notNull(), // Final amount
  
  // Payment tracking
  paidAmount: int("paidAmount").default(0).notNull(),
  status: mysqlEnum("status", ["draft", "sent", "paid", "partial", "overdue", "cancelled"]).default("draft").notNull(),
  
  // Notes and references
  notes: text("notes"),
  terms: text("terms"),
  
  // Accounting integration
  journalEntryId: int("journalEntryId"), // Link to auto-generated JE
  
  // Audit fields
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Sales Invoice Line Items
 */
export const salesInvoiceItems = mysqlTable("salesInvoiceItems", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  
  description: varchar("description", { length: 500 }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").notNull(), // in fils
  amount: int("amount").notNull(), // quantity * unitPrice
  
  // Optional account code for revenue classification
  accountCode: varchar("accountCode", { length: 20 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Cash Receipts
 * Record cash received from customers or other sources
 */
export const cashReceipts = mysqlTable("cashReceipts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  receiptNumber: varchar("receiptNumber", { length: 50 }).notNull(),
  receiptDate: date("receiptDate").notNull(),
  
  // Payer information
  receivedFrom: varchar("receivedFrom", { length: 255 }).notNull(),
  
  // Amount (in fils)
  amount: int("amount").notNull(),
  
  // Payment method
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "cheque", "bank_transfer", "card", "other"]).notNull(),
  referenceNumber: varchar("referenceNumber", { length: 100 }), // Cheque number, transfer reference, etc.
  
  // Account classification
  cashAccountCode: varchar("cashAccountCode", { length: 20 }).notNull(), // Debit account (Cash/Bank)
  revenueAccountCode: varchar("revenueAccountCode", { length: 20 }).notNull(), // Credit account (Revenue/AR)
  
  // Optional invoice link
  invoiceId: int("invoiceId"), // If payment is for a specific invoice
  
  // Notes
  description: text("description"),
  notes: text("notes"),
  
  // Accounting integration
  journalEntryId: int("journalEntryId"), // Link to auto-generated JE
  
  // Audit fields
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Cash Payments
 * Record cash paid to suppliers or for expenses
 */
export const cashPayments = mysqlTable("cashPayments", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  paymentNumber: varchar("paymentNumber", { length: 50 }).notNull(),
  paymentDate: date("paymentDate").notNull(),
  
  // Payee information
  paidTo: varchar("paidTo", { length: 255 }).notNull(),
  
  // Amount (in fils)
  amount: int("amount").notNull(),
  
  // Payment method
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "cheque", "bank_transfer", "card", "other"]).notNull(),
  referenceNumber: varchar("referenceNumber", { length: 100 }), // Cheque number, transfer reference, etc.
  
  // Account classification
  cashAccountCode: varchar("cashAccountCode", { length: 20 }).notNull(), // Credit account (Cash/Bank)
  expenseAccountCode: varchar("expenseAccountCode", { length: 20 }).notNull(), // Debit account (Expense/AP)
  
  // Notes
  description: text("description"),
  notes: text("notes"),
  
  // Accounting integration
  journalEntryId: int("journalEntryId"), // Link to auto-generated JE
  
  // Audit fields
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SalesInvoice = typeof salesInvoices.$inferSelect;
export type InsertSalesInvoice = typeof salesInvoices.$inferInsert;
export type SalesInvoiceItem = typeof salesInvoiceItems.$inferSelect;
export type InsertSalesInvoiceItem = typeof salesInvoiceItems.$inferInsert;
export type CashReceipt = typeof cashReceipts.$inferSelect;
export type InsertCashReceipt = typeof cashReceipts.$inferInsert;
export type CashPayment = typeof cashPayments.$inferSelect;
export type InsertCashPayment = typeof cashPayments.$inferInsert;

