# Part 2: Database Schema Documentation

## Complete Database Schema Reference

### Table of Contents
1. [Core Tables](#core-tables)
2. [Accounting Tables](#accounting-tables)
3. [Transaction Tables](#transaction-tables)
4. [Tax Tables](#tax-tables)
5. [Inventory Tables](#inventory-tables)
6. [Payroll Tables](#payroll-tables)
7. [Banking Tables](#banking-tables)
8. [Data Types and Conventions](#data-types-and-conventions)

---

## Core Tables

### 1. users
**Purpose:** Store user account information

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| openId | varchar(255) | YES | NULL | OAuth identifier |
| name | varchar(255) | YES | NULL | User full name |
| email | varchar(255) | NO | - | User email (unique) |
| password | varchar(255) | YES | NULL | Hashed password (bcrypt) |
| companyId | int | YES | NULL | Foreign key to companies |
| role | enum('admin','user') | NO | 'user' | User role |
| loginMethod | varchar(50) | YES | NULL | Authentication method |
| isActive | tinyint | NO | 1 | Account status (1=active, 0=inactive) |
| lastSignedIn | datetime | YES | NULL | Last login timestamp |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (email)

**Relationships:**
- companyId → companies.id (Many-to-One)

---

### 2. companies
**Purpose:** Store company/organization information

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| name | varchar(255) | NO | - | Company legal name |
| tradeLicenseNo | varchar(100) | NO | - | UAE trade license number |
| taxRegistrationNo | varchar(100) | YES | NULL | TRN (Tax Registration Number) |
| phone | varchar(50) | YES | NULL | Contact phone |
| email | varchar(255) | YES | NULL | Contact email |
| address | text | YES | NULL | Physical address |
| city | varchar(100) | YES | NULL | City |
| country | varchar(100) | YES | 'UAE' | Country |
| industry | varchar(100) | YES | NULL | Business industry |
| fiscalYearStart | date | YES | NULL | Fiscal year start date |
| baseCurrency | varchar(3) | NO | 'AED' | Base currency code |
| vatRegistered | tinyint | NO | 0 | VAT registration status |
| vatNumber | varchar(50) | YES | NULL | VAT registration number |
| vatRate | decimal(5,2) | YES | 5.00 | Default VAT rate (%) |
| corporateTaxRate | decimal(5,2) | YES | 9.00 | Corporate tax rate (%) |
| logo | varchar(500) | YES | NULL | Company logo URL |
| website | varchar(255) | YES | NULL | Company website |
| subscriptionTier | enum('basic','primary','premium','enterprise') | NO | 'basic' | Subscription level |
| subscriptionStatus | enum('active','inactive','trial') | NO | 'trial' | Subscription status |
| trialEndsAt | datetime | YES | NULL | Trial expiration |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)

---

## Accounting Tables

### 3. chartOfAccounts
**Purpose:** Chart of accounts (account master)

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| code | varchar(50) | NO | - | Account code |
| name | varchar(255) | NO | - | Account name |
| type | enum('asset','liability','equity','revenue','expense') | NO | - | Account type |
| subtype | varchar(100) | YES | NULL | Account subtype |
| parentId | int | YES | NULL | Parent account (for hierarchy) |
| level | int | NO | 1 | Account level in hierarchy |
| isActive | tinyint | NO | 1 | Active status |
| openingDebit | bigint | NO | 0 | Opening balance debit (in cents) |
| openingCredit | bigint | NO | 0 | Opening balance credit (in cents) |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (companyId, code)
- INDEX (companyId)
- INDEX (parentId)

**Relationships:**
- companyId → companies.id
- parentId → chartOfAccounts.id (self-reference)

**Important Notes:**
- All monetary values stored in cents (multiply by 100)
- Opening balances represent initial account balances
- Account hierarchy supports unlimited levels

---

### 4. journalEntries
**Purpose:** Journal entry headers (transaction headers)

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| entryNumber | varchar(50) | NO | - | Journal entry number |
| entryDate | date | NO | - | Transaction date |
| description | text | YES | NULL | Entry description |
| reference | varchar(100) | YES | NULL | External reference |
| type | enum('manual','sales','purchase','payment','receipt','adjustment') | NO | 'manual' | Entry type |
| status | enum('draft','posted','void') | NO | 'draft' | Entry status |
| postedBy | int | YES | NULL | User who posted |
| postedAt | datetime | YES | NULL | Posting timestamp |
| voidedBy | int | YES | NULL | User who voided |
| voidedAt | datetime | YES | NULL | Void timestamp |
| costCenterId | int | YES | NULL | Cost center allocation |
| createdBy | int | YES | NULL | Creator user ID |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (companyId, entryNumber)
- INDEX (companyId)
- INDEX (entryDate)

**Relationships:**
- companyId → companies.id
- costCenterId → costCenters.id
- postedBy → users.id
- voidedBy → users.id
- createdBy → users.id

---

### 5. journalEntryLines
**Purpose:** Journal entry line items (transaction details)

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| journalEntryId | int | NO | - | Foreign key to journalEntries |
| accountId | int | NO | - | Foreign key to chartOfAccounts |
| description | text | YES | NULL | Line description |
| debit | bigint | NO | 0 | Debit amount (in cents) |
| credit | bigint | NO | 0 | Credit amount (in cents) |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (journalEntryId)
- INDEX (accountId)

**Relationships:**
- journalEntryId → journalEntries.id
- accountId → chartOfAccounts.id

**Important Notes:**
- Each line must have either debit OR credit (not both)
- Sum of debits must equal sum of credits for each journal entry
- All amounts stored in cents

---

### 6. costCenters
**Purpose:** Cost center/department tracking

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| code | varchar(50) | NO | - | Cost center code |
| name | varchar(255) | NO | - | Cost center name |
| description | text | YES | NULL | Description |
| isActive | tinyint | NO | 1 | Active status |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (companyId)

---

## Transaction Tables

### 7. salesInvoices
**Purpose:** Customer sales invoices

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| invoiceNumber | varchar(50) | NO | - | Invoice number |
| invoiceDate | date | NO | - | Invoice date |
| dueDate | date | YES | NULL | Payment due date |
| customerName | varchar(255) | NO | - | Customer name |
| customerEmail | varchar(255) | YES | NULL | Customer email |
| customerPhone | varchar(50) | YES | NULL | Customer phone |
| subtotal | bigint | NO | 0 | Subtotal (in cents) |
| vatAmount | bigint | NO | 0 | VAT amount (in cents) |
| total | bigint | NO | 0 | Total amount (in cents) |
| status | enum('draft','sent','paid','cancelled') | NO | 'draft' | Invoice status |
| notes | text | YES | NULL | Invoice notes |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (companyId, invoiceNumber)
- INDEX (companyId)

---

### 8. salesInvoiceItems
**Purpose:** Sales invoice line items

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| salesInvoiceId | int | NO | - | Foreign key to salesInvoices |
| description | text | NO | - | Item description |
| quantity | decimal(10,2) | NO | - | Quantity |
| unitPrice | bigint | NO | - | Unit price (in cents) |
| vatRate | decimal(5,2) | NO | 5.00 | VAT rate (%) |
| amount | bigint | NO | - | Line total (in cents) |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (salesInvoiceId)

**Relationships:**
- salesInvoiceId → salesInvoices.id

---

### 9. cashReceipts
**Purpose:** Cash/payment receipts from customers

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| receiptNumber | varchar(50) | NO | - | Receipt number |
| receiptDate | date | NO | - | Receipt date |
| customerName | varchar(255) | NO | - | Customer name |
| amount | bigint | NO | - | Receipt amount (in cents) |
| paymentMethod | enum('cash','bank','card','cheque') | NO | 'cash' | Payment method |
| reference | varchar(100) | YES | NULL | Payment reference |
| bankAccountId | int | YES | NULL | Bank account |
| notes | text | YES | NULL | Receipt notes |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (companyId, receiptNumber)
- INDEX (companyId)

---

### 10. cashPayments
**Purpose:** Cash/payment disbursements

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| paymentNumber | varchar(50) | NO | - | Payment number |
| paymentDate | date | NO | - | Payment date |
| payeeName | varchar(255) | NO | - | Payee name |
| amount | bigint | NO | - | Payment amount (in cents) |
| paymentMethod | enum('cash','bank','card','cheque') | NO | 'cash' | Payment method |
| reference | varchar(100) | YES | NULL | Payment reference |
| bankAccountId | int | YES | NULL | Bank account |
| description | text | YES | NULL | Payment description |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- UNIQUE KEY (companyId, paymentNumber)
- INDEX (companyId)

---

## Tax Tables

### 11. vatReturns
**Purpose:** VAT return filings

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| returnNumber | varchar(50) | NO | - | Return number |
| periodStart | date | NO | - | Period start date |
| periodEnd | date | NO | - | Period end date |
| standardRatedSales | bigint | NO | 0 | Standard rated sales (in cents) |
| standardRatedVAT | bigint | NO | 0 | Output VAT (in cents) |
| zeroRatedSales | bigint | NO | 0 | Zero-rated sales (in cents) |
| exemptSales | bigint | NO | 0 | Exempt sales (in cents) |
| standardRatedPurchases | bigint | NO | 0 | Standard rated purchases (in cents) |
| standardRatedInputVAT | bigint | NO | 0 | Input VAT (in cents) |
| zeroRatedPurchases | bigint | NO | 0 | Zero-rated purchases (in cents) |
| exemptPurchases | bigint | NO | 0 | Exempt purchases (in cents) |
| totalOutputVAT | bigint | NO | 0 | Total output VAT (in cents) |
| totalInputVAT | bigint | NO | 0 | Total input VAT (in cents) |
| netVATDue | bigint | NO | 0 | Net VAT payable/refundable (in cents) |
| adjustments | bigint | NO | 0 | VAT adjustments (in cents) |
| finalVATDue | bigint | NO | 0 | Final VAT amount (in cents) |
| status | enum('draft','submitted','paid') | NO | 'draft' | Return status |
| submittedAt | datetime | YES | NULL | Submission timestamp |
| paidAt | datetime | YES | NULL | Payment timestamp |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (companyId)

---

### 12. vatTransactions
**Purpose:** VAT transaction details

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| transactionDate | date | NO | - | Transaction date |
| transactionType | enum('sale','purchase') | NO | - | Transaction type |
| invoiceNumber | varchar(50) | YES | NULL | Invoice reference |
| customerSupplierName | varchar(255) | YES | NULL | Customer/Supplier name |
| taxableAmount | bigint | NO | 0 | Taxable amount (in cents) |
| vatRate | decimal(5,2) | NO | 5.00 | VAT rate (%) |
| vatAmount | bigint | NO | 0 | VAT amount (in cents) |
| totalAmount | bigint | NO | 0 | Total including VAT (in cents) |
| vatCategory | enum('standard','zero','exempt') | NO | 'standard' | VAT category |
| description | text | YES | NULL | Transaction description |
| journalEntryId | int | YES | NULL | Linked journal entry |
| vatReturnId | int | YES | NULL | Linked VAT return |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |
| updatedAt | datetime | NO | CURRENT_TIMESTAMP ON UPDATE | Last update time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (companyId)
- INDEX (transactionDate)
- INDEX (vatReturnId)

---

### 13. corporateTaxReturns
**Purpose:** Corporate tax return filings

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | int | NO | AUTO_INCREMENT | Primary key |
| companyId | int | NO | - | Foreign key to companies |
| taxYear | int | NO | - | Tax year |
| periodStart | date | NO | - | Period start date |
| periodEnd | date | NO | - | Period end date |
| revenue | bigint | NO | 0 | Total revenue (in cents) |
| costOfSales | bigint | NO | 0 | Cost of sales (in cents) |
| grossProfit | bigint | NO | 0 | Gross profit (in cents) |
| operatingExpenses | bigint | NO | 0 | Operating expenses (in cents) |
| operatingIncome | bigint | NO | 0 | Operating income (in cents) |
| otherIncome | bigint | NO | 0 | Other income (in cents) |
| otherExpenses | bigint | NO | 0 | Other expenses (in cents) |
| netIncomeBeforeTax | bigint | NO | 0 | Net income before tax (in cents) |
| taxableIncome | bigint | NO | 0 | Taxable income (in cents) |
| taxRate | decimal(5,2) | NO | 9.00 | Tax rate (%) |
| taxDue | bigint | NO | 0 | Tax payable (in cents) |
| taxPaid | bigint | NO | 0 | Tax paid (in cents) |
| status | enum('draft','submitted','paid') | NO | 'draft' | Return status |
| submittedAt | datetime | YES | NULL | Submission timestamp |
| paidAt | datetime | YES | NULL | Payment timestamp |
| createdAt | datetime | NO | CURRENT_TIMESTAMP | Record creation time |

**Indexes:**
- PRIMARY KEY (id)
- INDEX (companyId)

---

## Data Types and Conventions

### Monetary Values
- **Storage Format:** All monetary values stored as `bigint` in **cents**
- **Conversion:** Amount in AED × 100 = Stored value
- **Example:** 100.50 AED → 10050 (stored value)
- **Display:** Divide by 100 when displaying to users

### Date and Time
- **Dates:** `date` type (YYYY-MM-DD)
- **Timestamps:** `datetime` type (YYYY-MM-DD HH:MM:SS)
- **Timezone:** All times in UTC
- **Created/Updated:** Automatic timestamps on all tables

### Status Fields
- Use `enum` types for predefined statuses
- Common pattern: draft → posted/submitted → paid/completed
- Include void/cancelled states where applicable

### Naming Conventions
- **Tables:** Plural camelCase (e.g., `salesInvoices`)
- **Columns:** camelCase (e.g., `invoiceNumber`)
- **Foreign Keys:** Singular + Id (e.g., `companyId`)
- **Indexes:** Automatic naming by Drizzle ORM

---

**Continue to Part 3 for API Documentation**

