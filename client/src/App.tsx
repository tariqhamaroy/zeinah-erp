import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import CompanyRegistration from "./pages/CompanyRegistration";
import Login from "./pages/Login";
import ClientDashboard from "./pages/ClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ChartOfAccounts from "./pages/ChartOfAccounts";
import JournalEntries from "./pages/JournalEntries";
import CreateJournalEntry from "./pages/CreateJournalEntry";
import Documents from "./pages/Documents";
import Reports from "@/pages/Reports";
import TrialBalance from "@/pages/reports/TrialBalance";
import IncomeStatement from "@/pages/reports/IncomeStatement";
import BalanceSheet from "@/pages/reports/BalanceSheet";
import CashFlow from "@/pages/reports/CashFlow";
import EquityStatement from "@/pages/reports/EquityStatement";
import TaxCompliance from "@/pages/TaxCompliance";
import VATReport from "@/pages/VATReport";
import CorporateTaxReport from "./pages/CorporateTaxReport";
import FinancialRatios from "./pages/FinancialRatios";
import SalesInvoices from "./pages/SalesInvoices";
import CashReceipts from "./pages/CashReceipts";
import CashPayments from "./pages/CashPayments";
import Procurement from "./pages/Procurement";
import Inventory from "./pages/Inventory";
import Payroll from "./pages/Payroll";
import AccountsReceivable from "./pages/AccountsReceivable";
import BankReconciliation from "./pages/BankReconciliation";
import VendorReconciliation from "./pages/VendorReconciliation";
import AIDocumentUpload from "./pages/AIDocumentUpload";
import DashboardLayout from "./components/DashboardLayout";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={CompanyRegistration} />
      
      {/* Client routes - wrapped with DashboardLayout for tier-based navigation */}
      <Route path="/dashboard">
        <DashboardLayout><ClientDashboard /></DashboardLayout>
      </Route>
      <Route path="/accounts">
        <DashboardLayout><ChartOfAccounts /></DashboardLayout>
      </Route>
      <Route path="/journal-entries" nest>
        <Route path="/">
          <DashboardLayout><JournalEntries /></DashboardLayout>
        </Route>
        <Route path="/new">
          <DashboardLayout><CreateJournalEntry /></DashboardLayout>
        </Route>
      </Route>
      <Route path="/documents">
        <DashboardLayout><Documents /></DashboardLayout>
      </Route>
      <Route path="/ai-document-upload">
        <DashboardLayout><AIDocumentUpload /></DashboardLayout>
      </Route>
      <Route path="/reports" nest>
        <Route path="/">
          <DashboardLayout><Reports /></DashboardLayout>
        </Route>
        <Route path="/trial-balance">
          <DashboardLayout><TrialBalance /></DashboardLayout>
        </Route>
        <Route path="/income-statement">
          <DashboardLayout><IncomeStatement /></DashboardLayout>
        </Route>
        <Route path="/balance-sheet">
          <DashboardLayout><BalanceSheet /></DashboardLayout>
        </Route>
        <Route path="/cash-flow">
          <DashboardLayout><CashFlow /></DashboardLayout>
        </Route>
        <Route path="/equity-statement">
          <DashboardLayout><EquityStatement /></DashboardLayout>
        </Route>
      </Route>
      <Route path="/tax-compliance">
        <DashboardLayout><TaxCompliance /></DashboardLayout>
      </Route>
      <Route path="/vat-report">
        <DashboardLayout><VATReport /></DashboardLayout>
      </Route>
      <Route path="/corporate-tax">
        <DashboardLayout><CorporateTaxReport /></DashboardLayout>
      </Route>
      <Route path="/financial-ratios">
        <DashboardLayout><FinancialRatios /></DashboardLayout>
      </Route>
      <Route path="/sales-invoices">
        <DashboardLayout><SalesInvoices /></DashboardLayout>
      </Route>
      <Route path="/cash-receipts">
        <DashboardLayout><CashReceipts /></DashboardLayout>
      </Route>
      <Route path="/cash-payments">
        <DashboardLayout><CashPayments /></DashboardLayout>
      </Route>
      <Route path="/procurement">
        <DashboardLayout><Procurement /></DashboardLayout>
      </Route>
      <Route path="/inventory">
        <DashboardLayout><Inventory /></DashboardLayout>
      </Route>
      <Route path="/payroll">
        <DashboardLayout><Payroll /></DashboardLayout>
      </Route>
      <Route path="/accounts-receivable">
        <DashboardLayout><AccountsReceivable /></DashboardLayout>
      </Route>
      <Route path="/bank-reconciliation">
        <DashboardLayout><BankReconciliation /></DashboardLayout>
      </Route>
      <Route path="/vendor-reconciliation">
        <DashboardLayout><VendorReconciliation /></DashboardLayout>
      </Route>
      
      {/* Admin routes */}
      <Route path="/admin" component={AdminDashboard} />
      
      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

