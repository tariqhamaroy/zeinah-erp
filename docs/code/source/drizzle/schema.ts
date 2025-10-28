import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, index, uniqueIndex, date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control for admin and client users.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(), // Made optional for email/password auth
  name: text("name"),
  email: varchar("email", { length: 320 }).notNull().unique(), // Now required and unique
  password: varchar("password", { length: 255 }), // Hashed password
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "client_admin", "client"]).default("user").notNull(),
  companyId: int("companyId"), // Link to company for client users
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = deactivated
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
  
  // Payment tracking
  subscriptionAmount: int("subscriptionAmount").default(0).notNull(), // Monthly subscription amount in fils
  amountPaid: int("amountPaid").default(0).notNull(), // Total amount paid in fils
  outstandingBalance: int("outstandingBalance").default(0).notNull(), // Outstanding balance in fils
  paymentStatus: mysqlEnum("paymentStatus", ["paid", "unpaid", "overdue", "partial"]).default("unpaid").notNull(),
  lastPaymentDate: timestamp("lastPaymentDate"),
  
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
 * Track all VAT-related transactions with proper classification
 */
export const vatTransactions = mysqlTable("vatTransactions", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  transactionDate: date("transactionDate").notNull(),
  transactionType: mysqlEnum("transactionType", ["sale", "purchase", "import", "export"]).notNull(),
  
  // VAT Classification
  vatType: mysqlEnum("vatType", ["standard", "zero_rated", "exempt", "out_of_scope", "reverse_charge"]).notNull(),
  vatRate: int("vatRate").default(5).notNull(), // Percentage (5 for standard, 0 for zero-rated)
  
  // Amounts in fils (smallest currency unit)
  netAmount: int("netAmount").notNull(), // Amount before VAT
  vatAmount: int("vatAmount").notNull(), // VAT amount
  grossAmount: int("grossAmount").notNull(), // Total including VAT
  
  // VAT Direction
  isInputVat: boolean("isInputVat").default(false).notNull(), // true for purchases (recoverable)
  isOutputVat: boolean("isOutputVat").default(false).notNull(), // true for sales (payable)
  isBlocked: boolean("isBlocked").default(false).notNull(), // Blocked input VAT (non-recoverable)
  
  // References
  invoiceNumber: varchar("invoiceNumber", { length: 100 }),
  supplierTrn: varchar("supplierTrn", { length: 100 }), // Tax Registration Number
  customerTrn: varchar("customerTrn", { length: 100 }),
  journalEntryId: int("journalEntryId"),
  
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyIdx: index("vat_company_idx").on(table.companyId),
  dateIdx: index("vat_date_idx").on(table.transactionDate),
  typeIdx: index("vat_type_idx").on(table.vatType),
}));

export type VatTransaction = typeof vatTransactions.$inferSelect;
export type InsertVatTransaction = typeof vatTransactions.$inferInsert;

/**
 * VAT Returns (Form 201)
 * UAE FTA VAT Return submissions
 */
export const vatReturns = mysqlTable("vatReturns", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  
  // Period Information
  periodStart: date("periodStart").notNull(),
  periodEnd: date("periodEnd").notNull(),
  returnPeriod: mysqlEnum("returnPeriod", ["monthly", "quarterly"]).notNull(),
  
  // Box 1: Standard rated supplies
  box1StandardSupplies: int("box1StandardSupplies").default(0).notNull(),
  box2StandardVat: int("box2StandardVat").default(0).notNull(),
  
  // Box 3: Tax refunds provided to tourists
  box3TouristRefunds: int("box3TouristRefunds").default(0).notNull(),
  
  // Box 4: Zero-rated supplies
  box4ZeroRatedSupplies: int("box4ZeroRatedSupplies").default(0).notNull(),
  
  // Box 5: Exempt supplies
  box5ExemptSupplies: int("box5ExemptSupplies").default(0).notNull(),
  
  // Box 6: Goods imported into UAE
  box6GoodsImported: int("box6GoodsImported").default(0).notNull(),
  
  // Box 7: Adjustments to goods imported (recoverable)
  box7ImportAdjustments: int("box7ImportAdjustments").default(0).notNull(),
  
  // Box 8: Standard rated expenses
  box8StandardExpenses: int("box8StandardExpenses").default(0).notNull(),
  box9RecoverableVat: int("box9RecoverableVat").default(0).notNull(),
  
  // Box 10: Adjustments to recoverable VAT
  box10VatAdjustments: int("box10VatAdjustments").default(0).notNull(),
  
  // Box 11: Net VAT due (payable) or refundable
  box11NetVat: int("box11NetVat").notNull(),
  
  // Submission details
  status: mysqlEnum("status", ["draft", "submitted", "paid", "amended"]).default("draft").notNull(),
  submittedAt: timestamp("submittedAt"),
  submittedBy: int("submittedBy"), // User ID
  paymentDate: timestamp("paymentDate"),
  
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyPeriodIdx: uniqueIndex("company_period_idx").on(table.companyId, table.periodStart, table.periodEnd),
}));

export type VatReturn = typeof vatReturns.$inferSelect;
export type InsertVatReturn = typeof vatReturns.$inferInsert;

/**
 * Corporate Tax Calculations
 * UAE Corporate Tax (9% on taxable income above 375,000 AED)
 */
export const corporateTaxReturns = mysqlTable("corporateTaxReturns", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  
  // Tax Period
  taxYear: int("taxYear").notNull(), // e.g., 2024
  periodStart: date("periodStart").notNull(),
  periodEnd: date("periodEnd").notNull(),
  
  // Income Calculation
  accountingProfit: int("accountingProfit").notNull(), // From financial statements
  taxAdjustments: int("taxAdjustments").default(0).notNull(), // Add-backs and deductions
  taxableIncome: int("taxableIncome").notNull(),
  
  // Tax Calculation (9% above threshold)
  taxFreeThreshold: int("taxFreeThreshold").default(37500000).notNull(), // 375,000 AED in fils
  taxableAmount: int("taxableAmount").notNull(), // Amount above threshold
  taxRate: int("taxRate").default(9).notNull(), // 9%
  taxDue: int("taxDue").notNull(),
  
  // Payments and Credits
  taxPaid: int("taxPaid").default(0).notNull(),
  taxCredits: int("taxCredits").default(0).notNull(),
  netTaxPayable: int("netTaxPayable").notNull(),
  
  // Status
  status: mysqlEnum("status", ["draft", "submitted", "assessed", "paid"]).default("draft").notNull(),
  submittedAt: timestamp("submittedAt"),
  assessmentDate: timestamp("assessmentDate"),
  
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyYearIdx: uniqueIndex("company_year_idx").on(table.companyId, table.taxYear),
}));

export type CorporateTaxReturn = typeof corporateTaxReturns.$inferSelect;
export type InsertCorporateTaxReturn = typeof corporateTaxReturns.$inferInsert;


/**
 * Sales Invoices
 * Customer invoices with line items and VAT
 */
export const salesInvoices = mysqlTable("salesInvoices", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull(),
  invoiceDate: date("invoiceDate").notNull(),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerTrn: varchar("customerTrn", { length: 100 }),
  
  subtotal: int("subtotal").notNull(), // Amount before VAT in fils
  vatAmount: int("vatAmount").notNull(), // VAT amount in fils
  total: int("total").notNull(), // Total including VAT in fils
  
  status: mysqlEnum("status", ["draft", "issued", "paid", "cancelled"]).default("draft").notNull(),
  notes: text("notes"),
  journalEntryId: int("journalEntryId"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyIdx: index("si_company_idx").on(table.companyId),
  invoiceNumberIdx: uniqueIndex("si_invoice_number_idx").on(table.companyId, table.invoiceNumber),
}));

export type SalesInvoice = typeof salesInvoices.$inferSelect;
export type InsertSalesInvoice = typeof salesInvoices.$inferInsert;

/**
 * Sales Invoice Line Items
 */
export const salesInvoiceItems = mysqlTable("salesInvoiceItems", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  description: text("description").notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").notNull(), // In fils
  amount: int("amount").notNull(), // quantity * unitPrice in fils
  vatRate: int("vatRate").default(5).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  invoiceIdx: index("sii_invoice_idx").on(table.invoiceId),
}));

export type SalesInvoiceItem = typeof salesInvoiceItems.$inferSelect;
export type InsertSalesInvoiceItem = typeof salesInvoiceItems.$inferInsert;

/**
 * Cash Receipts
 * Record cash received from customers
 */
export const cashReceipts = mysqlTable("cashReceipts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  receiptNumber: varchar("receiptNumber", { length: 100 }).notNull(),
  receiptDate: date("receiptDate").notNull(),
  
  receivedFrom: varchar("receivedFrom", { length: 255 }).notNull(),
  amount: int("amount").notNull(), // In fils
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "bank_transfer", "cheque", "card"]).notNull(),
  
  accountId: int("accountId").notNull(), // Cash/Bank account
  description: text("description"),
  journalEntryId: int("journalEntryId"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyIdx: index("cr_company_idx").on(table.companyId),
  receiptNumberIdx: uniqueIndex("cr_receipt_number_idx").on(table.companyId, table.receiptNumber),
}));

export type CashReceipt = typeof cashReceipts.$inferSelect;
export type InsertCashReceipt = typeof cashReceipts.$inferInsert;

/**
 * Cash Payments
 * Record cash paid to suppliers/expenses
 */
export const cashPayments = mysqlTable("cashPayments", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  paymentNumber: varchar("paymentNumber", { length: 100 }).notNull(),
  paymentDate: date("paymentDate").notNull(),
  
  paidTo: varchar("paidTo", { length: 255 }).notNull(),
  amount: int("amount").notNull(), // In fils
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "bank_transfer", "cheque", "card"]).notNull(),
  
  accountId: int("accountId").notNull(), // Cash/Bank account
  description: text("description"),
  journalEntryId: int("journalEntryId"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyIdx: index("cp_company_idx").on(table.companyId),
  paymentNumberIdx: uniqueIndex("cp_payment_number_idx").on(table.companyId, table.paymentNumber),
}));

export type CashPayment = typeof cashPayments.$inferSelect;
export type InsertCashPayment = typeof cashPayments.$inferInsert;

/**
 * Cost Centers
 * For departmental/project cost allocation
 */
export const costCenters = mysqlTable("costCenters", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  companyCodeIdx: uniqueIndex("cc_company_code_idx").on(table.companyId, table.code),
}));

export type CostCenter = typeof costCenters.$inferSelect;
export type InsertCostCenter = typeof costCenters.$inferInsert;


/**
 * Suppliers (Vendors)
 */
export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierName: varchar("supplierName", { length: 255 }).notNull(),
  supplierCode: varchar("supplierCode", { length: 50 }),
  contactPerson: varchar("contactPerson", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  trn: varchar("trn", { length: 50 }), // Tax Registration Number
  paymentTerms: int("paymentTerms").default(30), // Days
  creditLimit: int("creditLimit").default(0), // in fils
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

/**
 * Purchase Orders
 */
export const purchaseOrders = mysqlTable("purchaseOrders", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierId: int("supplierId").notNull(),
  poNumber: varchar("poNumber", { length: 50 }).notNull(),
  poDate: date("poDate").notNull(),
  expectedDeliveryDate: date("expectedDeliveryDate"),
  subtotal: int("subtotal").notNull(), // in fils
  vatAmount: int("vatAmount").default(0).notNull(),
  total: int("total").notNull(),
  status: mysqlEnum("status", ["draft", "sent", "confirmed", "received", "cancelled"]).default("draft").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = typeof purchaseOrders.$inferInsert;

/**
 * Purchase Order Items
 */
export const purchaseOrderItems = mysqlTable("purchaseOrderItems", {
  id: int("id").autoincrement().primaryKey(),
  purchaseOrderId: int("purchaseOrderId").notNull(),
  itemDescription: varchar("itemDescription", { length: 500 }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").notNull(), // in fils
  total: int("total").notNull(),
  receivedQuantity: int("receivedQuantity").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;
export type InsertPurchaseOrderItem = typeof purchaseOrderItems.$inferInsert;

/**
 * Goods Receipt Notes (GRN)
 */
export const goodsReceiptNotes = mysqlTable("goodsReceiptNotes", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  purchaseOrderId: int("purchaseOrderId").notNull(),
  grnNumber: varchar("grnNumber", { length: 50 }).notNull(),
  grnDate: date("grnDate").notNull(),
  receivedBy: varchar("receivedBy", { length: 255 }),
  notes: text("notes"),
  status: mysqlEnum("status", ["draft", "confirmed"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GoodsReceiptNote = typeof goodsReceiptNotes.$inferSelect;
export type InsertGoodsReceiptNote = typeof goodsReceiptNotes.$inferInsert;

/**
 * Purchase Invoices
 */
export const purchaseInvoices = mysqlTable("purchaseInvoices", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierId: int("supplierId").notNull(),
  purchaseOrderId: int("purchaseOrderId"),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: date("invoiceDate").notNull(),
  dueDate: date("dueDate"),
  subtotal: int("subtotal").notNull(), // in fils
  vatAmount: int("vatAmount").default(0).notNull(),
  total: int("total").notNull(),
  paidAmount: int("paidAmount").default(0).notNull(),
  status: mysqlEnum("status", ["draft", "posted", "paid", "cancelled"]).default("draft").notNull(),
  notes: text("notes"),
  journalEntryId: int("journalEntryId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PurchaseInvoice = typeof purchaseInvoices.$inferSelect;
export type InsertPurchaseInvoice = typeof purchaseInvoices.$inferInsert;

/**
 * Supplier Payments
 */
export const supplierPayments = mysqlTable("supplierPayments", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierId: int("supplierId").notNull(),
  paymentNumber: varchar("paymentNumber", { length: 50 }).notNull(),
  paymentDate: date("paymentDate").notNull(),
  amount: int("amount").notNull(), // in fils
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "bank_transfer", "cheque", "card"]).notNull(),
  accountId: int("accountId").notNull(), // Cash/Bank account
  reference: varchar("reference", { length: 255 }),
  notes: text("notes"),
  journalEntryId: int("journalEntryId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SupplierPayment = typeof supplierPayments.$inferSelect;
export type InsertSupplierPayment = typeof supplierPayments.$inferInsert;

/**
 * Inventory Items
 */
export const inventoryItems = mysqlTable("inventoryItems", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  itemCode: varchar("itemCode", { length: 50 }).notNull(),
  itemName: varchar("itemName", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  unit: varchar("unit", { length: 50 }).default("pcs").notNull(), // pcs, kg, liter, etc.
  costPrice: int("costPrice").default(0).notNull(), // in fils
  sellingPrice: int("sellingPrice").default(0).notNull(), // in fils
  reorderLevel: int("reorderLevel").default(0).notNull(),
  currentStock: int("currentStock").default(0).notNull(),
  inventoryAccountId: int("inventoryAccountId"), // Link to CoA
  cogsAccountId: int("cogsAccountId"), // Cost of Goods Sold account
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type InsertInventoryItem = typeof inventoryItems.$inferInsert;

/**
 * Stock Movements (for tracking all inventory changes)
 */
export const stockMovements = mysqlTable("stockMovements", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  itemId: int("itemId").notNull(),
  movementType: mysqlEnum("movementType", ["purchase", "sale", "adjustment", "transfer"]).notNull(),
  quantity: int("quantity").notNull(), // Positive for inbound, negative for outbound
  unitCost: int("unitCost").default(0).notNull(), // in fils
  totalCost: int("totalCost").default(0).notNull(), // in fils
  referenceType: varchar("referenceType", { length: 50 }), // "purchase_invoice", "sales_invoice", "adjustment"
  referenceId: int("referenceId"),
  movementDate: date("movementDate").notNull(),
  notes: text("notes"),
  journalEntryId: int("journalEntryId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockMovement = typeof stockMovements.$inferSelect;
export type InsertStockMovement = typeof stockMovements.$inferInsert;

/**
 * Stock Adjustments (for manual corrections)
 */
export const stockAdjustments = mysqlTable("stockAdjustments", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  adjustmentNumber: varchar("adjustmentNumber", { length: 50 }).notNull(),
  adjustmentDate: date("adjustmentDate").notNull(),
  adjustmentType: mysqlEnum("adjustmentType", ["increase", "decrease"]).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["draft", "posted"]).default("draft").notNull(),
  journalEntryId: int("journalEntryId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockAdjustment = typeof stockAdjustments.$inferSelect;
export type InsertStockAdjustment = typeof stockAdjustments.$inferInsert;

/**
 * Stock Adjustment Items
 */
export const stockAdjustmentItems = mysqlTable("stockAdjustmentItems", {
  id: int("id").autoincrement().primaryKey(),
  adjustmentId: int("adjustmentId").notNull(),
  itemId: int("itemId").notNull(),
  quantity: int("quantity").notNull(),
  unitCost: int("unitCost").notNull(), // in fils
  totalCost: int("totalCost").notNull(), // in fils
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockAdjustmentItem = typeof stockAdjustmentItems.$inferSelect;
export type InsertStockAdjustmentItem = typeof stockAdjustmentItems.$inferInsert;

/**
 * Employees
 */
export const employees = mysqlTable("employees", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  employeeCode: varchar("employeeCode", { length: 50 }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  department: varchar("department", { length: 100 }),
  position: varchar("position", { length: 100 }),
  hireDate: date("hireDate").notNull(),
  terminationDate: date("terminationDate"),
  basicSalary: int("basicSalary").notNull(), // in fils
  housingAllowance: int("housingAllowance").default(0).notNull(),
  transportAllowance: int("transportAllowance").default(0).notNull(),
  otherAllowances: int("otherAllowances").default(0).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "terminated"]).default("active").notNull(),
  bankName: varchar("bankName", { length: 100 }),
  bankAccountNumber: varchar("bankAccountNumber", { length: 50 }),
  iban: varchar("iban", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

/**
 * Payroll Runs
 */
export const payrollRuns = mysqlTable("payrollRuns", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  payrollNumber: varchar("payrollNumber", { length: 50 }).notNull(),
  periodStart: date("periodStart").notNull(),
  periodEnd: date("periodEnd").notNull(),
  paymentDate: date("paymentDate").notNull(),
  totalGrossSalary: int("totalGrossSalary").notNull(), // in fils
  totalDeductions: int("totalDeductions").notNull(),
  totalNetSalary: int("totalNetSalary").notNull(),
  status: mysqlEnum("status", ["draft", "processed", "paid"]).default("draft").notNull(),
  journalEntryId: int("journalEntryId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
});

export type PayrollRun = typeof payrollRuns.$inferSelect;
export type InsertPayrollRun = typeof payrollRuns.$inferInsert;

/**
 * Payroll Items (individual employee payroll in a run)
 */
export const payrollItems = mysqlTable("payrollItems", {
  id: int("id").autoincrement().primaryKey(),
  payrollRunId: int("payrollRunId").notNull(),
  employeeId: int("employeeId").notNull(),
  basicSalary: int("basicSalary").notNull(), // in fils
  housingAllowance: int("housingAllowance").default(0).notNull(),
  transportAllowance: int("transportAllowance").default(0).notNull(),
  otherAllowances: int("otherAllowances").default(0).notNull(),
  overtimePay: int("overtimePay").default(0).notNull(),
  grossSalary: int("grossSalary").notNull(),
  
  // Deductions
  absenceDeduction: int("absenceDeduction").default(0).notNull(),
  lateDeduction: int("lateDeduction").default(0).notNull(),
  loanDeduction: int("loanDeduction").default(0).notNull(),
  otherDeductions: int("otherDeductions").default(0).notNull(),
  totalDeductions: int("totalDeductions").notNull(),
  
  netSalary: int("netSalary").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PayrollItem = typeof payrollItems.$inferSelect;
export type InsertPayrollItem = typeof payrollItems.$inferInsert;

/**
 * Employee Loans
 */
export const employeeLoans = mysqlTable("employeeLoans", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  employeeId: int("employeeId").notNull(),
  loanNumber: varchar("loanNumber", { length: 50 }).notNull(),
  loanAmount: int("loanAmount").notNull(), // in fils
  installmentAmount: int("installmentAmount").notNull(),
  remainingBalance: int("remainingBalance").notNull(),
  loanDate: date("loanDate").notNull(),
  status: mysqlEnum("status", ["active", "paid", "cancelled"]).default("active").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmployeeLoan = typeof employeeLoans.$inferSelect;
export type InsertEmployeeLoan = typeof employeeLoans.$inferInsert;

/**
 * Bank Accounts
 */
export const bankAccounts = mysqlTable("bankAccounts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  accountId: int("accountId").notNull(), // Link to Chart of Accounts
  bankName: varchar("bankName", { length: 100 }).notNull(),
  accountNumber: varchar("accountNumber", { length: 50 }).notNull(),
  iban: varchar("iban", { length: 50 }),
  currency: varchar("currency", { length: 3 }).default("AED").notNull(),
  currentBalance: int("currentBalance").default(0).notNull(), // in fils
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = typeof bankAccounts.$inferInsert;

/**
 * Bank Reconciliations
 */
export const bankReconciliations = mysqlTable("bankReconciliations", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  bankAccountId: int("bankAccountId").notNull(),
  reconciliationNumber: varchar("reconciliationNumber", { length: 50 }).notNull(),
  reconciliationDate: date("reconciliationDate").notNull(),
  statementDate: date("statementDate").notNull(),
  statementBalance: int("statementBalance").notNull(), // in fils
  bookBalance: int("bookBalance").notNull(),
  status: mysqlEnum("status", ["draft", "completed"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BankReconciliation = typeof bankReconciliations.$inferSelect;
export type InsertBankReconciliation = typeof bankReconciliations.$inferInsert;

/**
 * Bank Reconciliation Items
 */
export const bankReconciliationItems = mysqlTable("bankReconciliationItems", {
  id: int("id").autoincrement().primaryKey(),
  reconciliationId: int("reconciliationId").notNull(),
  transactionType: mysqlEnum("transactionType", ["deposit_in_transit", "outstanding_check", "bank_charge", "bank_interest", "error"]).notNull(),
  description: text("description").notNull(),
  amount: int("amount").notNull(), // in fils
  transactionDate: date("transactionDate").notNull(),
  journalEntryId: int("journalEntryId"),
  cleared: boolean("cleared").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BankReconciliationItem = typeof bankReconciliationItems.$inferSelect;
export type InsertBankReconciliationItem = typeof bankReconciliationItems.$inferInsert;
