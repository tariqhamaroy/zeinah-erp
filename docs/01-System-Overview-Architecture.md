# AFAQ Al Ain AI Accounting System - Complete System Documentation

## Part 1: System Overview and Architecture

### 1. Executive Summary

**AFAQ Al Ain AI Accounting System** (Zeinah ERP) is a comprehensive, AI-powered enterprise resource planning system designed specifically for UAE businesses. The system provides complete financial management, IFRS compliance, UAE tax reporting (VAT and Corporate Tax), and intelligent automation for accounting operations.

**Project Name:** afaq-accounting-system  
**Version:** d786d29e  
**Technology Stack:** React + TypeScript + Node.js + Express + MySQL + TRPC  
**Deployment:** Manus Platform  
**Target Market:** UAE Small to Medium Businesses

---

### 2. System Architecture

#### 2.1 High-Level Architecture

The system follows a **modern full-stack architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   UI Pages   │  │  Components  │  │    Hooks     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕ TRPC (Type-safe RPC)
┌─────────────────────────────────────────────────────────────┐
│                    Server Layer (Node.js)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Routers    │  │ Middleware   │  │   Services   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕ Drizzle ORM
┌─────────────────────────────────────────────────────────────┐
│                    Database Layer (MySQL)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Users     │  │  Companies   │  │ Transactions │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

#### 2.2 Technology Stack Details

**Frontend:**
- **React 18.3.1** - UI framework
- **TypeScript 5.9.3** - Type safety
- **Wouter** - Lightweight routing
- **TanStack Query (React Query)** - Server state management
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **Recharts** - Data visualization
- **Sonner** - Toast notifications

**Backend:**
- **Node.js 22.13.0** - Runtime
- **Express** - Web framework
- **TRPC 11.6.0** - Type-safe API layer
- **Drizzle ORM** - Database ORM
- **MySQL** - Database
- **Jose** - JWT authentication
- **Bcrypt** - Password hashing
- **Zod** - Schema validation

**Build Tools:**
- **Vite** - Frontend build tool
- **TSX** - TypeScript execution
- **PNPM** - Package manager

#### 2.3 Project Structure

```
afaq-accounting-system/
├── client/                      # Frontend application
│   ├── src/
│   │   ├── _core/              # Core utilities and hooks
│   │   │   └── hooks/          # Custom React hooks
│   │   │       └── useAuth.ts  # Authentication hook
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/            # Shadcn UI components
│   │   │   ├── DashboardLayout.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── contexts/          # React contexts
│   │   │   └── ThemeContext.tsx
│   │   ├── lib/               # Utility libraries
│   │   │   ├── trpc.ts        # TRPC client setup
│   │   │   ├── features.ts    # Feature management
│   │   │   └── utils.ts       # Helper functions
│   │   ├── pages/             # Page components
│   │   │   ├── reports/       # Financial reports
│   │   │   │   ├── TrialBalance.tsx
│   │   │   │   ├── IncomeStatement.tsx
│   │   │   │   ├── BalanceSheet.tsx
│   │   │   │   ├── CashFlow.tsx
│   │   │   │   └── EquityStatement.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── CompanyRegistration.tsx
│   │   │   ├── ClientDashboard.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── ChartOfAccounts.tsx
│   │   │   ├── JournalEntries.tsx
│   │   │   ├── Documents.tsx
│   │   │   ├── TaxCompliance.tsx
│   │   │   └── ... (other pages)
│   │   ├── styles/            # CSS files
│   │   ├── App.tsx            # Main app component
│   │   └── main.tsx           # Entry point
│   └── index.html
├── server/                     # Backend application
│   ├── _core/                 # Core server utilities
│   │   ├── context.ts         # TRPC context
│   │   ├── trpc.ts            # TRPC setup
│   │   ├── cookies.ts         # Cookie management
│   │   ├── sdk.ts             # Authentication SDK
│   │   ├── env.ts             # Environment config
│   │   └── index.ts           # Server entry point
│   ├── authRouter.ts          # Authentication endpoints
│   ├── reportsRouter.ts       # Financial reports API
│   ├── transactionRouters.ts  # Transaction endpoints
│   ├── vatRouter.ts           # VAT endpoints
│   ├── procurementRouter.ts   # Procurement endpoints
│   ├── inventoryRouter.ts     # Inventory endpoints
│   ├── payrollRouter.ts       # Payroll endpoints
│   ├── advancedRouter.ts      # Advanced features
│   ├── routers.ts             # Main router aggregation
│   ├── db.ts                  # Database functions
│   └── storage.ts             # File storage (S3)
├── drizzle/                   # Database schema
│   └── schema.ts              # Complete database schema
├── shared/                    # Shared code between client/server
│   └── const.ts               # Shared constants
├── docs/                      # Documentation (this folder)
├── package.json               # Dependencies
├── drizzle.config.ts          # Drizzle ORM config
├── tsconfig.json              # TypeScript config
└── vite.config.ts             # Vite config
```

#### 2.4 Key Architectural Decisions

**1. TRPC for Type-Safe API Communication**
- End-to-end type safety from client to server
- No need for API documentation generation
- Automatic type inference
- Better developer experience

**2. Drizzle ORM for Database Access**
- Type-safe SQL queries
- Lightweight and performant
- Easy migrations
- MySQL compatibility

**3. Component-Based UI Architecture**
- Reusable components with Shadcn/UI
- Consistent design system
- Easy maintenance and testing

**4. Authentication Strategy**
- JWT-based session management
- HTTP-only cookies for security
- Email/password authentication
- Role-based access control (Admin/User)

**5. Multi-Tenant Architecture**
- Company-based data isolation
- Users belong to companies
- All data scoped by companyId
- Secure data separation

---

### 3. Core Features Overview

#### 3.1 Financial Management
- **Chart of Accounts** - Complete account hierarchy management
- **Journal Entries** - Double-entry bookkeeping
- **General Ledger** - Complete transaction history
- **Trial Balance** - Real-time balance verification
- **Financial Statements**:
  - Income Statement (Profit & Loss)
  - Balance Sheet (Statement of Financial Position)
  - Cash Flow Statement
  - Statement of Changes in Equity

#### 3.2 Transaction Management
- **Sales Invoices** - Customer billing
- **Cash Receipts** - Payment collection
- **Cash Payments** - Expense payments
- **Purchase Orders** - Procurement
- **Purchase Invoices** - Supplier billing
- **Supplier Payments** - Vendor payments

#### 3.3 UAE Tax Compliance
- **VAT Management**:
  - VAT registration and configuration
  - VAT transaction tracking
  - VAT return filing (FTA format)
  - Standard rate, Zero-rated, Exempt tracking
- **Corporate Tax**:
  - Corporate tax calculation
  - Tax return preparation
  - Deferred tax tracking

#### 3.4 Inventory Management
- **Inventory Items** - Product catalog
- **Stock Movements** - Inventory tracking
- **Stock Adjustments** - Inventory corrections
- **Goods Receipt Notes** - Purchase receiving
- **Warehouse Management** - Multi-location support

#### 3.5 Payroll Management
- **Employee Management** - Employee records
- **Payroll Runs** - Salary processing
- **Payroll Items** - Salary components
- **Employee Loans** - Loan tracking
- **End of Service Benefits** - EOSB calculation

#### 3.6 Advanced Features
- **Bank Reconciliation** - Bank statement matching
- **Vendor Reconciliation** - Supplier account reconciliation
- **Accounts Receivable** - Customer aging
- **Financial Ratios** - Performance metrics
- **Document Management** - File storage and retrieval
- **Cost Centers** - Department-wise tracking

#### 3.7 User Management
- **Multi-User Support** - Multiple users per company
- **Role-Based Access** - Admin and User roles
- **Company Registration** - Self-service onboarding
- **User Authentication** - Secure login system

---

### 4. Security Architecture

#### 4.1 Authentication Flow

```
1. User submits email/password
2. Server validates credentials (bcrypt)
3. Server creates JWT session token
4. Server sets HTTP-only cookie
5. Client receives user data
6. Subsequent requests include cookie
7. Server validates JWT on each request
8. TRPC context includes authenticated user
```

#### 4.2 Authorization Model

**Role-Based Access Control (RBAC):**
- **Admin Role**: Full system access, can manage all companies
- **User Role**: Access to own company data only

**Data Isolation:**
- All queries filtered by `companyId`
- Users can only access their company's data
- Protected procedures enforce authentication

#### 4.3 Security Best Practices

1. **Password Security**:
   - Bcrypt hashing (10 rounds)
   - Minimum 6 characters
   - No plain text storage

2. **Session Management**:
   - HTTP-only cookies (XSS protection)
   - Secure flag (HTTPS only)
   - SameSite: lax (CSRF protection)
   - 1-year expiration

3. **API Security**:
   - TRPC protected procedures
   - Input validation with Zod
   - SQL injection prevention (ORM)
   - Error message sanitization

4. **Data Security**:
   - Multi-tenant isolation
   - Company-scoped queries
   - No cross-company data access

---

### 5. Database Architecture

#### 5.1 Database Schema Overview

The system uses **31 tables** organized into logical groups:

**Core Tables:**
- `users` - User accounts
- `companies` - Company profiles

**Accounting Tables:**
- `chartOfAccounts` - Account master
- `journalEntries` - Transaction headers
- `journalEntryLines` - Transaction details
- `costCenters` - Cost allocation

**Transaction Tables:**
- `salesInvoices`, `salesInvoiceItems` - Sales
- `cashReceipts` - Customer payments
- `cashPayments` - Expense payments
- `purchaseOrders`, `purchaseOrderItems` - Procurement
- `purchaseInvoices` - Supplier invoices
- `supplierPayments` - Vendor payments

**Tax Tables:**
- `vatReturns` - VAT filings
- `vatTransactions` - VAT details
- `corporateTaxReturns` - Corporate tax

**Inventory Tables:**
- `inventoryItems` - Products
- `stockMovements` - Inventory transactions
- `stockAdjustments`, `stockAdjustmentItems` - Adjustments
- `goodsReceiptNotes` - Receiving

**Payroll Tables:**
- `employees` - Employee master
- `payrollRuns` - Payroll batches
- `payrollItems` - Salary details
- `employeeLoans` - Loan tracking

**Banking Tables:**
- `bankAccounts` - Bank account master
- `bankReconciliations` - Reconciliation headers
- `bankReconciliationItems` - Reconciliation details

**Other Tables:**
- `documents` - File storage metadata
- `suppliers` - Vendor master

#### 5.2 Key Relationships

```
companies (1) ──→ (N) users
companies (1) ──→ (N) chartOfAccounts
companies (1) ──→ (N) journalEntries
journalEntries (1) ──→ (N) journalEntryLines
chartOfAccounts (1) ──→ (N) journalEntryLines
companies (1) ──→ (N) salesInvoices
salesInvoices (1) ──→ (N) salesInvoiceItems
```

---

### 6. API Architecture

#### 6.1 TRPC Router Structure

The API is organized into logical routers:

```typescript
appRouter = {
  system: systemRouter,           // System utilities
  auth: authRouter,               // Authentication
  company: companyRouter,         // Company management
  chartOfAccounts: chartRouter,   // Chart of accounts
  journalEntry: journalRouter,    // Journal entries
  reports: reportsRouter,         // Financial reports
  salesInvoice: salesRouter,      // Sales invoices
  cashReceipt: cashReceiptRouter, // Cash receipts
  cashPayment: cashPaymentRouter, // Cash payments
  vat: vatRouter,                 // VAT management
  procurement: procurementRouter, // Procurement
  inventory: inventoryRouter,     // Inventory
  payroll: payrollRouter,         // Payroll
  advanced: advancedRouter,       // Advanced features
  documents: documentsRouter      // Document management
}
```

#### 6.2 Procedure Types

**Public Procedures** - No authentication required:
- `auth.login`
- `auth.register`
- `company.register`

**Protected Procedures** - Authentication required:
- All report endpoints
- All transaction endpoints
- User profile endpoints

**Admin Procedures** - Admin role required:
- User management
- Company management
- System configuration

---

This completes Part 1 of the documentation. Continue to the next parts for detailed information on each module.

