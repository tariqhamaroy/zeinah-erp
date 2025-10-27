/**
 * Standard Account Types for AFAQ Accounting System
 * These values MUST be used in Excel imports and throughout the system
 */

export const ACCOUNT_TYPES = {
  // Asset Types
  CASH: "Cash",
  BANK: "Bank",
  ACCOUNTS_RECEIVABLE: "Accounts Receivable",
  OTHER_CURRENT_ASSET: "Other Current Asset",
  FIXED_ASSET: "Fixed Asset",
  OTHER_ASSET: "Other Asset",
  
  // Liability Types
  ACCOUNTS_PAYABLE: "Accounts Payable",
  CREDIT_CARD: "Credit Card",
  OTHER_CURRENT_LIABILITY: "Other Current Liability",
  LONG_TERM_LIABILITY: "Long-term Liability",
  OTHER_LIABILITY: "Other Liability",
  
  // Equity Types
  EQUITY: "Equity",
  RETAINED_EARNINGS: "Retained Earnings",
  
  // Revenue Types
  REVENUE: "Revenue",
  OTHER_INCOME: "Other Income",
  
  // Expense Types
  OPERATING_EXPENSE: "Operating Expense",
  ADMINISTRATIVE_EXPENSE: "Administrative Expense",
  SELLING_EXPENSE: "Selling Expense",
  FINANCIAL_EXPENSE: "Financial Expense",
  OTHER_EXPENSE: "Other Expense",
  COST_OF_SALES: "Cost of Sales",
} as const;

export type AccountType = typeof ACCOUNT_TYPES[keyof typeof ACCOUNT_TYPES];

// Grouped by category for dropdowns
export const ACCOUNT_TYPES_BY_CATEGORY = {
  asset: [
    ACCOUNT_TYPES.CASH,
    ACCOUNT_TYPES.BANK,
    ACCOUNT_TYPES.ACCOUNTS_RECEIVABLE,
    ACCOUNT_TYPES.OTHER_CURRENT_ASSET,
    ACCOUNT_TYPES.FIXED_ASSET,
    ACCOUNT_TYPES.OTHER_ASSET,
  ],
  liability: [
    ACCOUNT_TYPES.ACCOUNTS_PAYABLE,
    ACCOUNT_TYPES.CREDIT_CARD,
    ACCOUNT_TYPES.OTHER_CURRENT_LIABILITY,
    ACCOUNT_TYPES.LONG_TERM_LIABILITY,
    ACCOUNT_TYPES.OTHER_LIABILITY,
  ],
  equity: [
    ACCOUNT_TYPES.EQUITY,
    ACCOUNT_TYPES.RETAINED_EARNINGS,
  ],
  revenue: [
    ACCOUNT_TYPES.REVENUE,
    ACCOUNT_TYPES.OTHER_INCOME,
  ],
  expense: [
    ACCOUNT_TYPES.OPERATING_EXPENSE,
    ACCOUNT_TYPES.ADMINISTRATIVE_EXPENSE,
    ACCOUNT_TYPES.SELLING_EXPENSE,
    ACCOUNT_TYPES.FINANCIAL_EXPENSE,
    ACCOUNT_TYPES.OTHER_EXPENSE,
  ],
  cost_of_sales: [
    ACCOUNT_TYPES.COST_OF_SALES,
  ],
};

// For Balance Sheet classification
export const CURRENT_ASSET_TYPES = [
  ACCOUNT_TYPES.CASH,
  ACCOUNT_TYPES.BANK,
  ACCOUNT_TYPES.ACCOUNTS_RECEIVABLE,
  ACCOUNT_TYPES.OTHER_CURRENT_ASSET,
];

export const FIXED_ASSET_TYPES = [
  ACCOUNT_TYPES.FIXED_ASSET,
];

export const CURRENT_LIABILITY_TYPES = [
  ACCOUNT_TYPES.ACCOUNTS_PAYABLE,
  ACCOUNT_TYPES.CREDIT_CARD,
  ACCOUNT_TYPES.OTHER_CURRENT_LIABILITY,
];

export const LONG_TERM_LIABILITY_TYPES = [
  ACCOUNT_TYPES.LONG_TERM_LIABILITY,
];

// For Income Statement classification
export const OPERATING_EXPENSE_TYPES = [
  ACCOUNT_TYPES.OPERATING_EXPENSE,
];

export const ADMINISTRATIVE_EXPENSE_TYPES = [
  ACCOUNT_TYPES.ADMINISTRATIVE_EXPENSE,
];

export const SELLING_EXPENSE_TYPES = [
  ACCOUNT_TYPES.SELLING_EXPENSE,
];

export const FINANCIAL_EXPENSE_TYPES = [
  ACCOUNT_TYPES.FINANCIAL_EXPENSE,
];

