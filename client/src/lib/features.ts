import {
  LayoutDashboard,
  FileText,
  TrendingUp,
  Upload,
  Receipt,
  CreditCard,
  Users,
  Package,
  Building2,
  BarChart3,
  Calculator,
  FileSpreadsheet,
  Wallet,
  type LucideIcon
} from "lucide-react";

export type SubscriptionTier = "basic" | "primary" | "premium" | "enterprise";

export interface Feature {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  minTier: SubscriptionTier;
  description: string;
}

const tierHierarchy: Record<SubscriptionTier, number> = {
  basic: 1,
  primary: 2,
  premium: 3,
  enterprise: 4,
};

export function hasAccess(userTier: SubscriptionTier | undefined, requiredTier: SubscriptionTier): boolean {
  if (!userTier) return false;
  return tierHierarchy[userTier] >= tierHierarchy[requiredTier];
}

export const features: Feature[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    minTier: "basic",
    description: "Overview of your financial data"
  },
  {
    id: "chart-of-accounts",
    label: "Chart of Accounts",
    path: "/accounts",
    icon: Building2,
    minTier: "basic",
    description: "Manage your account structure"
  },
  {
    id: "journal-entries",
    label: "Journal Entries",
    path: "/journal-entries",
    icon: FileText,
    minTier: "basic",
    description: "Create and manage journal entries"
  },
  {
    id: "trial-balance",
    label: "Trial Balance",
    path: "/reports?tab=trial_balance",
    icon: Calculator,
    minTier: "basic",
    description: "View trial balance report"
  },
  {
    id: "income-statement",
    label: "Income Statement",
    path: "/reports?tab=income_statement",
    icon: TrendingUp,
    minTier: "basic",
    description: "Profit and loss statement"
  },
  {
    id: "balance-sheet",
    label: "Balance Sheet",
    path: "/reports?tab=balance_sheet",
    icon: FileSpreadsheet,
    minTier: "basic",
    description: "Assets, liabilities, and equity"
  },
  {
    id: "equity-statement",
    label: "Equity Statement",
    path: "/reports?tab=equity_statement",
    icon: Wallet,
    minTier: "primary",
    description: "Changes in equity"
  },
  {
    id: "cash-flow",
    label: "Cash Flow Statement",
    path: "/reports?tab=cash_flow",
    icon: TrendingUp,
    minTier: "primary",
    description: "Cash inflows and outflows"
  },
  {
    id: "vat-report",
    label: "VAT Report",
    path: "/vat-report",
    icon: Receipt,
    minTier: "primary",
    description: "UAE FTA VAT reporting"
  },
  {
    id: "corporate-tax",
    label: "Corporate Tax Report",
    path: "/corporate-tax",
    icon: FileText,
    minTier: "primary",
    description: "Corporate tax compliance"
  },
  {
    id: "cash-receipts",
    label: "Cash Receipts",
    path: "/cash-receipts",
    icon: CreditCard,
    minTier: "premium",
    description: "Record cash inflows"
  },
  {
    id: "cash-payments",
    label: "Cash Payments",
    path: "/cash-payments",
    icon: CreditCard,
    minTier: "premium",
    description: "Record cash outflows"
  },
  {
    id: "financial-ratios",
    label: "Financial Ratios",
    path: "/financial-ratios",
    icon: BarChart3,
    minTier: "premium",
    description: "ROI, ROE, ROA analysis"
  },
  {
    id: "payroll",
    label: "Payroll Services",
    path: "/payroll",
    icon: Users,
    minTier: "premium",
    description: "Employee payroll management"
  },
  {
    id: "procurement",
    label: "Procurement",
    path: "/procurement",
    icon: Package,
    minTier: "enterprise",
    description: "Purchase order management"
  },
  {
    id: "bank-reconciliation",
    label: "Bank Reconciliation",
    path: "/bank-reconciliation",
    icon: Building2,
    minTier: "enterprise",
    description: "Reconcile bank statements"
  },
  {
    id: "vendor-reconciliation",
    label: "Vendor Reconciliation",
    path: "/vendor-reconciliation",
    icon: Users,
    minTier: "enterprise",
    description: "Reconcile vendor accounts"
  },
  {
    id: "accounts-receivable",
    label: "Accounts Receivable",
    path: "/accounts-receivable",
    icon: Receipt,
    minTier: "enterprise",
    description: "Manage customer invoices"
  },
  {
    id: "documents",
    label: "Document Upload",
    path: "/documents",
    icon: Upload,
    minTier: "basic",
    description: "Upload and manage documents"
  },
  {
    id: "ai-document-upload",
    label: "AI Document Processing",
    path: "/ai-document-upload",
    icon: Upload,
    minTier: "primary",
    description: "AI-powered automatic journal entry generation"
  },
];

export function getAvailableFeatures(userTier: SubscriptionTier | undefined): Feature[] {
  if (!userTier) return [];
  return features.filter(feature => hasAccess(userTier, feature.minTier));
}

export function getFeaturesByTier(tier: SubscriptionTier): Feature[] {
  return features.filter(feature => hasAccess(tier, feature.minTier));
}

