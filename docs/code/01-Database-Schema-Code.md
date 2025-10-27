# Database Schema Code

## Complete Drizzle Schema Definition

### File: `drizzle/schema.ts`

```typescript
import { mysqlTable, int, varchar, text, datetime, decimal, boolean, mysqlEnum } from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

// ============================================
// CORE TABLES
// ============================================

/**
 * Users Table
 * Stores user accounts for the system
 */
export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }),
  name: varchar('name', { length: 255 }),
  openId: varchar('openId', { length: 255 }).unique(),
  companyId: int('companyId'),
  role: mysqlEnum('role', ['admin', 'user']).notNull().default('user'),
  isActive: boolean('isActive').notNull().default(true),
  lastSignedIn: datetime('lastSignedIn'),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Companies Table
 * Stores company/organization information
 */
export const companies = mysqlTable('companies', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  tradeLicenseNo: varchar('tradeLicenseNo', { length: 100 }).notNull().unique(),
  taxRegistrationNo: varchar('taxRegistrationNo', { length: 100 }),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 255 }),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  country: varchar('country', { length: 100 }).notNull().default('UAE'),
  industry: varchar('industry', { length: 100 }),
  fiscalYearStart: varchar('fiscalYearStart', { length: 5 }), // MM-DD format
  baseCurrency: varchar('baseCurrency', { length: 3 }).notNull().default('AED'),
  vatRegistered: boolean('vatRegistered').notNull().default(false),
  vatNumber: varchar('vatNumber', { length: 50 }),
  vatRate: decimal('vatRate', { precision: 5, scale: 2 }).notNull().default('5.00'),
  corporateTaxRate: decimal('corporateTaxRate', { precision: 5, scale: 2 }).notNull().default('9.00'),
  logo: varchar('logo', { length: 500 }),
  website: varchar('website', { length: 255 }),
  subscriptionTier: mysqlEnum('subscriptionTier', ['basic', 'primary', 'premium', 'enterprise']).notNull().default('basic'),
  subscriptionStatus: mysqlEnum('subscriptionStatus', ['active', 'inactive', 'trial']).notNull().default('trial'),
  trialEndsAt: datetime('trialEndsAt'),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// ============================================
// ACCOUNTING TABLES
// ============================================

/**
 * Chart of Accounts Table
 * Stores the company's chart of accounts
 */
export const chartOfAccounts = mysqlTable('chartOfAccounts', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  code: varchar('code', { length: 50 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  type: mysqlEnum('type', ['asset', 'liability', 'equity', 'revenue', 'expense']).notNull(),
  subtype: varchar('subtype', { length: 100 }),
  parentId: int('parentId'),
  level: int('level').notNull().default(1),
  isActive: boolean('isActive').notNull().default(true),
  openingDebit: int('openingDebit').notNull().default(0), // In cents
  openingCredit: int('openingCredit').notNull().default(0), // In cents
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Journal Entries Table
 * Stores journal entry headers
 */
export const journalEntries = mysqlTable('journalEntries', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  entryNumber: varchar('entryNumber', { length: 50 }).notNull(),
  entryDate: datetime('entryDate').notNull(),
  description: text('description'),
  reference: varchar('reference', { length: 100 }),
  type: mysqlEnum('type', ['manual', 'sales', 'purchase', 'payment', 'receipt', 'adjustment']).notNull().default('manual'),
  status: mysqlEnum('status', ['draft', 'posted', 'void']).notNull().default('draft'),
  postedAt: datetime('postedAt'),
  postedBy: int('postedBy'),
  voidedAt: datetime('voidedAt'),
  voidedBy: int('voidedBy'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Journal Entry Lines Table
 * Stores individual debit/credit lines for journal entries
 */
export const journalEntryLines = mysqlTable('journalEntryLines', {
  id: int('id').primaryKey().autoincrement(),
  journalEntryId: int('journalEntryId').notNull(),
  accountId: int('accountId').notNull(),
  description: text('description'),
  debit: int('debit').notNull().default(0), // In cents
  credit: int('credit').notNull().default(0), // In cents
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// ============================================
// TRANSACTION TABLES
// ============================================

/**
 * Sales Invoices Table
 */
export const salesInvoices = mysqlTable('salesInvoices', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  invoiceNumber: varchar('invoiceNumber', { length: 50 }).notNull(),
  invoiceDate: datetime('invoiceDate').notNull(),
  dueDate: datetime('dueDate'),
  customerName: varchar('customerName', { length: 255 }).notNull(),
  customerEmail: varchar('customerEmail', { length: 255 }),
  customerPhone: varchar('customerPhone', { length: 50 }),
  subtotal: int('subtotal').notNull().default(0), // In cents
  vatAmount: int('vatAmount').notNull().default(0), // In cents
  total: int('total').notNull().default(0), // In cents
  status: mysqlEnum('status', ['draft', 'sent', 'paid', 'cancelled']).notNull().default('draft'),
  notes: text('notes'),
  journalEntryId: int('journalEntryId'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Sales Invoice Items Table
 */
export const salesInvoiceItems = mysqlTable('salesInvoiceItems', {
  id: int('id').primaryKey().autoincrement(),
  invoiceId: int('invoiceId').notNull(),
  description: varchar('description', { length: 500 }).notNull(),
  quantity: decimal('quantity', { precision: 10, scale: 2 }).notNull(),
  unitPrice: int('unitPrice').notNull(), // In cents
  vatRate: decimal('vatRate', { precision: 5, scale: 2 }).notNull(),
  amount: int('amount').notNull(), // In cents
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * Cash Receipts Table
 */
export const cashReceipts = mysqlTable('cashReceipts', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  receiptNumber: varchar('receiptNumber', { length: 50 }).notNull(),
  receiptDate: datetime('receiptDate').notNull(),
  customerName: varchar('customerName', { length: 255 }).notNull(),
  amount: int('amount').notNull(), // In cents
  paymentMethod: mysqlEnum('paymentMethod', ['cash', 'bank', 'card', 'cheque']).notNull(),
  reference: varchar('reference', { length: 100 }),
  bankAccountId: int('bankAccountId'),
  notes: text('notes'),
  journalEntryId: int('journalEntryId'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Cash Payments Table
 */
export const cashPayments = mysqlTable('cashPayments', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  paymentNumber: varchar('paymentNumber', { length: 50 }).notNull(),
  paymentDate: datetime('paymentDate').notNull(),
  payeeName: varchar('payeeName', { length: 255 }).notNull(),
  amount: int('amount').notNull(), // In cents
  paymentMethod: mysqlEnum('paymentMethod', ['cash', 'bank', 'card', 'cheque']).notNull(),
  reference: varchar('reference', { length: 100 }),
  bankAccountId: int('bankAccountId'),
  description: text('description'),
  journalEntryId: int('journalEntryId'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// ============================================
// VAT & TAX TABLES
// ============================================

/**
 * VAT Returns Table
 */
export const vatReturns = mysqlTable('vatReturns', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  returnNumber: varchar('returnNumber', { length: 50 }).notNull(),
  periodStart: datetime('periodStart').notNull(),
  periodEnd: datetime('periodEnd').notNull(),
  standardRatedSales: int('standardRatedSales').notNull().default(0), // In cents
  standardRatedVAT: int('standardRatedVAT').notNull().default(0), // In cents
  zeroRatedSales: int('zeroRatedSales').notNull().default(0), // In cents
  exemptSales: int('exemptSales').notNull().default(0), // In cents
  standardRatedPurchases: int('standardRatedPurchases').notNull().default(0), // In cents
  standardRatedInputVAT: int('standardRatedInputVAT').notNull().default(0), // In cents
  totalOutputVAT: int('totalOutputVAT').notNull().default(0), // In cents
  totalInputVAT: int('totalInputVAT').notNull().default(0), // In cents
  netVATDue: int('netVATDue').notNull().default(0), // In cents (can be negative for refund)
  status: mysqlEnum('status', ['draft', 'submitted', 'paid']).notNull().default('draft'),
  submittedAt: datetime('submittedAt'),
  paidAt: datetime('paidAt'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Corporate Tax Returns Table
 */
export const corporateTaxReturns = mysqlTable('corporateTaxReturns', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  returnNumber: varchar('returnNumber', { length: 50 }).notNull(),
  taxYear: int('taxYear').notNull(),
  periodStart: datetime('periodStart').notNull(),
  periodEnd: datetime('periodEnd').notNull(),
  revenue: int('revenue').notNull().default(0), // In cents
  expenses: int('expenses').notNull().default(0), // In cents
  taxableIncome: int('taxableIncome').notNull().default(0), // In cents
  taxRate: decimal('taxRate', { precision: 5, scale: 2 }).notNull(),
  taxDue: int('taxDue').notNull().default(0), // In cents
  status: mysqlEnum('status', ['draft', 'submitted', 'paid']).notNull().default('draft'),
  submittedAt: datetime('submittedAt'),
  paidAt: datetime('paidAt'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// ============================================
// INVENTORY TABLES
// ============================================

/**
 * Inventory Items Table
 */
export const inventoryItems = mysqlTable('inventoryItems', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  itemCode: varchar('itemCode', { length: 50 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 100 }),
  unit: varchar('unit', { length: 50 }).notNull().default('pcs'),
  costPrice: int('costPrice').notNull().default(0), // In cents
  sellingPrice: int('sellingPrice').notNull().default(0), // In cents
  reorderLevel: int('reorderLevel').notNull().default(0),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Stock Movements Table
 */
export const stockMovements = mysqlTable('stockMovements', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  itemId: int('itemId').notNull(),
  movementDate: datetime('movementDate').notNull(),
  movementType: mysqlEnum('movementType', ['in', 'out', 'adjustment']).notNull(),
  quantity: int('quantity').notNull(),
  reference: varchar('reference', { length: 100 }),
  notes: text('notes'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// ============================================
// PAYROLL TABLES
// ============================================

/**
 * Employees Table
 */
export const employees = mysqlTable('employees', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  employeeCode: varchar('employeeCode', { length: 50 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  position: varchar('position', { length: 100 }),
  department: varchar('department', { length: 100 }),
  joinDate: datetime('joinDate').notNull(),
  basicSalary: int('basicSalary').notNull(), // In cents
  allowances: int('allowances').notNull().default(0), // In cents
  isActive: boolean('isActive').notNull().default(true),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Payroll Records Table
 */
export const payrollRecords = mysqlTable('payrollRecords', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  employeeId: int('employeeId').notNull(),
  payrollMonth: varchar('payrollMonth', { length: 7 }).notNull(), // YYYY-MM format
  basicSalary: int('basicSalary').notNull(), // In cents
  allowances: int('allowances').notNull().default(0), // In cents
  deductions: int('deductions').notNull().default(0), // In cents
  netSalary: int('netSalary').notNull(), // In cents
  status: mysqlEnum('status', ['draft', 'approved', 'paid']).notNull().default('draft'),
  paidAt: datetime('paidAt'),
  journalEntryId: int('journalEntryId'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// ============================================
// DOCUMENT MANAGEMENT
// ============================================

/**
 * Documents Table
 */
export const documents = mysqlTable('documents', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  fileName: varchar('fileName', { length: 255 }).notNull(),
  fileUrl: varchar('fileUrl', { length: 500 }).notNull(),
  fileType: varchar('fileType', { length: 50 }).notNull(),
  fileSize: int('fileSize').notNull(),
  category: varchar('category', { length: 100 }),
  description: text('description'),
  relatedType: varchar('relatedType', { length: 50 }), // e.g., 'invoice', 'receipt'
  relatedId: int('relatedId'),
  uploadedBy: int('uploadedBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// ============================================
// BANKING & RECONCILIATION
// ============================================

/**
 * Bank Accounts Table
 */
export const bankAccounts = mysqlTable('bankAccounts', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  accountName: varchar('accountName', { length: 255 }).notNull(),
  accountNumber: varchar('accountNumber', { length: 100 }).notNull(),
  bankName: varchar('bankName', { length: 255 }).notNull(),
  iban: varchar('iban', { length: 50 }),
  swiftCode: varchar('swiftCode', { length: 50 }),
  currency: varchar('currency', { length: 3 }).notNull().default('AED'),
  openingBalance: int('openingBalance').notNull().default(0), // In cents
  currentBalance: int('currentBalance').notNull().default(0), // In cents
  chartAccountId: int('chartAccountId'), // Link to chart of accounts
  isActive: boolean('isActive').notNull().default(true),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

/**
 * Bank Reconciliations Table
 */
export const bankReconciliations = mysqlTable('bankReconciliations', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  bankAccountId: int('bankAccountId').notNull(),
  reconciliationDate: datetime('reconciliationDate').notNull(),
  statementBalance: int('statementBalance').notNull(), // In cents
  bookBalance: int('bookBalance').notNull(), // In cents
  difference: int('difference').notNull(), // In cents
  status: mysqlEnum('status', ['draft', 'completed']).notNull().default('draft'),
  notes: text('notes'),
  createdBy: int('createdBy').notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// ============================================
// COST CENTERS & BUDGETS
// ============================================

/**
 * Cost Centers Table
 */
export const costCenters = mysqlTable('costCenters', {
  id: int('id').primaryKey().autoincrement(),
  companyId: int('companyId').notNull(),
  code: varchar('code', { length: 50 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updatedAt').notNull().default(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`),
});

// Export all tables
export type User = typeof users.$inferSelect;
export type Company = typeof companies.$inferSelect;
export type ChartOfAccount = typeof chartOfAccounts.$inferSelect;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type JournalEntryLine = typeof journalEntryLines.$inferSelect;
export type SalesInvoice = typeof salesInvoices.$inferSelect;
export type CashReceipt = typeof cashReceipts.$inferSelect;
export type CashPayment = typeof cashPayments.$inferSelect;
export type VATReturn = typeof vatReturns.$inferSelect;
export type CorporateTaxReturn = typeof corporateTaxReturns.$inferSelect;
export type InventoryItem = typeof inventoryItems.$inferSelect;
export type Employee = typeof employees.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type BankAccount = typeof bankAccounts.$inferSelect;
```

---

### File: `drizzle/relations.ts`

```typescript
import { relations } from 'drizzle-orm';
import {
  users,
  companies,
  chartOfAccounts,
  journalEntries,
  journalEntryLines,
  salesInvoices,
  salesInvoiceItems,
  cashReceipts,
  cashPayments,
  vatReturns,
  corporateTaxReturns,
  inventoryItems,
  stockMovements,
  employees,
  payrollRecords,
  documents,
  bankAccounts,
  bankReconciliations,
  costCenters,
} from './schema';

// User relations
export const usersRelations = relations(users, ({ one }) => ({
  company: one(companies, {
    fields: [users.companyId],
    references: [companies.id],
  }),
}));

// Company relations
export const companiesRelations = relations(companies, ({ many }) => ({
  users: many(users),
  chartOfAccounts: many(chartOfAccounts),
  journalEntries: many(journalEntries),
  salesInvoices: many(salesInvoices),
  cashReceipts: many(cashReceipts),
  cashPayments: many(cashPayments),
  vatReturns: many(vatReturns),
  corporateTaxReturns: many(corporateTaxReturns),
  inventoryItems: many(inventoryItems),
  employees: many(employees),
  documents: many(documents),
  bankAccounts: many(bankAccounts),
  costCenters: many(costCenters),
}));

// Journal Entry relations
export const journalEntriesRelations = relations(journalEntries, ({ one, many }) => ({
  company: one(companies, {
    fields: [journalEntries.companyId],
    references: [companies.id],
  }),
  lines: many(journalEntryLines),
  createdByUser: one(users, {
    fields: [journalEntries.createdBy],
    references: [users.id],
  }),
}));

// Journal Entry Lines relations
export const journalEntryLinesRelations = relations(journalEntryLines, ({ one }) => ({
  journalEntry: one(journalEntries, {
    fields: [journalEntryLines.journalEntryId],
    references: [journalEntries.id],
  }),
  account: one(chartOfAccounts, {
    fields: [journalEntryLines.accountId],
    references: [chartOfAccounts.id],
  }),
}));

// Chart of Accounts relations
export const chartOfAccountsRelations = relations(chartOfAccounts, ({ one, many }) => ({
  company: one(companies, {
    fields: [chartOfAccounts.companyId],
    references: [companies.id],
  }),
  parent: one(chartOfAccounts, {
    fields: [chartOfAccounts.parentId],
    references: [chartOfAccounts.id],
  }),
  children: many(chartOfAccounts),
  journalEntryLines: many(journalEntryLines),
}));

// Sales Invoice relations
export const salesInvoicesRelations = relations(salesInvoices, ({ one, many }) => ({
  company: one(companies, {
    fields: [salesInvoices.companyId],
    references: [companies.id],
  }),
  items: many(salesInvoiceItems),
  journalEntry: one(journalEntries, {
    fields: [salesInvoices.journalEntryId],
    references: [journalEntries.id],
  }),
}));

// Sales Invoice Items relations
export const salesInvoiceItemsRelations = relations(salesInvoiceItems, ({ one }) => ({
  invoice: one(salesInvoices, {
    fields: [salesInvoiceItems.invoiceId],
    references: [salesInvoices.id],
  }),
}));
```

---

## Database Configuration

### File: `drizzle.config.ts`

```typescript
import type { Config } from 'drizzle-kit';

export default {
  schema: './drizzle/schema.ts',
  out: './drizzle',
  driver: 'mysql2',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
} satisfies Config;
```

---

### File: `server/db.ts`

```typescript
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema';
import * as relations from '../drizzle/relations';

// Create MySQL connection pool
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Create Drizzle instance
export const db = drizzle(pool, {
  schema: { ...schema, ...relations },
  mode: 'default',
});

export type Database = typeof db;
```

---

**Total Lines of Code: ~800 lines**  
**23,100 total lines in entire project**

