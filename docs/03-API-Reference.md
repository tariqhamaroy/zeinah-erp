# Part 3: API Reference Documentation

## TRPC API Complete Reference

### Table of Contents
1. [Authentication API](#authentication-api)
2. [Company API](#company-api)
3. [Chart of Accounts API](#chart-of-accounts-api)
4. [Journal Entry API](#journal-entry-api)
5. [Reports API](#reports-api)
6. [Transaction APIs](#transaction-apis)
7. [VAT API](#vat-api)
8. [Document API](#document-api)

---

## Authentication API

### Router: `auth`

#### 1. `auth.login`
**Type:** Mutation (Public)  
**Purpose:** Authenticate user and create session

**Input:**
```typescript
{
  email: string;      // User email
  password: string;   // User password (plain text)
}
```

**Output:**
```typescript
{
  user: {
    id: number;
    email: string;
    name: string | null;
    companyId: number | null;
    role: 'admin' | 'user';
    isActive: boolean;
  }
}
```

**Side Effects:**
- Sets HTTP-only session cookie (`afaq_session`)
- Updates `lastSignedIn` timestamp
- Creates JWT session token (1 year expiration)

**Errors:**
- `UNAUTHORIZED`: Invalid credentials
- `FORBIDDEN`: Account is inactive

**Example Usage:**
```typescript
const result = await trpc.auth.login.mutate({
  email: 'user@example.com',
  password: 'password123'
});
console.log(result.user);
```

---

#### 2. `auth.register`
**Type:** Mutation (Public)  
**Purpose:** Register new user account

**Input:**
```typescript
{
  email: string;
  password: string;  // Min 6 characters
  name?: string;
  companyId?: number;
}
```

**Output:**
```typescript
{
  user: {
    id: number;
    email: string;
    name: string | null;
    companyId: number | null;
    role: 'user';
  }
}
```

**Validation:**
- Email must be valid format
- Email must be unique
- Password minimum 6 characters

**Example Usage:**
```typescript
const result = await trpc.auth.register.mutate({
  email: 'newuser@example.com',
  password: 'securepass',
  name: 'John Doe'
});
```

---

#### 3. `auth.me`
**Type:** Query (Protected)  
**Purpose:** Get current authenticated user

**Input:** None

**Output:**
```typescript
{
  id: number;
  email: string;
  name: string | null;
  companyId: number | null;
  role: 'admin' | 'user';
  isActive: boolean;
} | null
```

**Returns:** `null` if not authenticated

**Example Usage:**
```typescript
const user = await trpc.auth.me.query();
if (user) {
  console.log(`Logged in as: ${user.email}`);
}
```

---

#### 4. `auth.logout`
**Type:** Mutation (Protected)  
**Purpose:** End user session

**Input:** None

**Output:**
```typescript
{
  success: boolean;
}
```

**Side Effects:**
- Clears session cookie
- Invalidates JWT token

**Example Usage:**
```typescript
await trpc.auth.logout.mutate();
```

---

## Company API

### Router: `company`

#### 1. `company.register`
**Type:** Mutation (Public)  
**Purpose:** Register new company

**Input:**
```typescript
{
  name: string;
  tradeLicenseNo: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  industry?: string;
  fiscalYearStart?: string;  // YYYY-MM-DD
  vatRegistered?: boolean;
  vatNumber?: string;
  adminEmail: string;
  adminPassword: string;
  adminName?: string;
}
```

**Output:**
```typescript
{
  company: {
    id: number;
    name: string;
    tradeLicenseNo: string;
    // ... other company fields
  };
  user: {
    id: number;
    email: string;
    role: 'user';
    companyId: number;
  }
}
```

**Side Effects:**
- Creates company record
- Creates admin user for company
- Sets user's companyId
- Automatically logs in the user

**Example Usage:**
```typescript
const result = await trpc.company.register.mutate({
  name: 'AFAQ Al Ain Trading LLC',
  tradeLicenseNo: 'TL-123456',
  email: 'info@afaq.ae',
  vatRegistered: true,
  vatNumber: '123456789012345',
  adminEmail: 'admin@afaq.ae',
  adminPassword: 'secure123',
  adminName: 'Ahmed Ali'
});
```

---

#### 2. `company.get`
**Type:** Query (Protected)  
**Purpose:** Get current user's company details

**Input:** None

**Output:**
```typescript
{
  id: number;
  name: string;
  tradeLicenseNo: string;
  taxRegistrationNo: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  country: string;
  industry: string | null;
  fiscalYearStart: string | null;
  baseCurrency: string;
  vatRegistered: boolean;
  vatNumber: string | null;
  vatRate: number;
  corporateTaxRate: number;
  logo: string | null;
  website: string | null;
  subscriptionTier: 'basic' | 'primary' | 'premium' | 'enterprise';
  subscriptionStatus: 'active' | 'inactive' | 'trial';
  trialEndsAt: string | null;
}
```

**Example Usage:**
```typescript
const company = await trpc.company.get.query();
console.log(`Company: ${company.name}`);
console.log(`VAT Rate: ${company.vatRate}%`);
```

---

#### 3. `company.update`
**Type:** Mutation (Protected)  
**Purpose:** Update company information

**Input:**
```typescript
{
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  industry?: string;
  fiscalYearStart?: string;
  vatRegistered?: boolean;
  vatNumber?: string;
  vatRate?: number;
  corporateTaxRate?: number;
  logo?: string;
  website?: string;
}
```

**Output:**
```typescript
{
  id: number;
  name: string;
  // ... updated company fields
}
```

**Example Usage:**
```typescript
const updated = await trpc.company.update.mutate({
  phone: '+971501234567',
  website: 'https://afaq.ae'
});
```

---

## Chart of Accounts API

### Router: `chartOfAccounts`

#### 1. `chartOfAccounts.list`
**Type:** Query (Protected)  
**Purpose:** Get all accounts for current company

**Input:** None

**Output:**
```typescript
Array<{
  id: number;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  subtype: string | null;
  parentId: number | null;
  level: number;
  isActive: boolean;
  openingDebit: number;   // In cents
  openingCredit: number;  // In cents
}>
```

**Example Usage:**
```typescript
const accounts = await trpc.chartOfAccounts.list.query();
accounts.forEach(acc => {
  console.log(`${acc.code} - ${acc.name} (${acc.type})`);
});
```

---

#### 2. `chartOfAccounts.create`
**Type:** Mutation (Protected)  
**Purpose:** Create new account

**Input:**
```typescript
{
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  subtype?: string;
  parentId?: number;
  openingDebit?: number;   // In cents
  openingCredit?: number;  // In cents
}
```

**Output:**
```typescript
{
  id: number;
  code: string;
  name: string;
  // ... other account fields
}
```

**Validation:**
- Code must be unique within company
- Either openingDebit OR openingCredit (not both)

**Example Usage:**
```typescript
const account = await trpc.chartOfAccounts.create.mutate({
  code: '1010',
  name: 'Cash in Hand',
  type: 'asset',
  subtype: 'Current Asset',
  openingDebit: 50000  // 500.00 AED
});
```

---

#### 3. `chartOfAccounts.bulkCreate`
**Type:** Mutation (Protected)  
**Purpose:** Create multiple accounts at once

**Input:**
```typescript
{
  accounts: Array<{
    code: string;
    name: string;
    type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
    subtype?: string;
    openingDebit?: number;
    openingCredit?: number;
  }>
}
```

**Output:**
```typescript
{
  created: number;  // Count of created accounts
  accounts: Array<Account>;
}
```

**Example Usage:**
```typescript
const result = await trpc.chartOfAccounts.bulkCreate.mutate({
  accounts: [
    { code: '1010', name: 'Cash', type: 'asset', openingDebit: 100000 },
    { code: '2010', name: 'Accounts Payable', type: 'liability', openingCredit: 50000 },
    { code: '3010', name: 'Capital', type: 'equity', openingCredit: 50000 }
  ]
});
console.log(`Created ${result.created} accounts`);
```

---

#### 4. `chartOfAccounts.update`
**Type:** Mutation (Protected)  
**Purpose:** Update account details

**Input:**
```typescript
{
  id: number;
  name?: string;
  subtype?: string;
  isActive?: boolean;
}
```

**Output:**
```typescript
{
  id: number;
  // ... updated account fields
}
```

**Note:** Cannot update code, type, or opening balances after creation

---

#### 5. `chartOfAccounts.delete`
**Type:** Mutation (Protected)  
**Purpose:** Delete account

**Input:**
```typescript
{
  id: number;
}
```

**Output:**
```typescript
{
  success: boolean;
}
```

**Validation:**
- Cannot delete if account has transactions
- Cannot delete if account has child accounts

---

## Journal Entry API

### Router: `journalEntry`

#### 1. `journalEntry.list`
**Type:** Query (Protected)  
**Purpose:** Get journal entries with filters

**Input:**
```typescript
{
  startDate?: string;  // YYYY-MM-DD
  endDate?: string;
  status?: 'draft' | 'posted' | 'void';
  type?: 'manual' | 'sales' | 'purchase' | 'payment' | 'receipt' | 'adjustment';
}
```

**Output:**
```typescript
Array<{
  id: number;
  entryNumber: string;
  entryDate: string;
  description: string | null;
  type: string;
  status: string;
  lines: Array<{
    id: number;
    accountId: number;
    accountCode: string;
    accountName: string;
    description: string | null;
    debit: number;   // In cents
    credit: number;  // In cents
  }>;
  totalDebit: number;
  totalCredit: number;
}>
```

**Example Usage:**
```typescript
const entries = await trpc.journalEntry.list.query({
  startDate: '2025-01-01',
  endDate: '2025-01-31',
  status: 'posted'
});
```

---

#### 2. `journalEntry.create`
**Type:** Mutation (Protected)  
**Purpose:** Create new journal entry

**Input:**
```typescript
{
  entryDate: string;  // YYYY-MM-DD
  description?: string;
  reference?: string;
  type?: 'manual' | 'sales' | 'purchase' | 'payment' | 'receipt' | 'adjustment';
  lines: Array<{
    accountId: number;
    description?: string;
    debit?: number;   // In cents
    credit?: number;  // In cents
  }>;
}
```

**Output:**
```typescript
{
  id: number;
  entryNumber: string;
  // ... journal entry fields
}
```

**Validation:**
- Must have at least 2 lines
- Total debits must equal total credits
- Each line must have either debit OR credit (not both)

**Example Usage:**
```typescript
const entry = await trpc.journalEntry.create.mutate({
  entryDate: '2025-10-27',
  description: 'Office rent payment',
  lines: [
    { accountId: 15, debit: 500000, description: 'Rent expense' },
    { accountId: 1, credit: 500000, description: 'Cash payment' }
  ]
});
```

---

#### 3. `journalEntry.post`
**Type:** Mutation (Protected)  
**Purpose:** Post (finalize) a draft journal entry

**Input:**
```typescript
{
  id: number;
}
```

**Output:**
```typescript
{
  id: number;
  status: 'posted';
  postedAt: string;
  postedBy: number;
}
```

**Side Effects:**
- Changes status from 'draft' to 'posted'
- Sets postedAt timestamp
- Sets postedBy to current user
- Entry becomes immutable

---

#### 4. `journalEntry.void`
**Type:** Mutation (Protected)  
**Purpose:** Void a posted journal entry

**Input:**
```typescript
{
  id: number;
}
```

**Output:**
```typescript
{
  id: number;
  status: 'void';
  voidedAt: string;
  voidedBy: number;
}
```

**Note:** Voiding does not delete the entry, just marks it as void

---

## Reports API

### Router: `reports`

#### 1. `reports.trialBalance`
**Type:** Query (Protected)  
**Purpose:** Generate trial balance report

**Input:**
```typescript
{
  asOfDate: string;  // YYYY-MM-DD
}
```

**Output:**
```typescript
{
  asOfDate: string;
  accounts: Array<{
    code: string;
    name: string;
    type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
    debit: number;   // In cents
    credit: number;  // In cents
  }>;
  totals: {
    totalDebit: number;
    totalCredit: number;
    difference: number;
    isBalanced: boolean;
  };
}
```

**Calculation:**
- Opening balances + Posted transactions up to asOfDate
- Groups by account
- Calculates running balances

**Example Usage:**
```typescript
const trialBalance = await trpc.reports.trialBalance.query({
  asOfDate: '2025-10-27'
});

console.log(`Total Debits: ${trialBalance.totals.totalDebit / 100} AED`);
console.log(`Total Credits: ${trialBalance.totals.totalCredit / 100} AED`);
console.log(`Balanced: ${trialBalance.totals.isBalanced}`);
```

---

#### 2. `reports.incomeStatement`
**Type:** Query (Protected)  
**Purpose:** Generate income statement (P&L)

**Input:**
```typescript
{
  startDate: string;  // YYYY-MM-DD
  endDate: string;
}
```

**Output:**
```typescript
{
  period: {
    startDate: string;
    endDate: string;
  };
  revenue: Array<{
    code: string;
    name: string;
    amount: number;  // In cents
  }>;
  expenses: Array<{
    code: string;
    name: string;
    amount: number;  // In cents
  }>;
  totals: {
    totalRevenue: number;
    totalExpenses: number;
    netIncome: number;
  };
}
```

**Calculation:**
- Revenue accounts (credit balance)
- Expense accounts (debit balance)
- Net Income = Revenue - Expenses

**Example Usage:**
```typescript
const incomeStatement = await trpc.reports.incomeStatement.query({
  startDate: '2025-01-01',
  endDate: '2025-12-31'
});

console.log(`Net Income: ${incomeStatement.totals.netIncome / 100} AED`);
```

---

#### 3. `reports.balanceSheet`
**Type:** Query (Protected)  
**Purpose:** Generate balance sheet

**Input:**
```typescript
{
  asOfDate: string;  // YYYY-MM-DD
}
```

**Output:**
```typescript
{
  asOfDate: string;
  assets: Array<{
    code: string;
    name: string;
    amount: number;  // In cents
  }>;
  liabilities: Array<{
    code: string;
    name: string;
    amount: number;  // In cents
  }>;
  equity: Array<{
    code: string;
    name: string;
    amount: number;  // In cents
  }>;
  totals: {
    totalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    isBalanced: boolean;
  };
}
```

**Accounting Equation:**
- Assets = Liabilities + Equity
- isBalanced checks this equation

---

#### 4. `reports.cashFlow`
**Type:** Query (Protected)  
**Purpose:** Generate cash flow statement

**Input:**
```typescript
{
  startDate: string;
  endDate: string;
}
```

**Output:**
```typescript
{
  period: {
    startDate: string;
    endDate: string;
  };
  operating: Array<{
    description: string;
    amount: number;
  }>;
  investing: Array<{
    description: string;
    amount: number;
  }>;
  financing: Array<{
    description: string;
    amount: number;
  }>;
  totals: {
    operatingCashFlow: number;
    investingCashFlow: number;
    financingCashFlow: number;
    netCashFlow: number;
  };
}
```

---

#### 5. `reports.equityStatement`
**Type:** Query (Protected)  
**Purpose:** Generate statement of changes in equity

**Input:**
```typescript
{
  startDate: string;
  endDate: string;
}
```

**Output:**
```typescript
{
  period: {
    startDate: string;
    endDate: string;
  };
  openingBalance: number;
  additions: Array<{
    description: string;
    amount: number;
  }>;
  deductions: Array<{
    description: string;
    amount: number;
  }>;
  closingBalance: number;
}
```

---

## Transaction APIs

### Sales Invoice Router: `salesInvoice`

#### 1. `salesInvoice.list`
**Type:** Query (Protected)

**Input:**
```typescript
{
  status?: 'draft' | 'sent' | 'paid' | 'cancelled';
  startDate?: string;
  endDate?: string;
}
```

**Output:**
```typescript
Array<{
  id: number;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  subtotal: number;
  vatAmount: number;
  total: number;
  status: string;
}>
```

---

#### 2. `salesInvoice.create`
**Type:** Mutation (Protected)

**Input:**
```typescript
{
  invoiceDate: string;
  dueDate?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;  // In cents
    vatRate: number;
  }>;
  notes?: string;
}
```

**Output:**
```typescript
{
  id: number;
  invoiceNumber: string;
  total: number;
  // ... invoice fields
}
```

**Auto-calculations:**
- Generates invoice number
- Calculates subtotal, VAT, total
- Creates journal entry (if posted)

---

### Cash Receipt Router: `cashReceipt`

#### 1. `cashReceipt.create`
**Type:** Mutation (Protected)

**Input:**
```typescript
{
  receiptDate: string;
  customerName: string;
  amount: number;  // In cents
  paymentMethod: 'cash' | 'bank' | 'card' | 'cheque';
  reference?: string;
  bankAccountId?: number;
  notes?: string;
}
```

**Output:**
```typescript
{
  id: number;
  receiptNumber: string;
  amount: number;
}
```

---

### Cash Payment Router: `cashPayment`

#### 1. `cashPayment.create`
**Type:** Mutation (Protected)

**Input:**
```typescript
{
  paymentDate: string;
  payeeName: string;
  amount: number;  // In cents
  paymentMethod: 'cash' | 'bank' | 'card' | 'cheque';
  reference?: string;
  bankAccountId?: number;
  description?: string;
}
```

**Output:**
```typescript
{
  id: number;
  paymentNumber: string;
  amount: number;
}
```

---

## VAT API

### Router: `vat`

#### 1. `vat.createReturn`
**Type:** Mutation (Protected)  
**Purpose:** Create VAT return for a period

**Input:**
```typescript
{
  periodStart: string;  // YYYY-MM-DD
  periodEnd: string;
}
```

**Output:**
```typescript
{
  id: number;
  returnNumber: string;
  periodStart: string;
  periodEnd: string;
  standardRatedSales: number;
  standardRatedVAT: number;
  zeroRatedSales: number;
  exemptSales: number;
  standardRatedPurchases: number;
  standardRatedInputVAT: number;
  totalOutputVAT: number;
  totalInputVAT: number;
  netVATDue: number;
  status: 'draft';
}
```

**Auto-calculations:**
- Aggregates VAT transactions for period
- Calculates output VAT (sales)
- Calculates input VAT (purchases)
- Computes net VAT due/refundable

---

#### 2. `vat.submitReturn`
**Type:** Mutation (Protected)  
**Purpose:** Submit VAT return

**Input:**
```typescript
{
  id: number;
}
```

**Output:**
```typescript
{
  id: number;
  status: 'submitted';
  submittedAt: string;
}
```

---

## Document API

### Router: `documents`

#### 1. `documents.upload`
**Type:** Mutation (Protected)  
**Purpose:** Upload document to S3

**Input:**
```typescript
{
  fileName: string;
  fileType: string;
  fileSize: number;
  category: 'invoice' | 'receipt' | 'contract' | 'other';
  description?: string;
  relatedId?: number;
  relatedType?: string;
}
```

**Output:**
```typescript
{
  id: number;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
}
```

---

#### 2. `documents.list`
**Type:** Query (Protected)

**Input:**
```typescript
{
  category?: string;
  relatedType?: string;
  relatedId?: number;
}
```

**Output:**
```typescript
Array<{
  id: number;
  fileName: string;
  fileUrl: string;
  category: string;
  uploadedAt: string;
}>
```

---

**Continue to Part 4 for Frontend Documentation**

