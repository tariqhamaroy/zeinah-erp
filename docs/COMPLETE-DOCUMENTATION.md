# AFAQ Al Ain AI Accounting System - Complete Documentation

## Welcome to the Complete System Documentation

This documentation provides comprehensive information about the AFAQ Al Ain AI Accounting System (Zeinah ERP), a full-featured accounting and ERP solution designed specifically for UAE businesses.

---

## Documentation Structure

### [Part 1: System Overview & Architecture](./01-System-Overview-Architecture.md)
**What you'll learn:**
- Executive summary and project overview
- System architecture and technology stack
- Project structure and organization
- Key architectural decisions
- Core features overview
- Security architecture
- Database architecture overview
- API architecture overview

**Who should read this:**
- Project managers
- System architects
- New developers joining the project
- Technical decision makers

---

### [Part 2: Database Schema](./02-Database-Schema.md)
**What you'll learn:**
- Complete database schema reference
- All 31 tables with detailed column descriptions
- Table relationships and foreign keys
- Data types and conventions
- Indexes and constraints
- Best practices for data management

**Who should read this:**
- Database administrators
- Backend developers
- Data analysts
- System integrators

**Key Sections:**
- Core Tables (users, companies)
- Accounting Tables (chartOfAccounts, journalEntries)
- Transaction Tables (sales, purchases, payments)
- Tax Tables (VAT, corporate tax)
- Inventory, Payroll, Banking tables
- Data type conventions

---

### [Part 3: API Reference](./03-API-Reference.md)
**What you'll learn:**
- Complete TRPC API documentation
- All endpoints with input/output schemas
- Authentication and authorization
- Error handling
- Usage examples for each endpoint

**Who should read this:**
- Frontend developers
- API consumers
- Integration developers
- QA testers

**Key Sections:**
- Authentication API (login, register, logout)
- Company API (registration, profile)
- Chart of Accounts API (CRUD operations)
- Journal Entry API (transaction management)
- Reports API (financial statements)
- Transaction APIs (sales, purchases, payments)
- VAT API (tax compliance)
- Document API (file management)

---

### [Part 4: Frontend Documentation & User Guide](./04-Frontend-User-Guide.md)
**What you'll learn:**
- Frontend architecture and components
- User interface documentation
- Step-by-step user guides
- Page-by-page feature documentation
- Best practices for using the system

**Who should read this:**
- End users (accountants, bookkeepers)
- Frontend developers
- UI/UX designers
- Training personnel
- Customer support

**Key Sections:**
- Frontend architecture
- Component structure
- Getting started guide
- Chart of accounts setup
- Recording transactions
- Generating financial reports
- VAT management
- Document management

---

### [Part 5: Deployment & Technical Guide](./05-Deployment-Technical-Guide.md)
**What you'll learn:**
- Development environment setup
- Environment configuration
- Database management with Drizzle ORM
- Deployment procedures (Manus Platform and VPS)
- Troubleshooting common issues
- Performance optimization
- Security best practices

**Who should read this:**
- DevOps engineers
- System administrators
- Backend developers
- Technical support

**Key Sections:**
- Development setup
- Environment variables
- Database migrations
- Manus Platform deployment
- Manual VPS deployment
- PM2 process management
- Nginx configuration
- Troubleshooting guide
- Performance optimization
- Security hardening

---

## Quick Start Guide

### For End Users

1. **Getting Started:**
   - Read [Part 4: User Guide](./04-Frontend-User-Guide.md#getting-started)
   - Follow company registration steps
   - Set up chart of accounts
   - Start recording transactions

2. **Common Tasks:**
   - [Creating journal entries](./04-Frontend-User-Guide.md#journal-entries)
   - [Recording sales invoices](./04-Frontend-User-Guide.md#sales-invoices)
   - [Generating reports](./04-Frontend-User-Guide.md#financial-reports)
   - [Managing VAT](./04-Frontend-User-Guide.md#vat-management)

---

### For Developers

1. **Setup Development Environment:**
   - Read [Part 5: Development Setup](./05-Deployment-Technical-Guide.md#development-setup)
   - Clone repository
   - Install dependencies
   - Configure environment
   - Run migrations
   - Start dev server

2. **Understanding the Codebase:**
   - Read [Part 1: Architecture](./01-System-Overview-Architecture.md#system-architecture)
   - Review [Part 2: Database Schema](./02-Database-Schema.md)
   - Study [Part 3: API Reference](./03-API-Reference.md)
   - Explore frontend components in [Part 4](./04-Frontend-User-Guide.md#component-structure)

3. **Making Changes:**
   - Understand the [project structure](./01-System-Overview-Architecture.md#project-structure)
   - Follow [database migration workflow](./05-Deployment-Technical-Guide.md#schema-changes-workflow)
   - Test with [debugging tools](./05-Deployment-Technical-Guide.md#debugging-tools)

---

### For System Administrators

1. **Deployment:**
   - Choose deployment method:
     - [Manus Platform](./05-Deployment-Technical-Guide.md#manus-platform-deployment) (recommended)
     - [Manual VPS deployment](./05-Deployment-Technical-Guide.md#manual-deployment-vpscloud)
   - Configure environment variables
   - Set up database
   - Configure SSL/HTTPS
   - Set up backups

2. **Maintenance:**
   - [Database backups](./05-Deployment-Technical-Guide.md#database-backup)
   - [Monitoring](./05-Deployment-Technical-Guide.md#monitoring)
   - [Performance optimization](./05-Deployment-Technical-Guide.md#performance-optimization)
   - [Security updates](./05-Deployment-Technical-Guide.md#security-best-practices)

---

## System Features

### Financial Management
✅ Chart of Accounts with unlimited hierarchy  
✅ Double-entry bookkeeping  
✅ Journal entries with validation  
✅ Trial balance  
✅ Income statement (P&L)  
✅ Balance sheet  
✅ Cash flow statement  
✅ Statement of changes in equity  

### Transaction Management
✅ Sales invoices with VAT  
✅ Cash receipts  
✅ Cash payments  
✅ Purchase orders  
✅ Purchase invoices  
✅ Supplier payments  

### UAE Tax Compliance
✅ VAT registration and configuration  
✅ VAT transaction tracking  
✅ VAT return filing (FTA format)  
✅ Corporate tax calculation  
✅ Tax return preparation  

### Inventory Management
✅ Inventory item master  
✅ Stock movements  
✅ Stock adjustments  
✅ Goods receipt notes  
✅ Multi-location support  

### Payroll Management
✅ Employee management  
✅ Payroll processing  
✅ Salary components  
✅ Employee loans  
✅ End of service benefits  

### Advanced Features
✅ Bank reconciliation  
✅ Vendor reconciliation  
✅ Accounts receivable aging  
✅ Financial ratio analysis  
✅ Document management (S3 storage)  
✅ Cost center tracking  
✅ Multi-user support  
✅ Role-based access control  

---

## Technology Stack

### Frontend
- **React 18.3.1** - UI framework
- **TypeScript 5.9.3** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **TRPC** - Type-safe API client
- **TanStack Query** - Server state management
- **Recharts** - Data visualization

### Backend
- **Node.js 22.13.0** - Runtime
- **Express** - Web framework
- **TRPC 11.6.0** - Type-safe API
- **Drizzle ORM** - Database ORM
- **MySQL 8.0** - Database
- **JWT (Jose)** - Authentication
- **Bcrypt** - Password hashing

### Infrastructure
- **Manus Platform** - Deployment platform
- **AWS S3** - File storage
- **PM2** - Process management
- **Nginx** - Reverse proxy

---

## System Requirements

### Development Environment
- **OS:** Windows 10+, macOS 10.15+, Ubuntu 20.04+
- **RAM:** 8GB minimum, 16GB recommended
- **Storage:** 10GB free space
- **Node.js:** 22.13.0 or higher
- **MySQL:** 8.0 or higher

### Production Environment
- **OS:** Ubuntu 22.04 LTS (recommended)
- **RAM:** 2GB minimum, 4GB recommended
- **Storage:** 20GB minimum
- **CPU:** 2 cores minimum
- **MySQL:** 8.0 or higher
- **HTTPS:** SSL certificate required

---

## Support and Resources

### Documentation
- [System Overview](./01-System-Overview-Architecture.md)
- [Database Schema](./02-Database-Schema.md)
- [API Reference](./03-API-Reference.md)
- [User Guide](./04-Frontend-User-Guide.md)
- [Technical Guide](./05-Deployment-Technical-Guide.md)

### Getting Help
- **Technical Issues:** Check [Troubleshooting Guide](./05-Deployment-Technical-Guide.md#troubleshooting)
- **User Questions:** Refer to [User Guide](./04-Frontend-User-Guide.md)
- **API Questions:** Check [API Reference](./03-API-Reference.md)
- **Database Issues:** Review [Database Schema](./02-Database-Schema.md)

---

## Version Information

**Current Version:** d786d29e  
**Last Updated:** October 27, 2025  
**Node.js Version:** 22.13.0  
**Database Version:** MySQL 8.0  
**Framework:** React 18.3.1 + TRPC 11.6.0  

---

## License

Copyright © 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.

---

## Changelog

### Version d786d29e (October 27, 2025)
- ✅ Fixed authentication cookie issue (sameSite configuration)
- ✅ Fixed database connection (DATABASE_URL configuration)
- ✅ Fixed all TypeScript compilation errors (20+ deprecated callbacks)
- ✅ Added comprehensive error handling to all report pages
- ✅ Fixed Trial Balance floating-point comparison
- ✅ Applied database migrations
- ✅ Created complete system documentation

### Previous Versions
- Version a0b2327d: Initial database setup and migration
- Version f229091a: TypeScript error fixes
- Version be3c8ffe: Report page error handling

---

## Next Steps

### For New Users
1. Read [Getting Started Guide](./04-Frontend-User-Guide.md#getting-started)
2. Register your company
3. Set up chart of accounts
4. Start recording transactions

### For Developers
1. Read [System Architecture](./01-System-Overview-Architecture.md)
2. Set up [Development Environment](./05-Deployment-Technical-Guide.md#development-setup)
3. Review [API Documentation](./03-API-Reference.md)
4. Start coding!

### For Administrators
1. Plan [Deployment Strategy](./05-Deployment-Technical-Guide.md#deployment-guide)
2. Configure [Environment](./05-Deployment-Technical-Guide.md#environment-configuration)
3. Set up [Monitoring](./05-Deployment-Technical-Guide.md#monitoring)
4. Implement [Security](./05-Deployment-Technical-Guide.md#security-best-practices)

---

**Thank you for using AFAQ Al Ain AI Accounting System!**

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

# Part 4: Frontend Documentation & User Guide

## Table of Contents
1. [Frontend Architecture](#frontend-architecture)
2. [Component Structure](#component-structure)
3. [User Guide](#user-guide)
4. [Page Documentation](#page-documentation)

---

## Frontend Architecture

### Technology Stack

**Core Framework:**
- React 18.3.1 with TypeScript
- Functional components with hooks
- TRPC for type-safe API calls
- TanStack Query for server state

**Routing:**
- Wouter (lightweight React router)
- Client-side routing
- Protected routes with authentication

**State Management:**
- React hooks (useState, useEffect)
- Custom hooks (useAuth)
- TRPC cache management
- LocalStorage for persistence

**UI Framework:**
- Tailwind CSS for styling
- Shadcn/UI component library
- Responsive design (mobile-first)
- Dark mode support (optional)

**Data Visualization:**
- Recharts for charts and graphs
- Tables with sorting/filtering
- Export to Excel/PDF (planned)

---

### Project Structure

```
client/src/
├── _core/
│   └── hooks/
│       └── useAuth.ts          # Authentication hook
├── components/
│   ├── ui/                     # Shadcn UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── table.tsx
│   │   └── ... (30+ components)
│   ├── DashboardLayout.tsx     # Main layout wrapper
│   └── ErrorBoundary.tsx       # Error handling
├── lib/
│   ├── trpc.ts                 # TRPC client setup
│   ├── utils.ts                # Utility functions
│   └── features.ts             # Feature flags
├── pages/
│   ├── reports/                # Financial reports
│   ├── Login.tsx
│   ├── CompanyRegistration.tsx
│   ├── ClientDashboard.tsx
│   ├── AdminDashboard.tsx
│   └── ... (20+ pages)
├── styles/
│   └── globals.css             # Global styles
├── App.tsx                     # Main app component
└── main.tsx                    # Entry point
```

---

## Component Structure

### Core Components

#### 1. DashboardLayout
**Purpose:** Main layout wrapper for authenticated pages

**Features:**
- Responsive sidebar navigation
- Top header with user menu
- Mobile menu toggle
- Breadcrumb navigation
- Footer

**Usage:**
```tsx
<DashboardLayout>
  <YourPageContent />
</DashboardLayout>
```

**Navigation Structure:**
```
Dashboard
├── Chart of Accounts
├── Journal Entries
├── Transactions
│   ├── Sales Invoices
│   ├── Cash Receipts
│   ├── Cash Payments
│   └── Purchase Orders
├── Reports
│   ├── Trial Balance
│   ├── Income Statement
│   ├── Balance Sheet
│   ├── Cash Flow
│   └── Equity Statement
├── Tax Compliance
│   ├── VAT Returns
│   └── Corporate Tax
├── Inventory
├── Payroll
└── Documents
```

---

#### 2. ErrorBoundary
**Purpose:** Catch and display React errors gracefully

**Features:**
- Catches JavaScript errors
- Displays user-friendly error message
- Provides error details in development
- Allows page refresh

**Usage:**
```tsx
<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

---

### UI Components (Shadcn)

All UI components are from Shadcn/UI library with Tailwind CSS:

**Form Components:**
- `Button` - Various styles and sizes
- `Input` - Text input with validation
- `Select` - Dropdown selection
- `Checkbox` - Boolean input
- `RadioGroup` - Single choice
- `DatePicker` - Date selection
- `Textarea` - Multi-line text

**Layout Components:**
- `Card` - Content container
- `Table` - Data tables
- `Tabs` - Tabbed interface
- `Dialog` - Modal dialogs
- `Sheet` - Slide-out panels

**Feedback Components:**
- `Alert` - Notifications
- `Badge` - Status indicators
- `Progress` - Loading bars
- `Skeleton` - Loading placeholders
- `Toast` (Sonner) - Toast notifications

---

### Custom Hooks

#### useAuth Hook
**File:** `client/src/_core/hooks/useAuth.ts`

**Purpose:** Manage authentication state

**Features:**
```typescript
const {
  user,           // Current user or null
  isLoading,      // Loading state
  login,          // Login function
  logout,         // Logout function
  isAuthenticated // Boolean auth status
} = useAuth();
```

**Implementation:**
```typescript
export function useAuth() {
  const { data: user, isLoading } = trpc.auth.me.useQuery();
  const loginMutation = trpc.auth.login.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const login = async (email: string, password: string) => {
    return loginMutation.mutateAsync({ email, password });
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
    localStorage.removeItem('user');
  };

  return {
    user,
    isLoading,
    login,
    logout,
    isAuthenticated: !!user
  };
}
```

---

## User Guide

### Getting Started

#### 1. Company Registration

**Steps:**
1. Navigate to the homepage
2. Click "Get Started" or "Register your company"
3. Fill in company details:
   - Company name
   - Trade license number
   - Contact information
   - VAT registration (if applicable)
4. Create admin account:
   - Email
   - Password
   - Name
5. Click "Register"
6. You'll be automatically logged in

**Required Information:**
- Company legal name
- Trade license number
- Admin email and password

**Optional Information:**
- Phone, address, city
- Industry type
- Fiscal year start date
- VAT number and rate

---

#### 2. Login

**Steps:**
1. Navigate to `/login`
2. Enter email and password
3. Click "Sign In"
4. Redirected to dashboard

**Credentials:**
- Email: Your registered email
- Password: Minimum 6 characters

**Forgot Password:**
- Click "Forgot password?" link
- Enter email to receive reset link
- Follow email instructions

---

#### 3. Dashboard Overview

**Client Dashboard** (User Role):
- Company information summary
- Quick stats (accounts, transactions, balance)
- Recent transactions
- Pending tasks
- Quick actions

**Admin Dashboard** (Admin Role):
- All companies overview
- User management
- System analytics
- Approval queue
- System settings

---

### Chart of Accounts Setup

#### Creating Chart of Accounts

**Method 1: Manual Entry**
1. Navigate to "Chart of Accounts"
2. Click "Add Account"
3. Fill in details:
   - Account code (e.g., 1010)
   - Account name (e.g., Cash in Hand)
   - Account type (Asset/Liability/Equity/Revenue/Expense)
   - Subtype (optional)
   - Opening balance (debit or credit)
4. Click "Save"

**Method 2: Bulk Upload (Excel)**
1. Navigate to "Chart of Accounts"
2. Click "Upload Excel"
3. Download template
4. Fill in Excel with accounts:
   - Columns: Code, Name, Type, Subtype, Opening Debit, Opening Credit
5. Upload filled Excel file
6. Review and confirm
7. Click "Import"

**Account Types:**
- **Asset**: Cash, Bank, Receivables, Inventory, Fixed Assets
- **Liability**: Payables, Loans, Accruals
- **Equity**: Capital, Retained Earnings, Drawings
- **Revenue**: Sales, Service Income, Other Income
- **Expense**: Rent, Salaries, Utilities, Depreciation

**Account Hierarchy:**
- Level 1: Main account (e.g., 1000 - Assets)
- Level 2: Sub-account (e.g., 1010 - Current Assets)
- Level 3: Detail account (e.g., 1011 - Cash in Hand)

---

### Recording Transactions

#### Journal Entries

**Creating Manual Journal Entry:**
1. Navigate to "Journal Entries"
2. Click "New Entry"
3. Select entry date
4. Enter description
5. Add lines:
   - Select account
   - Enter debit OR credit amount
   - Add description (optional)
6. Ensure debits = credits
7. Click "Save as Draft" or "Post"

**Example - Rent Payment:**
```
Date: 2025-10-27
Description: Office rent for October

Lines:
1. Rent Expense (5010)     Debit: 5,000.00
2. Cash in Bank (1020)     Credit: 5,000.00

Total Debit: 5,000.00
Total Credit: 5,000.00
```

**Posting Journal Entry:**
- Draft entries can be edited
- Posted entries are locked
- Only posted entries affect reports

---

#### Sales Invoices

**Creating Sales Invoice:**
1. Navigate to "Transactions" → "Sales Invoices"
2. Click "New Invoice"
3. Fill in customer details:
   - Customer name
   - Email (optional)
   - Phone (optional)
4. Set invoice date and due date
5. Add line items:
   - Description
   - Quantity
   - Unit price
   - VAT rate (5% default)
6. System calculates:
   - Subtotal
   - VAT amount
   - Total
7. Add notes (optional)
8. Click "Save"

**Invoice Status:**
- **Draft**: Not sent, can edit
- **Sent**: Sent to customer
- **Paid**: Payment received
- **Cancelled**: Voided

---

#### Cash Receipts

**Recording Cash Receipt:**
1. Navigate to "Transactions" → "Cash Receipts"
2. Click "New Receipt"
3. Enter details:
   - Receipt date
   - Customer name
   - Amount received
   - Payment method (Cash/Bank/Card/Cheque)
   - Reference number
   - Bank account (if bank transfer)
4. Add notes (optional)
5. Click "Save"

**Automatic Journal Entry:**
```
Debit: Cash/Bank Account
Credit: Accounts Receivable / Sales
```

---

#### Cash Payments

**Recording Cash Payment:**
1. Navigate to "Transactions" → "Cash Payments"
2. Click "New Payment"
3. Enter details:
   - Payment date
   - Payee name
   - Amount paid
   - Payment method
   - Reference number
   - Bank account (if applicable)
   - Description/Purpose
4. Click "Save"

**Automatic Journal Entry:**
```
Debit: Expense Account / Accounts Payable
Credit: Cash/Bank Account
```

---

### Financial Reports

#### Trial Balance

**Purpose:** Verify that total debits equal total credits

**How to Generate:**
1. Navigate to "Reports" → "Trial Balance"
2. Select "As of Date"
3. Click "Generate"

**Report Shows:**
- All accounts with balances
- Debit balances (assets, expenses)
- Credit balances (liabilities, equity, revenue)
- Total debits and credits
- Balance check (should be equal)

**Interpretation:**
- If balanced: Accounting is correct
- If not balanced: There's an error in entries

---

#### Income Statement (Profit & Loss)

**Purpose:** Show profitability over a period

**How to Generate:**
1. Navigate to "Reports" → "Income Statement"
2. Select start date and end date
3. Click "Generate"

**Report Shows:**
- Revenue accounts (sales, income)
- Expense accounts (costs, expenses)
- Net Income (Revenue - Expenses)

**Example:**
```
Income Statement
For the period: Jan 1, 2025 - Dec 31, 2025

Revenue:
  Sales Revenue                    500,000.00
  Service Income                   100,000.00
  Total Revenue                    600,000.00

Expenses:
  Cost of Goods Sold              (200,000.00)
  Salaries                        (150,000.00)
  Rent                             (60,000.00)
  Utilities                        (20,000.00)
  Total Expenses                  (430,000.00)

Net Income                         170,000.00
```

---

#### Balance Sheet

**Purpose:** Show financial position at a specific date

**How to Generate:**
1. Navigate to "Reports" → "Balance Sheet"
2. Select "As of Date"
3. Click "Generate"

**Report Shows:**
- Assets (what company owns)
- Liabilities (what company owes)
- Equity (owner's stake)
- Accounting equation: Assets = Liabilities + Equity

**Example:**
```
Balance Sheet
As of: December 31, 2025

ASSETS
Current Assets:
  Cash in Hand                      50,000.00
  Cash in Bank                     200,000.00
  Accounts Receivable              100,000.00
  Inventory                        150,000.00
  Total Current Assets             500,000.00

Fixed Assets:
  Equipment                        300,000.00
  Less: Depreciation               (50,000.00)
  Total Fixed Assets               250,000.00

TOTAL ASSETS                       750,000.00

LIABILITIES
Current Liabilities:
  Accounts Payable                  80,000.00
  VAT Payable                       15,000.00
  Total Current Liabilities         95,000.00

Long-term Liabilities:
  Bank Loan                        200,000.00

TOTAL LIABILITIES                  295,000.00

EQUITY
  Capital                          300,000.00
  Retained Earnings                155,000.00
  
TOTAL EQUITY                       455,000.00

TOTAL LIABILITIES & EQUITY         750,000.00
```

---

#### Cash Flow Statement

**Purpose:** Show cash movements during a period

**How to Generate:**
1. Navigate to "Reports" → "Cash Flow"
2. Select start and end dates
3. Click "Generate"

**Report Shows:**
- Operating activities (day-to-day business)
- Investing activities (assets purchase/sale)
- Financing activities (loans, capital)
- Net cash flow

---

#### Statement of Changes in Equity

**Purpose:** Show changes in owner's equity

**How to Generate:**
1. Navigate to "Reports" → "Equity Statement"
2. Select period
3. Click "Generate"

**Report Shows:**
- Opening equity balance
- Additions (capital contributions, net income)
- Deductions (drawings, dividends, losses)
- Closing equity balance

---

### VAT Management

#### VAT Configuration

**Setup:**
1. Navigate to company settings
2. Enable "VAT Registered"
3. Enter VAT number
4. Set VAT rate (default 5%)

**VAT Categories:**
- **Standard Rated (5%)**: Most goods and services
- **Zero Rated (0%)**: Exports, international transport
- **Exempt**: Financial services, residential property

---

#### Creating VAT Return

**Steps:**
1. Navigate to "Tax Compliance" → "VAT Returns"
2. Click "New VAT Return"
3. Select period:
   - Start date
   - End date (usually quarterly)
4. System automatically calculates:
   - Standard rated sales and VAT
   - Zero-rated and exempt sales
   - Standard rated purchases and input VAT
   - Net VAT due/refundable
5. Review calculations
6. Click "Save as Draft"

**Submitting VAT Return:**
1. Open draft VAT return
2. Review all figures
3. Click "Submit"
4. Status changes to "Submitted"
5. Record payment when paid

**VAT Return Format (UAE FTA):**
```
Box 1: Standard rated sales            500,000.00
Box 2: Output VAT (5%)                   25,000.00
Box 3: Zero-rated sales                 100,000.00
Box 4: Exempt sales                           0.00
Box 5: Standard rated purchases         300,000.00
Box 6: Input VAT (5%)                    15,000.00
Box 7: Net VAT due                       10,000.00
```

---

### Document Management

#### Uploading Documents

**Steps:**
1. Navigate to "Documents"
2. Click "Upload Document"
3. Select file from computer
4. Choose category:
   - Invoice
   - Receipt
   - Contract
   - Other
5. Add description
6. Link to transaction (optional)
7. Click "Upload"

**Supported Formats:**
- PDF
- Images (JPG, PNG)
- Excel (XLSX)
- Word (DOCX)

**Storage:**
- Files stored in AWS S3
- Secure access with authentication
- Automatic backup

---

### User Management (Admin Only)

#### Adding Users

**Steps:**
1. Navigate to "Admin Dashboard"
2. Click "Users" tab
3. Click "Add User"
4. Enter details:
   - Name
   - Email
   - Password
   - Role (Admin/User)
   - Company assignment
5. Click "Create"

**User Roles:**
- **Admin**: Full system access, manage all companies
- **User**: Access to assigned company only

---

## Page Documentation

### Login Page
**Route:** `/login`  
**Access:** Public  
**Purpose:** User authentication

**Features:**
- Email/password login
- Remember me option
- Forgot password link
- Register company link

---

### Company Registration Page
**Route:** `/register-company`  
**Access:** Public  
**Purpose:** New company onboarding

**Features:**
- Multi-step form
- Company details
- Admin account creation
- Automatic login after registration

---

### Client Dashboard
**Route:** `/dashboard`  
**Access:** Protected (User role)  
**Purpose:** Main user dashboard

**Features:**
- Company summary
- Quick stats
- Recent transactions
- Pending tasks
- Quick action buttons

---

### Chart of Accounts Page
**Route:** `/chart-of-accounts`  
**Access:** Protected  
**Purpose:** Manage chart of accounts

**Features:**
- Account list with hierarchy
- Add/edit/delete accounts
- Bulk upload from Excel
- Search and filter
- Opening balance entry

---

### Journal Entries Page
**Route:** `/journal-entries`  
**Access:** Protected  
**Purpose:** Manage journal entries

**Features:**
- Entry list with filters
- Create manual entries
- Post/void entries
- View entry details
- Balance validation

---

### Reports Pages
**Routes:**
- `/reports/trial-balance`
- `/reports/income-statement`
- `/reports/balance-sheet`
- `/reports/cash-flow`
- `/reports/equity-statement`

**Access:** Protected  
**Purpose:** Generate financial reports

**Features:**
- Date range selection
- Real-time calculation
- Export to PDF/Excel (planned)
- Print functionality

---

### Tax Compliance Page
**Route:** `/tax-compliance`  
**Access:** Protected  
**Purpose:** VAT and corporate tax management

**Features:**
- VAT return creation
- VAT transaction tracking
- Corporate tax calculation
- FTA format export

---

**Continue to Part 5 for Deployment and Maintenance**

# Part 5: Deployment & Technical Guide

## Table of Contents
1. [Development Setup](#development-setup)
2. [Environment Configuration](#environment-configuration)
3. [Database Management](#database-management)
4. [Deployment Guide](#deployment-guide)
5. [Troubleshooting](#troubleshooting)
6. [Performance Optimization](#performance-optimization)

---

## Development Setup

### Prerequisites

**Required Software:**
- Node.js 22.13.0 or higher
- PNPM 8.x or higher
- MySQL 8.0 or higher
- Git

**Installation:**
```bash
# Install Node.js (using nvm)
nvm install 22.13.0
nvm use 22.13.0

# Install PNPM
npm install -g pnpm

# Verify installations
node --version  # Should show v22.13.0
pnpm --version  # Should show 8.x.x
```

---

### Project Setup

**1. Clone Repository:**
```bash
git clone <repository-url>
cd afaq-accounting-system
```

**2. Install Dependencies:**
```bash
pnpm install
```

This installs all dependencies for both client and server.

**3. Environment Setup:**

Create `.env` file in project root:
```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/afaq_accounting

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OWNER_NAME=Admin
OWNER_OPEN_ID=admin@afaq.ae

# OAuth (Manus Platform)
OAUTH_SERVER_URL=https://api.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key

# Frontend
VITE_APP_ID=afaq-accounting-system
VITE_APP_TITLE=AFAQ Al Ain AI Accounting System
VITE_APP_LOGO=/logo.png
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-analytics-id
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im

# AWS S3 (for file storage)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=afaq-documents
```

**4. Database Setup:**
```bash
# Create database
mysql -u root -p
CREATE DATABASE afaq_accounting;
EXIT;

# Run migrations
pnpm db:push
```

**5. Start Development Server:**
```bash
pnpm dev
```

This starts:
- Frontend dev server on `http://localhost:3000`
- Backend API server on `http://localhost:3000/api`
- TypeScript compiler in watch mode

---

## Environment Configuration

### Environment Variables

#### Database Configuration
```env
DATABASE_URL=mysql://username:password@host:port/database

# Format breakdown:
# mysql://        - Protocol
# username        - MySQL user
# password        - MySQL password
# host            - Database host (localhost or IP)
# port            - MySQL port (default 3306)
# database        - Database name
```

**Example for local development:**
```env
DATABASE_URL=mysql://root:password@localhost:3306/afaq_accounting
```

**Example for production:**
```env
DATABASE_URL=mysql://afaq_user:secure_pass@db.example.com:3306/afaq_prod
```

---

#### Authentication Configuration
```env
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters

# Security recommendations:
# - Use random string generator
# - Minimum 32 characters
# - Include letters, numbers, symbols
# - Never commit to version control
# - Different for each environment
```

**Generate secure JWT secret:**
```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

#### AWS S3 Configuration
```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=afaq-documents-prod
```

**S3 Bucket Setup:**
1. Create S3 bucket in AWS Console
2. Set bucket policy for private access
3. Enable versioning (recommended)
4. Configure CORS for web uploads
5. Create IAM user with S3 access
6. Generate access keys

**CORS Configuration:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

---

## Database Management

### Drizzle ORM Commands

**Generate Migration:**
```bash
pnpm drizzle-kit generate
```

This creates SQL migration files based on schema changes.

**Apply Migrations:**
```bash
pnpm drizzle-kit migrate
```

This executes pending migrations on the database.

**Combined (Generate + Migrate):**
```bash
pnpm db:push
```

**View Database:**
```bash
pnpm drizzle-kit studio
```

Opens Drizzle Studio web interface for database browsing.

---

### Schema Changes Workflow

**1. Modify Schema:**
Edit `drizzle/schema.ts`:
```typescript
export const myNewTable = mysqlTable('myNewTable', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

**2. Generate Migration:**
```bash
pnpm drizzle-kit generate
```

**3. Review Migration:**
Check generated SQL in `drizzle/migrations/` folder.

**4. Apply Migration:**
```bash
pnpm drizzle-kit migrate
```

**5. Verify:**
```bash
pnpm drizzle-kit studio
```

---

### Database Backup

**Manual Backup:**
```bash
# Backup database
mysqldump -u root -p afaq_accounting > backup_$(date +%Y%m%d).sql

# Restore database
mysql -u root -p afaq_accounting < backup_20251027.sql
```

**Automated Backup Script:**
```bash
#!/bin/bash
# backup.sh

DB_NAME="afaq_accounting"
DB_USER="root"
DB_PASS="password"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

**Schedule with cron:**
```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup.sh
```

---

## Deployment Guide

### Manus Platform Deployment

**1. Create Checkpoint:**
```bash
# In Manus interface or CLI
manus checkpoint create "Production release v1.0"
```

**2. Publish:**
- Click "Publish" button in Manus UI
- Or use CLI: `manus publish`

**3. Configure Domain:**
- Go to Settings → Domains
- Add custom domain
- Update DNS records
- Enable SSL

**4. Environment Variables:**
- Go to Settings → Secrets
- Add production environment variables
- Never expose sensitive keys

---

### Manual Deployment (VPS/Cloud)

**1. Server Requirements:**
- Ubuntu 22.04 LTS or similar
- 2GB RAM minimum (4GB recommended)
- 20GB storage
- Node.js 22.x
- MySQL 8.0
- Nginx (reverse proxy)
- PM2 (process manager)

**2. Server Setup:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PNPM
npm install -g pnpm

# Install MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation

# Install Nginx
sudo apt install -y nginx

# Install PM2
npm install -g pm2
```

**3. Deploy Application:**
```bash
# Clone repository
git clone <repo-url> /var/www/afaq-accounting
cd /var/www/afaq-accounting

# Install dependencies
pnpm install

# Build frontend
pnpm build

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Run migrations
pnpm db:push

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

**4. Nginx Configuration:**
```nginx
# /etc/nginx/sites-available/afaq-accounting

server {
    listen 80;
    server_name yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend static files
    location / {
        root /var/www/afaq-accounting/dist;
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**5. Enable Site:**
```bash
sudo ln -s /etc/nginx/sites-available/afaq-accounting /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**6. SSL Certificate (Let's Encrypt):**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

### PM2 Configuration

**ecosystem.config.js:**
```javascript
module.exports = {
  apps: [{
    name: 'afaq-accounting',
    script: 'tsx',
    args: 'server/_core/index.ts',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
```

**PM2 Commands:**
```bash
# Start application
pm2 start ecosystem.config.js

# View logs
pm2 logs afaq-accounting

# Monitor
pm2 monit

# Restart
pm2 restart afaq-accounting

# Stop
pm2 stop afaq-accounting

# Delete
pm2 delete afaq-accounting

# Save configuration
pm2 save

# Setup startup script
pm2 startup
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Error
**Error:** `Error: connect ECONNREFUSED 127.0.0.1:3306`

**Solutions:**
```bash
# Check MySQL is running
sudo systemctl status mysql

# Start MySQL
sudo systemctl start mysql

# Check DATABASE_URL in .env
# Verify credentials are correct
mysql -u username -p database_name
```

---

#### 2. TypeScript Compilation Errors
**Error:** `TS2304: Cannot find name 'X'`

**Solutions:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules
pnpm install

# Clear TypeScript cache
rm -rf node_modules/.cache

# Check tsconfig.json is correct
```

---

#### 3. TRPC Type Errors
**Error:** `Type 'X' is not assignable to type 'Y'`

**Solutions:**
```bash
# Regenerate TRPC types
pnpm build

# Restart TypeScript server in IDE
# VSCode: Cmd+Shift+P → "TypeScript: Restart TS Server"
```

---

#### 4. Authentication Cookie Not Working
**Symptoms:** User logs in but immediately logged out

**Solutions:**
1. Check cookie settings in `server/_core/cookies.ts`
2. Verify `sameSite` is set to `'lax'` for same-origin
3. Ensure `secure: true` only in production (HTTPS)
4. Clear browser cookies and cache
5. Check `JWT_SECRET` is set in environment

---

#### 5. Reports Showing Blank
**Symptoms:** Report pages load but show no data

**Solutions:**
1. Check database has data:
   ```sql
   SELECT COUNT(*) FROM chartOfAccounts;
   SELECT COUNT(*) FROM journalEntries;
   ```
2. Verify user has `companyId` set
3. Check browser console for errors
4. Verify TRPC endpoints are working:
   ```bash
   curl http://localhost:3000/api/trpc/reports.trialBalance
   ```

---

#### 6. File Upload Errors
**Error:** `Failed to upload document`

**Solutions:**
1. Verify AWS credentials in `.env`
2. Check S3 bucket permissions
3. Verify CORS configuration
4. Check file size limits
5. Review server logs for detailed error

---

### Debugging Tools

**1. Browser DevTools:**
- Console: JavaScript errors
- Network: API requests/responses
- Application: Cookies, LocalStorage

**2. Server Logs:**
```bash
# PM2 logs
pm2 logs afaq-accounting

# Nginx logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# MySQL logs
sudo tail -f /var/log/mysql/error.log
```

**3. Database Queries:**
```bash
# Drizzle Studio
pnpm drizzle-kit studio

# MySQL CLI
mysql -u root -p afaq_accounting

# Check table structure
DESCRIBE chartOfAccounts;

# Check data
SELECT * FROM users LIMIT 10;
```

---

## Performance Optimization

### Frontend Optimization

**1. Code Splitting:**
```typescript
// Lazy load pages
const TrialBalance = lazy(() => import('./pages/reports/TrialBalance'));

// Use in routes
<Suspense fallback={<Loading />}>
  <TrialBalance />
</Suspense>
```

**2. React Query Caching:**
```typescript
// Configure cache times
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 minutes
      cacheTime: 10 * 60 * 1000,  // 10 minutes
    },
  },
});
```

**3. Image Optimization:**
- Use WebP format
- Lazy load images
- Compress images before upload
- Use CDN for static assets

---

### Backend Optimization

**1. Database Indexing:**
```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_company_id ON chartOfAccounts(companyId);
CREATE INDEX idx_entry_date ON journalEntries(entryDate);
CREATE INDEX idx_account_id ON journalEntryLines(accountId);
```

**2. Query Optimization:**
```typescript
// Use select to limit columns
const accounts = await db.select({
  id: chartOfAccounts.id,
  code: chartOfAccounts.code,
  name: chartOfAccounts.name
}).from(chartOfAccounts);

// Use pagination
const entries = await db.select()
  .from(journalEntries)
  .limit(50)
  .offset(page * 50);
```

**3. Caching:**
```typescript
// Cache frequently accessed data
const cache = new Map();

function getCachedCompany(id: number) {
  if (cache.has(id)) {
    return cache.get(id);
  }
  const company = db.query.companies.findFirst({ where: eq(companies.id, id) });
  cache.set(id, company);
  return company;
}
```

---

### Database Optimization

**1. Regular Maintenance:**
```sql
-- Analyze tables
ANALYZE TABLE chartOfAccounts;
ANALYZE TABLE journalEntries;

-- Optimize tables
OPTIMIZE TABLE chartOfAccounts;
OPTIMIZE TABLE journalEntries;
```

**2. Connection Pooling:**
```typescript
// In db.ts
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  database: 'afaq_accounting',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

---

### Monitoring

**1. Application Monitoring:**
```bash
# PM2 monitoring
pm2 monit

# PM2 web dashboard
pm2 web
```

**2. Database Monitoring:**
```sql
-- Show running queries
SHOW PROCESSLIST;

-- Show slow queries
SHOW VARIABLES LIKE 'slow_query_log';
SET GLOBAL slow_query_log = 'ON';
```

**3. Server Monitoring:**
```bash
# CPU and memory
htop

# Disk usage
df -h

# Network
netstat -tulpn
```

---

## Security Best Practices

### 1. Environment Variables
- Never commit `.env` to version control
- Use different secrets for each environment
- Rotate secrets regularly
- Use strong, random values

### 2. Database Security
- Use strong passwords
- Limit user permissions
- Enable SSL connections
- Regular backups
- Encrypt sensitive data

### 3. API Security
- Validate all inputs
- Sanitize outputs
- Rate limiting
- CORS configuration
- HTTPS only in production

### 4. Authentication
- Strong password requirements
- Password hashing (bcrypt)
- HTTP-only cookies
- Session expiration
- Account lockout after failed attempts

---

**End of Technical Documentation**

# Part 6: Code Examples & Implementation Guide

## Table of Contents
1. [Authentication Implementation](#authentication-implementation)
2. [TRPC Router Examples](#trpc-router-examples)
3. [Database Queries with Drizzle](#database-queries-with-drizzle)
4. [Frontend Component Examples](#frontend-component-examples)
5. [Custom Hooks](#custom-hooks)
6. [Utility Functions](#utility-functions)
7. [Common Patterns](#common-patterns)

---

## Authentication Implementation

### Server-Side Authentication (authRouter.ts)

```typescript
// server/authRouter.ts
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import bcrypt from 'bcrypt';
import { publicProcedure, protectedProcedure, router } from './_core/trpc';
import { users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import { COOKIE_NAME, getSessionCookieOptions } from './_core/cookies';

export const authRouter = router({
  // Login endpoint
  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Find user by email
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password || '');
      if (!isValidPassword) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Check if account is active
      if (!user.isActive) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Account is inactive',
        });
      }

      // Create session token
      const sessionToken = await ctx.sdk.createSession({
        openId: user.openId || user.email,
        name: user.name || user.email,
        expiresInMs: 365 * 24 * 60 * 60 * 1000, // 1 year
      });

      // Set cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      (ctx.res as any).cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: 365 * 24 * 60 * 60 * 1000,
      });

      // Update last signed in
      await ctx.db.update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // Return user data (exclude password)
      const { password: _, ...userData } = user;
      return { user: userData };
    }),

  // Get current user
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }

    const user = await ctx.db.query.users.findFirst({
      where: eq(users.openId, ctx.user.openId),
    });

    if (!user) {
      return null;
    }

    const { password: _, ...userData } = user;
    return userData;
  }),

  // Logout
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    // Clear cookie
    (ctx.res as any).clearCookie(COOKIE_NAME);
    return { success: true };
  }),

  // Register new user
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string().optional(),
      companyId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { email, password, name, companyId } = input;

      // Check if email already exists
      const existingUser = await ctx.db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Email already registered',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const [newUser] = await ctx.db.insert(users).values({
        email,
        password: hashedPassword,
        name: name || null,
        companyId: companyId || null,
        role: 'user',
        isActive: true,
      });

      const { password: _, ...userData } = newUser;
      return { user: userData };
    }),
});
```

---

### Client-Side Authentication Hook (useAuth.ts)

```typescript
// client/src/_core/hooks/useAuth.ts
import { trpc } from '@/lib/trpc';

export function useAuth() {
  const { data: user, isLoading, refetch } = trpc.auth.me.useQuery();
  const loginMutation = trpc.auth.login.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const login = async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ email, password });
    // Store user in localStorage for persistence
    localStorage.setItem('user', JSON.stringify(result.user));
    // Refetch user data
    await refetch();
    return result;
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return {
    user,
    isLoading,
    login,
    logout,
    isAuthenticated: !!user,
  };
}
```

---

### Login Page Component

```typescript
// client/src/pages/Login.tsx
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const result = await login(email, password);
      toast.success('Login successful!');
      
      // Redirect based on role
      if (result.user.role === 'admin') {
        setLocation('/admin');
      } else {
        setLocation('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-teal-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            Welcome to AFAQ Accounting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## TRPC Router Examples

### Reports Router Implementation

```typescript
// server/reportsRouter.ts
import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { chartOfAccounts, journalEntries, journalEntryLines } from '../drizzle/schema';
import { eq, and, lte, sql } from 'drizzle-orm';

export const reportsRouter = router({
  // Trial Balance Report
  trialBalance: protectedProcedure
    .input(z.object({
      asOfDate: z.string(), // YYYY-MM-DD
    }))
    .query(async ({ input, ctx }) => {
      const { asOfDate } = input;
      const companyId = ctx.user.companyId;

      if (!companyId) {
        throw new Error('User not associated with a company');
      }

      // Get all accounts for the company
      const accounts = await ctx.db.query.chartOfAccounts.findMany({
        where: eq(chartOfAccounts.companyId, companyId),
      });

      // Get all posted journal entries up to the date
      const entries = await ctx.db.query.journalEntries.findMany({
        where: and(
          eq(journalEntries.companyId, companyId),
          lte(journalEntries.entryDate, asOfDate),
          eq(journalEntries.status, 'posted')
        ),
        with: {
          lines: true,
        },
      });

      // Calculate balances for each account
      const accountBalances = accounts.map(account => {
        // Start with opening balance
        let debitBalance = account.openingDebit;
        let creditBalance = account.openingCredit;

        // Add transaction amounts
        entries.forEach(entry => {
          entry.lines.forEach(line => {
            if (line.accountId === account.id) {
              debitBalance += line.debit;
              creditBalance += line.credit;
            }
          });
        });

        return {
          code: account.code,
          name: account.name,
          type: account.type,
          debit: debitBalance,
          credit: creditBalance,
        };
      });

      // Calculate totals
      const totalDebit = accountBalances.reduce((sum, acc) => sum + acc.debit, 0);
      const totalCredit = accountBalances.reduce((sum, acc) => sum + acc.credit, 0);
      const difference = Math.abs(totalDebit - totalCredit);
      const isBalanced = difference < 1; // Within 1 cent tolerance

      return {
        asOfDate,
        accounts: accountBalances,
        totals: {
          totalDebit,
          totalCredit,
          difference,
          isBalanced,
        },
      };
    }),

  // Income Statement Report
  incomeStatement: protectedProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const { startDate, endDate } = input;
      const companyId = ctx.user.companyId;

      if (!companyId) {
        throw new Error('User not associated with a company');
      }

      // Get revenue and expense accounts
      const accounts = await ctx.db.query.chartOfAccounts.findMany({
        where: and(
          eq(chartOfAccounts.companyId, companyId),
          sql`${chartOfAccounts.type} IN ('revenue', 'expense')`
        ),
      });

      // Get posted entries for the period
      const entries = await ctx.db.query.journalEntries.findMany({
        where: and(
          eq(journalEntries.companyId, companyId),
          sql`${journalEntries.entryDate} BETWEEN ${startDate} AND ${endDate}`,
          eq(journalEntries.status, 'posted')
        ),
        with: {
          lines: true,
        },
      });

      // Calculate amounts for each account
      const revenue: any[] = [];
      const expenses: any[] = [];

      accounts.forEach(account => {
        let amount = 0;

        entries.forEach(entry => {
          entry.lines.forEach(line => {
            if (line.accountId === account.id) {
              if (account.type === 'revenue') {
                amount += line.credit - line.debit;
              } else {
                amount += line.debit - line.credit;
              }
            }
          });
        });

        if (amount !== 0) {
          const item = {
            code: account.code,
            name: account.name,
            amount,
          };

          if (account.type === 'revenue') {
            revenue.push(item);
          } else {
            expenses.push(item);
          }
        }
      });

      const totalRevenue = revenue.reduce((sum, item) => sum + item.amount, 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
      const netIncome = totalRevenue - totalExpenses;

      return {
        period: { startDate, endDate },
        revenue,
        expenses,
        totals: {
          totalRevenue,
          totalExpenses,
          netIncome,
        },
      };
    }),
});
```

---

## Database Queries with Drizzle

### Basic CRUD Operations

```typescript
// Create
const [newAccount] = await db.insert(chartOfAccounts).values({
  companyId: 1,
  code: '1010',
  name: 'Cash in Hand',
  type: 'asset',
  openingDebit: 100000, // 1000.00 AED in cents
  openingCredit: 0,
});

// Read (single)
const account = await db.query.chartOfAccounts.findFirst({
  where: eq(chartOfAccounts.id, 1),
});

// Read (multiple)
const accounts = await db.query.chartOfAccounts.findMany({
  where: eq(chartOfAccounts.companyId, 1),
});

// Update
await db.update(chartOfAccounts)
  .set({ name: 'Updated Name' })
  .where(eq(chartOfAccounts.id, 1));

// Delete
await db.delete(chartOfAccounts)
  .where(eq(chartOfAccounts.id, 1));
```

---

### Complex Queries with Joins

```typescript
// Get journal entries with lines and account details
const entriesWithDetails = await db.query.journalEntries.findMany({
  where: eq(journalEntries.companyId, companyId),
  with: {
    lines: {
      with: {
        account: true,
      },
    },
  },
});

// Manual join for more control
const result = await db
  .select({
    entryId: journalEntries.id,
    entryNumber: journalEntries.entryNumber,
    entryDate: journalEntries.entryDate,
    accountCode: chartOfAccounts.code,
    accountName: chartOfAccounts.name,
    debit: journalEntryLines.debit,
    credit: journalEntryLines.credit,
  })
  .from(journalEntries)
  .innerJoin(journalEntryLines, eq(journalEntries.id, journalEntryLines.journalEntryId))
  .innerJoin(chartOfAccounts, eq(journalEntryLines.accountId, chartOfAccounts.id))
  .where(eq(journalEntries.companyId, companyId));
```

---

### Aggregations

```typescript
// Count records
const count = await db
  .select({ count: sql<number>`count(*)` })
  .from(chartOfAccounts)
  .where(eq(chartOfAccounts.companyId, companyId));

// Sum amounts
const total = await db
  .select({ 
    totalDebit: sql<number>`SUM(${journalEntryLines.debit})`,
    totalCredit: sql<number>`SUM(${journalEntryLines.credit})`,
  })
  .from(journalEntryLines)
  .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
  .where(eq(journalEntries.companyId, companyId));

// Group by
const accountTotals = await db
  .select({
    accountId: journalEntryLines.accountId,
    totalDebit: sql<number>`SUM(${journalEntryLines.debit})`,
    totalCredit: sql<number>`SUM(${journalEntryLines.credit})`,
  })
  .from(journalEntryLines)
  .groupBy(journalEntryLines.accountId);
```

---

## Frontend Component Examples

### Trial Balance Report Component

```typescript
// client/src/pages/reports/TrialBalance.tsx
import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import DashboardLayout from '@/components/DashboardLayout';

export default function TrialBalance() {
  const [asOfDate, setAsOfDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const { data, isLoading, error, refetch } = trpc.reports.trialBalance.useQuery(
    { asOfDate },
    { enabled: !!asOfDate }
  );

  const formatAmount = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  if (error) {
    return (
      <DashboardLayout>
        <Alert variant="destructive">
          <AlertDescription>
            Error loading trial balance: {error.message}
          </AlertDescription>
        </Alert>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Trial Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  As of Date
                </label>
                <Input
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={() => refetch()}>
                  Generate Report
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : data ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Account Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Debit (AED)</TableHead>
                      <TableHead className="text-right">Credit (AED)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.accounts.map((account) => (
                      <TableRow key={account.code}>
                        <TableCell>{account.code}</TableCell>
                        <TableCell>{account.name}</TableCell>
                        <TableCell className="capitalize">{account.type}</TableCell>
                        <TableCell className="text-right">
                          {account.debit > 0 ? formatAmount(account.debit) : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {account.credit > 0 ? formatAmount(account.credit) : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-bold bg-gray-50">
                      <TableCell colSpan={3}>Total</TableCell>
                      <TableCell className="text-right">
                        {formatAmount(data.totals.totalDebit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatAmount(data.totals.totalCredit)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>

                {data.totals.isBalanced ? (
                  <Alert className="mt-4 bg-green-50 border-green-200">
                    <AlertDescription className="text-green-800">
                      ✓ Trial balance is balanced. Debits equal credits.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert variant="destructive" className="mt-4">
                    <AlertDescription>
                      ⚠ Trial balance is out of balance by {formatAmount(data.totals.difference)} AED
                    </AlertDescription>
                  </Alert>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Select a date and click "Generate Report"
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
```

---

## Utility Functions

### Amount Formatting

```typescript
// lib/utils.ts

/**
 * Convert cents to AED with 2 decimal places
 */
export function formatAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

/**
 * Convert AED to cents
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Format amount with currency symbol
 */
export function formatCurrency(cents: number, currency = 'AED'): string {
  const amount = formatAmount(cents);
  return `${currency} ${amount}`;
}

/**
 * Parse user input to cents
 */
export function parseAmountInput(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, '');
  const amount = parseFloat(cleaned);
  return isNaN(amount) ? 0 : toCents(amount);
}
```

---

### Date Formatting

```typescript
/**
 * Format date to YYYY-MM-DD
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

/**
 * Format date for display
 */
export function formatDisplayDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-AE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Get fiscal year dates
 */
export function getFiscalYear(startMonth: number = 1): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  
  const fiscalYear = month >= startMonth ? year : year - 1;
  
  return {
    startDate: `${fiscalYear}-${String(startMonth).padStart(2, '0')}-01`,
    endDate: `${fiscalYear + 1}-${String(startMonth - 1 || 12).padStart(2, '0')}-31`,
  };
}
```

---

## Common Patterns

### Error Handling Pattern

```typescript
// In TRPC procedures
try {
  const result = await someOperation();
  return result;
} catch (error) {
  console.error('Operation failed:', error);
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Failed to complete operation',
    cause: error,
  });
}

// In React components
const { data, error, isLoading } = trpc.someQuery.useQuery();

if (error) {
  return <Alert variant="destructive">{error.message}</Alert>;
}

if (isLoading) {
  return <Skeleton />;
}

return <YourComponent data={data} />;
```

---

### Form Submission Pattern

```typescript
const mutation = trpc.someRouter.create.useMutation();

const handleSubmit = async (formData: FormData) => {
  try {
    await mutation.mutateAsync(formData, {
      onSuccess: (data) => {
        toast.success('Created successfully!');
        // Invalidate queries to refetch data
        queryClient.invalidateQueries(['someRouter', 'list']);
        // Reset form or navigate
        navigate('/success');
      },
      onError: (error) => {
        toast.error(error.message);
      },
    });
  } catch (error) {
    console.error('Submission failed:', error);
  }
};
```

---

### Protected Route Pattern

```typescript
// App.tsx
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation('/login');
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}

// Usage
<Route path="/dashboard">
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
</Route>
```

---

**This completes the code examples and implementation guide.**

