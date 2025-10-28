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

