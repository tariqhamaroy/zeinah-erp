# Zeinah ERP - AFAQ Al Ain AI Accounting System
## Complete System Documentation

**Version:** 807cd7f8  
**Date:** October 27, 2025  
**Developer:** AFAQ Al Ain Tax Consultant & Bookkeeping  
**Website:** https://afaqacctg-lrdkdxpr.manus.space

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Subscription Tiers](#subscription-tiers)
4. [Core Features](#core-features)
5. [Admin Portal](#admin-portal)
6. [Client Portal](#client-portal)
7. [API Documentation](#api-documentation)
8. [Database Schema](#database-schema)
9. [User Guides](#user-guides)
10. [Technical Stack](#technical-stack)

---

## System Overview

Zeinah ERP is a comprehensive AI-powered Enterprise Resource Planning system designed specifically for UAE businesses. The system provides complete financial management, accounting, bookkeeping, tax compliance, and business analytics capabilities with IFRS-compliant reporting.

### Key Highlights

- **IFRS Compliant**: All financial statements follow International Financial Reporting Standards
- **UAE Tax Ready**: Built-in VAT and Corporate Tax reporting for UAE Federal Tax Authority compliance
- **Multi-Tier Subscription**: Four subscription levels (Basic, Primary, Premium, Enterprise) with progressive features
- **AI Document Processing**: Automatic journal entry generation from uploaded invoices and receipts
- **Real-time Analytics**: Live financial dashboards with ROI, ROE, ROA metrics
- **Bank-Level Security**: AWS-hosted with encrypted data storage and automatic backups

---

## Architecture

### Technology Stack

**Frontend:**
- React 18.2.0 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- Shadcn/ui component library
- Wouter for routing
- TRPC for type-safe API calls

**Backend:**
- Node.js 22.13.0
- Express.js server
- TRPC for API layer
- Drizzle ORM for database
- MySQL database
- JWT authentication
- bcryptjs for password hashing

**Infrastructure:**
- AWS S3 for file storage
- Manus Cloud Platform for hosting
- SSL/TLS encryption
- Automatic backups

### Project Structure

```
afaq-accounting-system/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utilities and configurations
│   │   └── styles/        # CSS and print styles
├── server/                # Backend Node.js application
│   ├── _core/            # Core server utilities
│   ├── routers.ts        # API route definitions
│   ├── db.ts             # Database operations
│   ├── reportsRouter.ts  # Financial reports API
│   ├── payrollRouter.ts  # Payroll management API
│   └── ...               # Other specialized routers
├── drizzle/              # Database schema and migrations
│   └── schema.ts         # Database table definitions
└── shared/               # Shared types and constants
```

---

## Subscription Tiers

The system implements a four-tier subscription model with progressive feature access:

### Basic Tier (AED 99/month)
**Target:** Small businesses and startups

**Features:**
- Dashboard with key metrics
- Chart of Accounts management
- Journal Entries (manual and AI-assisted)
- Trial Balance
- Income Statement
- Balance Sheet
- Document upload and management
- IFRS-compliant reports

### Primary Tier (AED 199/month)
**Target:** Growing businesses with tax obligations

**All Basic Features Plus:**
- Equity Statement
- Cash Flow Statement
- VAT Report (UAE FTA compliant)
- Corporate Tax Report (9% UAE CT)
- Tax Compliance Tools
- Advanced filtering and search

### Premium Tier (AED 399/month)
**Target:** Established businesses with employees

**All Primary Features Plus:**
- Cash Receipts management
- Cash Payments management
- Financial Ratio Analysis (15+ ratios)
- ROI, ROE, ROA metrics
- Payroll Services
- Employee Management
- Advanced Analytics dashboards

### Enterprise Tier (AED 799/month)
**Target:** Large organizations with complex operations

**All Premium Features Plus:**
- Procurement Management
- Inventory Management
- Bank Reconciliation
- Vendor Reconciliation
- Accounts Receivable/Payable
- Dedicated Support
- Custom integrations
- Priority processing

---

## Core Features

### 1. Chart of Accounts

**Description:** Comprehensive account management system with hierarchical structure following UAE accounting standards.

**Key Functions:**
- Create, edit, delete accounts
- Import from CSV/Excel
- Account categories: Assets, Liabilities, Equity, Revenue, Expenses
- Opening balance support (Dr/Cr)
- Company-specific isolation
- Duplicate code validation

**Code Example:**
```typescript
// Import Chart of Accounts from Excel
const handleFileUpload = async (file: File) => {
  const workbook = XLSX.read(await file.arrayBuffer());
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(worksheet);
  
  const accounts = data.map((row: any) => ({
    code: row['Account Code'],
    name: row['Account Name'],
    accountType: row['Account Type'],
    category: mapCategory(row['Account Type']),
    openingDebit: (row['Debit'] || 0) * 100, // Convert to fils
    openingCredit: (row['Credit'] || 0) * 100,
  }));
  
  await bulkCreateMutation.mutateAsync({ accounts });
};
```

**Interface:**
- Table view with search and filter
- Add Account button (opens dialog)
- Import button (CSV/Excel upload)
- Edit/Delete actions per row
- Pagination for large datasets

---

### 2. Journal Entries

**Description:** Double-entry bookkeeping system with AI-assisted entry creation from uploaded documents.

**Key Functions:**
- Manual journal entry creation
- AI document processing (OCR)
- Multi-line entries with debit/credit validation
- Auto-balancing verification
- Entry status tracking (draft/posted)
- Attachment support

**Code Example:**
```typescript
// Create Journal Entry
const createJournalEntry = async (data: JournalEntryInput) => {
  const jeId = await db.createJournalEntry({
    companyId: user.companyId,
    entryDate: new Date(data.entryDate),
    entryNumber: data.entryNumber,
    description: data.description,
    reference: data.reference,
    status: 'posted',
    createdBy: user.id,
  });
  
  await db.createJournalEntryLines(
    data.lines.map((line, idx) => ({
      journalEntryId: jeId,
      accountId: line.accountId,
      debit: line.debit * 100, // Convert to fils
      credit: line.credit * 100,
      lineNumber: idx + 1,
    }))
  );
  
  return { success: true, journalEntryId: jeId };
};
```

**Interface:**
- List view with filters (date range, status)
- Create Entry button
- Entry form with dynamic line items
- Debit/Credit running totals
- Balance validation indicator
- Document attachment area

---

### 3. Financial Reports

**Description:** IFRS-compliant financial statements with professional print layouts.

#### 3.1 Trial Balance

**Calculation Logic:**
```typescript
// Trial Balance Report
const trialBalance = await Promise.all(
  accounts.map(async (account) => {
    const lines = await getJournalEntryLines(account.id);
    
    const transactionDebit = lines.reduce((sum, line) => 
      sum + Number(line.debit), 0);
    const transactionCredit = lines.reduce((sum, line) => 
      sum + Number(line.credit), 0);
    
    const totalDebit = account.openingDebit + transactionDebit;
    const totalCredit = account.openingCredit + transactionCredit;
    
    return {
      accountCode: account.code,
      accountName: account.name,
      debit: totalDebit / 100,
      credit: totalCredit / 100,
    };
  })
);
```

#### 3.2 Income Statement

**Calculation Logic:**
```typescript
// Income Statement
const getAccountBalance = (account, lines) => {
  const transactionDebit = lines.reduce((sum, l) => 
    sum + Number(l.debit), 0);
  const transactionCredit = lines.reduce((sum, l) => 
    sum + Number(l.credit), 0);
  
  const totalDebit = account.openingDebit + transactionDebit;
  const totalCredit = account.openingCredit + transactionCredit;
  
  // Revenue: Credit balance (Credit - Debit)
  // Expenses: Debit balance (Debit - Credit)
  if (account.category === 'revenue') {
    return (totalCredit - totalDebit) / 100;
  } else {
    return (totalDebit - totalCredit) / 100;
  }
};

const revenue = revenueAccounts.map(acc => ({
  accountName: acc.name,
  amount: getAccountBalance(acc, lines),
}));

const expenses = expenseAccounts.map(acc => ({
  accountName: acc.name,
  amount: getAccountBalance(acc, lines),
}));

const totalRevenue = revenue.reduce((sum, r) => sum + r.amount, 0);
const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
const netIncome = totalRevenue - totalExpenses;
```

#### 3.3 Balance Sheet

**Calculation Logic:**
```typescript
// Balance Sheet
const getAccountBalance = (account, lines) => {
  const transactionDebit = lines.reduce((sum, l) => 
    sum + Number(l.debit), 0);
  const transactionCredit = lines.reduce((sum, l) => 
    sum + Number(l.credit), 0);
  
  const totalDebit = account.openingDebit + transactionDebit;
  const totalCredit = account.openingCredit + transactionCredit;
  
  // Assets: Debit balance (Debit - Credit)
  // Liabilities & Equity: Credit balance (Credit - Debit)
  if (account.category === 'asset') {
    return (totalDebit - totalCredit) / 100;
  } else {
    return (totalCredit - totalDebit) / 100;
  }
};

const assets = assetAccounts.map(acc => ({
  accountName: acc.name,
  amount: getAccountBalance(acc, lines),
}));

const liabilities = liabilityAccounts.map(acc => ({
  accountName: acc.name,
  amount: getAccountBalance(acc, lines),
}));

const equity = equityAccounts.map(acc => ({
  accountName: acc.name,
  amount: getAccountBalance(acc, lines),
}));

const totalAssets = assets.reduce((sum, a) => sum + a.amount, 0);
const totalLiabilities = liabilities.reduce((sum, l) => sum + l.amount, 0);
const totalEquity = equity.reduce((sum, e) => sum + e.amount, 0);
```

#### 3.4 Cash Flow Statement

**Calculation Logic:**
```typescript
// Cash Flow Statement
const cashAccounts = accounts.filter(acc => 
  acc.name.toLowerCase().includes('cash') || 
  acc.name.toLowerCase().includes('bank')
);

const cashFlows = cashAccounts.map(acc => {
  const lines = getJournalEntryLines(acc.id);
  
  const opening = (acc.openingDebit - acc.openingCredit) / 100;
  const inflow = lines.reduce((sum, l) => sum + Number(l.debit), 0) / 100;
  const outflow = lines.reduce((sum, l) => sum + Number(l.credit), 0) / 100;
  const closing = opening + inflow - outflow;
  
  return {
    accountName: acc.name,
    opening,
    inflow,
    outflow,
    closing,
  };
});
```

#### 3.5 Equity Statement

**Calculation Logic:**
```typescript
// Equity Statement
const equityAccounts = accounts.filter(acc => 
  acc.category === 'equity'
);

const equityStatement = equityAccounts.map(acc => {
  const lines = getJournalEntryLines(acc.id);
  
  const opening = (acc.openingCredit - acc.openingDebit) / 100;
  const changes = lines.reduce((sum, l) => 
    sum + (Number(l.credit) - Number(l.debit)), 0) / 100;
  const closing = opening + changes;
  
  return {
    accountName: acc.name,
    opening,
    changes,
    closing,
  };
});
```

**Print Layout:**
All reports include professional IFRS-compliant print CSS with:
- Company header with logo
- Report title and period
- Proper table formatting
- Page breaks
- Signature sections
- Footer with date/time

---

### 4. VAT Report (UAE FTA Compliant)

**Description:** Automated VAT calculation and reporting for UAE Federal Tax Authority compliance.

**Key Functions:**
- Output VAT calculation (sales)
- Input VAT calculation (purchases)
- Net VAT payable/refundable
- Period selection (monthly/quarterly)
- FTA-compliant format

**Code Example:**
```typescript
// VAT Report Calculation
const vatReport = {
  outputVAT: salesInvoices.reduce((sum, inv) => 
    sum + (inv.amount * 0.05), 0), // 5% VAT
  inputVAT: purchases.reduce((sum, pur) => 
    sum + (pur.amount * 0.05), 0),
};

vatReport.netVATPayable = vatReport.outputVAT - vatReport.inputVAT;
```

**Interface:**
- Period selector (monthly/quarterly)
- Output VAT section with transaction list
- Input VAT section with transaction list
- Net VAT calculation
- Export to PDF button
- Submit to FTA button (future)

---

### 5. Corporate Tax Report (UAE 9% CT)

**Description:** UAE Corporate Tax calculation with AED 375,000 threshold.

**Key Functions:**
- Taxable income calculation
- 9% tax rate application
- AED 375,000 threshold handling
- Payment schedule tracking
- Quarterly estimates

**Code Example:**
```typescript
// Corporate Tax Calculation
const taxableIncome = totalRevenue - totalExpenses;
const threshold = 375000; // AED

let corporateTax = 0;
if (taxableIncome > threshold) {
  corporateTax = (taxableIncome - threshold) * 0.09; // 9% on excess
}

const quarterlyEstimate = corporateTax / 4;
```

**Interface:**
- Financial year selector
- Taxable income breakdown
- Threshold indicator
- Tax calculation display
- Payment schedule table
- Export to PDF button

---

### 6. Financial Ratios Analysis

**Description:** Comprehensive financial ratio analysis with 15+ key metrics across liquidity, profitability, leverage, and efficiency categories.

**Ratios Calculated:**

**Liquidity Ratios:**
- Current Ratio = Current Assets / Current Liabilities
- Quick Ratio = (Current Assets - Inventory) / Current Liabilities

**Profitability Ratios:**
- Gross Profit Margin = (Revenue - COGS) / Revenue × 100
- Net Profit Margin = Net Income / Revenue × 100
- Return on Assets (ROA) = Net Income / Total Assets × 100
- Return on Equity (ROE) = Net Income / Total Equity × 100

**Leverage Ratios:**
- Debt-to-Equity Ratio = Total Liabilities / Total Equity
- Debt Ratio = Total Liabilities / Total Assets × 100
- Equity Ratio = Total Equity / Total Assets × 100

**Efficiency Ratios:**
- Asset Turnover Ratio = Revenue / Total Assets

**Code Example:**
```typescript
// Financial Ratios Calculation
const currentRatio = currentAssets / currentLiabilities;
const quickRatio = (currentAssets - inventory) / currentLiabilities;
const netProfitMargin = (netIncome / totalRevenue) * 100;
const returnOnAssets = (netIncome / totalAssets) * 100;
const returnOnEquity = (netIncome / totalEquity) * 100;
const debtToEquity = totalLiabilities / totalEquity;
```

**Interface:**
- Period selector
- Liquidity ratios card with benchmarks
- Profitability ratios card with benchmarks
- Leverage ratios card with benchmarks
- Efficiency ratios card
- Financial summary section
- Color-coded indicators (green/yellow/red)

---

### 7. Payroll Management

**Description:** Complete payroll processing system with employee management, salary calculations, and automatic journal entries.

**Key Functions:**
- Employee master data management
- Salary components (basic, housing, transport, other allowances)
- Deductions (loans, absences, late arrivals)
- Bulk payroll processing
- Automatic journal entry generation
- Payroll sheet printing
- Employee loan tracking

**Code Example:**
```typescript
// Process Payroll
const processPayroll = async (data: PayrollInput) => {
  const employees = await getActiveEmployees(companyId);
  
  let totalGross = 0;
  let totalDeductions = 0;
  let totalNet = 0;
  
  for (const employee of employees) {
    const grossSalary = employee.basicSalary + 
                       employee.housingAllowance + 
                       employee.transportAllowance + 
                       employee.otherAllowances;
    
    const loanDeduction = await getEmployeeLoanDeduction(employee.id);
    const netSalary = grossSalary - loanDeduction;
    
    totalGross += grossSalary;
    totalDeductions += loanDeduction;
    totalNet += netSalary;
    
    await createPayrollItem({
      payrollRunId,
      employeeId: employee.id,
      grossSalary,
      totalDeductions: loanDeduction,
      netSalary,
    });
  }
  
  // Create journal entry
  await createJournalEntry({
    description: `Payroll ${payrollNumber}`,
    lines: [
      { accountId: salaryExpenseId, debit: totalGross, credit: 0 },
      { accountId: salaryPayableId, debit: 0, credit: totalNet },
      { accountId: deductionsId, debit: 0, credit: totalDeductions },
    ],
  });
};
```

**Interface:**
- Employees tab with list and add/edit dialogs
- Payroll Runs tab with processing history
- Create Payroll Run button
- Payroll sheet view with all employees
- Print button for payroll reports
- Employee loans management

---

### 8. Procurement Management (Enterprise)

**Description:** Purchase order and vendor management system.

**Key Functions:**
- Purchase order creation
- Vendor management
- PO approval workflow
- Goods receipt
- Invoice matching (3-way match)
- Automatic journal entries

**Interface:**
- Purchase Orders list
- Create PO form
- Vendor selector
- Item lines with quantities and prices
- Approval status tracking
- Receive goods button

---

### 9. Bank Reconciliation (Enterprise)

**Description:** Automated bank statement reconciliation with transaction matching.

**Key Functions:**
- Bank statement import
- Transaction matching
- Reconciliation differences identification
- Adjustment entry creation
- Reconciliation report

**Interface:**
- Bank account selector
- Statement upload
- Unmatched transactions list
- Match/Unmatch buttons
- Reconciliation summary
- Create adjustment entry dialog

---

## Admin Portal

**URL:** `/admin`  
**Access:** Admin users only (role: 'admin')

### Features

#### 1. Dashboard
- System health monitoring
- Total companies count
- Active subscriptions count
- Total users count
- Monthly Recurring Revenue (MRR)
- Revenue breakdown by tier
- Recent activity feed

#### 2. Companies Management
- List all registered companies
- View company details
- Change subscription tier
- Update payment status
- Create user accounts for companies
- View company email contacts
- Deactivate/activate companies

**Code Example:**
```typescript
// Change Company Subscription Tier
const changeTier = async (companyId: number, newTier: string) => {
  await db.updateCompany(companyId, {
    tier: newTier as 'basic' | 'primary' | 'premium' | 'enterprise',
  });
  
  // Recalculate MRR
  const tierPricing = {
    basic: 99,
    primary: 199,
    premium: 399,
    enterprise: 799,
  };
  
  await db.updateCompany(companyId, {
    amountPaid: tierPricing[newTier] * 100, // Convert to fils
  });
};
```

#### 3. Users Management
- List all users
- View user details
- Reset user passwords
- Change user roles (admin/user)
- Activate/deactivate users
- Delete users
- Create user accounts

#### 4. Subscription Management
- View all subscriptions
- Update payment status (paid/partial/unpaid/overdue)
- Record payments
- Track payment history
- Generate invoices

#### 5. System Monitoring
- Server status
- Database status
- API health
- Error logs
- Performance metrics

**Interface Design:**
- Dark gradient background (slate-900 → purple-900)
- Glassmorphism effects with backdrop blur
- Gradient stat cards (blue, green, amber, purple)
- Modern tab navigation
- Action dropdowns for each row
- Professional data tables

---

## Client Portal

**URL:** `/dashboard`  
**Access:** Authenticated users with companyId

### Navigation Structure

The client portal uses tier-based navigation that dynamically shows/hides features based on the user's subscription tier.

**Code Example:**
```typescript
// Tier-based Feature Access
const FEATURES = [
  { id: 'dashboard', name: 'Dashboard', icon: Home, path: '/dashboard', tier: 'basic' },
  { id: 'chart-of-accounts', name: 'Chart of Accounts', icon: BookOpen, path: '/chart-of-accounts', tier: 'basic' },
  { id: 'journal-entries', name: 'Journal Entries', icon: FileText, path: '/journal-entries', tier: 'basic' },
  { id: 'reports', name: 'Financial Reports', icon: BarChart3, path: '/reports', tier: 'basic' },
  { id: 'vat-report', name: 'VAT Report', icon: Receipt, path: '/vat-report', tier: 'primary' },
  { id: 'corporate-tax', name: 'Corporate Tax', icon: Calculator, path: '/corporate-tax', tier: 'primary' },
  { id: 'financial-ratios', name: 'Financial Ratios', icon: TrendingUp, path: '/financial-ratios', tier: 'premium' },
  { id: 'payroll', name: 'Payroll', icon: Users, path: '/payroll', tier: 'premium' },
  { id: 'procurement', name: 'Procurement', icon: ShoppingCart, path: '/procurement', tier: 'enterprise' },
  { id: 'bank-reconciliation', name: 'Bank Reconciliation', icon: Building2, path: '/bank-reconciliation', tier: 'enterprise' },
];

const getAvailableFeatures = (userTier: string) => {
  const tierHierarchy = { basic: 1, primary: 2, premium: 3, enterprise: 4 };
  const userTierLevel = tierHierarchy[userTier];
  
  return FEATURES.filter(feature => 
    tierHierarchy[feature.tier] <= userTierLevel
  );
};
```

### Dashboard

**Key Metrics:**
- Total Revenue (current month)
- Total Expenses (current month)
- Net Profit/Loss
- Cash Balance
- Accounts Receivable
- Accounts Payable

**Quick Actions:**
- Create Journal Entry
- Upload Document
- View Reports
- Process Payroll

**Recent Activity:**
- Latest journal entries
- Recent invoices
- Pending approvals

---

## API Documentation

### Authentication

**Login:**
```typescript
POST /api/trpc/auth.login
Input: { email: string, password: string }
Output: { user: User, sessionToken: string }
```

**Logout:**
```typescript
POST /api/trpc/auth.logout
Output: { success: boolean }
```

**Get Current User:**
```typescript
GET /api/trpc/auth.me
Output: User | null
```

### Chart of Accounts

**List Accounts:**
```typescript
GET /api/trpc/chartOfAccounts.list
Output: Account[]
```

**Create Account:**
```typescript
POST /api/trpc/chartOfAccounts.create
Input: {
  code: string,
  name: string,
  category: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense',
  accountType: string,
  openingDebit: number,
  openingCredit: number,
}
Output: { success: boolean, accountId: number }
```

**Bulk Create:**
```typescript
POST /api/trpc/chartOfAccounts.bulkCreate
Input: { accounts: Account[] }
Output: { success: boolean, count: number }
```

### Journal Entries

**List Entries:**
```typescript
GET /api/trpc/journalEntry.list
Output: JournalEntry[]
```

**Create Entry:**
```typescript
POST /api/trpc/journalEntry.create
Input: {
  entryDate: string,
  entryNumber: string,
  description: string,
  lines: Array<{
    accountId: number,
    debit: number,
    credit: number,
  }>,
}
Output: { success: boolean, journalEntryId: number }
```

### Reports

**Trial Balance:**
```typescript
GET /api/trpc/reports.trialBalance
Input: { asOfDate: string }
Output: {
  accounts: Array<{
    accountCode: string,
    accountName: string,
    debit: number,
    credit: number,
  }>,
  totalDebit: number,
  totalCredit: number,
}
```

**Income Statement:**
```typescript
GET /api/trpc/reports.incomeStatement
Input: { startDate: string, endDate: string }
Output: {
  revenue: Array<{ accountName: string, amount: number }>,
  expenses: Array<{ accountName: string, amount: number }>,
  totalRevenue: number,
  totalExpenses: number,
  netIncome: number,
}
```

**Balance Sheet:**
```typescript
GET /api/trpc/reports.balanceSheet
Input: { asOfDate: string }
Output: {
  assets: Array<{ accountName: string, amount: number }>,
  liabilities: Array<{ accountName: string, amount: number }>,
  equity: Array<{ accountName: string, amount: number }>,
  totalAssets: number,
  totalLiabilities: number,
  totalEquity: number,
}
```

### Payroll

**List Employees:**
```typescript
GET /api/trpc/payroll.listEmployees
Output: Employee[]
```

**Create Employee:**
```typescript
POST /api/trpc/payroll.createEmployee
Input: {
  employeeCode: string,
  firstName: string,
  lastName: string,
  basicSalary: number,
  housingAllowance: number,
  transportAllowance: number,
  ...
}
Output: { success: boolean, employeeId: number }
```

**Process Payroll:**
```typescript
POST /api/trpc/payroll.createPayrollRun
Input: {
  payrollNumber: string,
  periodStart: string,
  periodEnd: string,
  paymentDate: string,
  employeeIds?: number[],
}
Output: { success: boolean, payrollRunId: number, journalEntryId: number }
```

---

## Database Schema

### Companies Table
```sql
CREATE TABLE companies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  tradeLicenseNo VARCHAR(100) NOT NULL UNIQUE,
  taxRegistrationNo VARCHAR(100),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100) DEFAULT 'UAE',
  tier ENUM('basic', 'primary', 'premium', 'enterprise') DEFAULT 'basic',
  paymentStatus ENUM('paid', 'partial', 'unpaid', 'overdue') DEFAULT 'unpaid',
  amountPaid INT DEFAULT 0,
  subscriptionStartDate DATE,
  subscriptionEndDate DATE,
  vatPeriod ENUM('monthly', 'quarterly') DEFAULT 'quarterly',
  fiscalYearStart DATE,
  fiscalYearEnd DATE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255),
  role ENUM('admin', 'user', 'client_admin') DEFAULT 'user',
  isActive BOOLEAN DEFAULT TRUE,
  openId VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id)
);
```

### Chart of Accounts Table
```sql
CREATE TABLE chartOfAccounts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category ENUM('asset', 'liability', 'equity', 'revenue', 'expense') NOT NULL,
  accountType VARCHAR(100),
  openingDebit BIGINT DEFAULT 0,
  openingCredit BIGINT DEFAULT 0,
  description TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id),
  UNIQUE KEY unique_code_per_company (companyId, code)
);
```

### Journal Entries Table
```sql
CREATE TABLE journalEntries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  entryDate DATE NOT NULL,
  entryNumber VARCHAR(50) NOT NULL,
  description TEXT,
  reference VARCHAR(255),
  status ENUM('draft', 'posted', 'void') DEFAULT 'draft',
  createdBy INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id),
  FOREIGN KEY (createdBy) REFERENCES users(id),
  UNIQUE KEY unique_entry_number (companyId, entryNumber)
);
```

### Journal Entry Lines Table
```sql
CREATE TABLE journalEntryLines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  journalEntryId INT NOT NULL,
  accountId INT NOT NULL,
  debit BIGINT DEFAULT 0,
  credit BIGINT DEFAULT 0,
  lineNumber INT NOT NULL,
  description TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (journalEntryId) REFERENCES journalEntries(id) ON DELETE CASCADE,
  FOREIGN KEY (accountId) REFERENCES chartOfAccounts(id)
);
```

### Employees Table
```sql
CREATE TABLE employees (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  employeeCode VARCHAR(50) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  department VARCHAR(100),
  position VARCHAR(100),
  hireDate DATE NOT NULL,
  basicSalary BIGINT NOT NULL,
  housingAllowance BIGINT DEFAULT 0,
  transportAllowance BIGINT DEFAULT 0,
  otherAllowances BIGINT DEFAULT 0,
  bankName VARCHAR(100),
  bankAccountNumber VARCHAR(100),
  iban VARCHAR(100),
  status ENUM('active', 'inactive', 'terminated') DEFAULT 'active',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id),
  UNIQUE KEY unique_employee_code (companyId, employeeCode)
);
```

### Payroll Runs Table
```sql
CREATE TABLE payrollRuns (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  payrollNumber VARCHAR(50) NOT NULL,
  periodStart DATE NOT NULL,
  periodEnd DATE NOT NULL,
  paymentDate DATE NOT NULL,
  totalGrossSalary BIGINT NOT NULL,
  totalDeductions BIGINT DEFAULT 0,
  totalNetSalary BIGINT NOT NULL,
  status ENUM('draft', 'processed', 'paid') DEFAULT 'draft',
  journalEntryId INT,
  processedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id),
  FOREIGN KEY (journalEntryId) REFERENCES journalEntries(id),
  UNIQUE KEY unique_payroll_number (companyId, payrollNumber)
);
```

---

## User Guides

### For Administrators

#### How to Create a User Account for a Company

1. Login to Admin Portal at `/login` with admin credentials
2. Navigate to "Companies" tab
3. Find the company in the list
4. Click the three dots (⋮) menu next to the company
5. Select "Create User Account"
6. Fill in the user details:
   - Full Name
   - Email address
   - Password (minimum 6 characters)
7. Click "Create User"
8. The user can now login with their email and password

#### How to Change a Company's Subscription Tier

1. Navigate to "Companies" tab in Admin Portal
2. Find the company in the list
3. Click the three dots (⋮) menu
4. Select "Change Subscription Tier"
5. Choose the new tier (Basic/Primary/Premium/Enterprise)
6. Click "Update Tier"
7. The company's available features will update immediately

#### How to Reset a User's Password

1. Navigate to "Users" tab in Admin Portal
2. Find the user in the list
3. Click the three dots (⋮) menu
4. Select "Reset Password"
5. Enter the new password
6. Click "Reset Password"
7. Inform the user of their new password

### For Clients

#### How to Import Chart of Accounts from Excel

1. Login to Client Portal
2. Navigate to "Chart of Accounts"
3. Click the "Import" button
4. Select your Excel file (must have columns: Account Code, Account Name, Account Type, Debit, Credit)
5. The system will validate and import the accounts
6. Review the imported accounts in the table

#### How to Create a Journal Entry

1. Navigate to "Journal Entries"
2. Click "Create Entry"
3. Fill in entry details:
   - Entry Date
   - Entry Number (auto-generated or custom)
   - Description
4. Add lines:
   - Select Account
   - Enter Debit or Credit amount
   - Add description (optional)
5. Ensure total debits = total credits
6. Click "Save Entry"

#### How to Process Payroll

1. Navigate to "Payroll" (Premium/Enterprise tier)
2. Go to "Payroll Runs" tab
3. Click "Create Payroll Run"
4. Fill in details:
   - Payroll Number
   - Period Start/End dates
   - Payment Date
5. Select employees (or leave blank to process all)
6. Click "Process Payroll"
7. Review the payroll sheet
8. Click "Print" to generate payroll report
9. A journal entry is automatically created

#### How to Generate Financial Reports

1. Navigate to "Financial Reports"
2. Select report type from dropdown:
   - Trial Balance
   - Income Statement
   - Balance Sheet
   - Cash Flow Statement
   - Equity Statement
3. Select date range or as-of date
4. Click "Generate Report"
5. Review the report
6. Click "Print" for professional IFRS-compliant printout

---

## Technical Stack Details

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "typescript": "^5.0.0",
  "vite": "^4.3.9",
  "@tanstack/react-query": "^4.29.19",
  "@trpc/client": "^10.34.0",
  "@trpc/react-query": "^10.34.0",
  "tailwindcss": "^3.3.2",
  "wouter": "^2.11.0",
  "xlsx": "^0.18.5",
  "papaparse": "^5.4.1",
  "lucide-react": "^0.263.1"
}
```

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "@trpc/server": "^10.34.0",
  "drizzle-orm": "^0.27.0",
  "mysql2": "^3.3.3",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.0",
  "zod": "^3.21.4",
  "dotenv": "^16.0.3"
}
```

### Environment Variables
```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# Authentication
JWT_SECRET=your-secret-key
COOKIE_NAME=session

# OAuth (Manus Platform)
OAUTH_SERVER_URL=https://api.manus.im
OWNER_OPEN_ID=your-owner-id

# Storage
S3_BUCKET=your-bucket-name
S3_REGION=us-east-1

# Application
VITE_APP_TITLE=AFAQ Al Ain AI Accounting System
VITE_APP_LOGO=/logo.png
```

---

## Deployment

### Production URL
https://afaqacctg-lrdkdxpr.manus.space

### Deployment Process
1. Create checkpoint: `webdev_save_checkpoint`
2. Click "Publish" button in Management UI
3. System automatically:
   - Builds production bundle
   - Runs database migrations
   - Deploys to Manus Cloud
   - Generates SSL certificate
   - Updates DNS records

### Custom Domain Setup
1. Go to Management UI → Settings → Domains
2. Click "Add Custom Domain"
3. Enter your domain (e.g., erp.afaqalain.ae)
4. Add DNS records as shown:
   - CNAME: erp.afaqalain.ae → afaqacctg-lrdkdxpr.manus.space
5. Wait for DNS propagation (up to 48 hours)
6. SSL certificate auto-generated

---

## Support and Maintenance

### Admin Login Credentials
- Email: admin@afaq.ae
- Password: admin123
- **Important:** Change password after first login

### Database Access
Available through Management UI → Database panel
- Full CRUD interface
- Connection string in Settings
- Enable SSL for production

### Backup and Recovery
- Automatic daily backups
- Point-in-time recovery available
- Rollback via checkpoint system
- Export all data via Management UI

### Monitoring
- Real-time server status in Admin Portal
- Error logs in Management UI
- Performance metrics dashboard
- User activity tracking

---

## Future Enhancements

### Planned Features
1. Mobile app (iOS/Android)
2. Multi-currency support
3. Advanced budgeting module
4. Project cost accounting
5. Fixed assets register
6. Automated bank feeds
7. E-invoicing integration (UAE FTA)
8. API webhooks
9. Custom report builder
10. AI-powered insights

### Integration Roadmap
1. UAE FTA e-invoicing system
2. UAE banks (ADCB, ENBD, FAB)
3. Payment gateways (Stripe, PayTabs)
4. Shipping providers (Aramex, DHL)
5. CRM systems (Salesforce, HubSpot)

---

## Conclusion

Zeinah ERP by AFAQ Al Ain is a comprehensive, IFRS-compliant accounting system designed specifically for UAE businesses. With tier-based subscription access, AI-powered document processing, and complete tax compliance features, it provides everything a modern business needs for financial management.

The system is built on modern web technologies, ensuring scalability, security, and performance. Professional IFRS print layouts, comprehensive API documentation, and intuitive user interfaces make it suitable for businesses of all sizes.

For support or inquiries, contact AFAQ Al Ain Tax Consultant & Bookkeeping.

---

**Document Version:** 1.0  
**Last Updated:** October 27, 2025  
**System Version:** 807cd7f8

