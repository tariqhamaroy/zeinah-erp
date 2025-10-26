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
import TaxCompliance from "@/pages/TaxCompliance";
import SalesInvoices from "./pages/SalesInvoices";
import CashReceipts from "./pages/CashReceipts";
import CashPayments from "./pages/CashPayments";
import Procurement from "./pages/Procurement";
import Inventory from "./pages/Inventory";
import Payroll from "./pages/Payroll";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={CompanyRegistration} />
      
      {/* Client routes */}
      <Route path="/dashboard" component={ClientDashboard} />
      <Route path="/accounts" component={ChartOfAccounts} />
      <Route path="/journal-entries" component={JournalEntries} />
      <Route path="/journal-entries/new" component={CreateJournalEntry} />
      <Route path="/documents" component={Documents} />
      <Route path="/reports" component={Reports} />
      <Route path="/tax-compliance" component={TaxCompliance} />
      <Route path="/sales-invoices" component={SalesInvoices} />
      <Route path="/cash-receipts" component={CashReceipts} />
      <Route path="/cash-payments" component={CashPayments} />
      <Route path="/procurement" component={Procurement} />
      <Route path="/inventory" component={Inventory} />
      <Route path="/payroll" component={Payroll} />
      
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

