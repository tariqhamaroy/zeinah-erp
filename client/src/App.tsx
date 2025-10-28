import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import ZeinahHome from "./pages/ZeinahHome";
import CompanyRegistration from "./pages/CompanyRegistration";
import ZeinahClientDashboard from "./pages/ZeinahClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ZeinahChartOfAccounts from "./pages/ZeinahChartOfAccounts";
import ZeinahJournalEntries from "./pages/ZeinahJournalEntries";
import CreateJournalEntry from "./pages/CreateJournalEntry";
import Documents from "./pages/Documents";
import Reports from "./pages/Reports";
import ZeinahFinancialReports from "./pages/ZeinahFinancialReports";
import ZeinahAdvancedReports from "./pages/ZeinahAdvancedReports";
import ZeinahTaxCompliance from "./pages/ZeinahTaxCompliance";
import ZeinahProcurement from "./pages/ZeinahProcurement";
import Login from "./pages/Login";
import ZeinahInventory from "./pages/ZeinahInventory";
import ZeinahPayroll from "./pages/ZeinahPayroll";
import ZeinahAdminDashboard from "./pages/ZeinahAdminDashboard";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={ZeinahHome} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={CompanyRegistration} />
      
      {/* Client routes */}
      <Route path="/dashboard" component={ZeinahClientDashboard} />
      <Route path="/accounts" component={ZeinahChartOfAccounts} />
      <Route path="/journal-entries" component={ZeinahJournalEntries} />
      <Route path="/journal-entries/new" component={CreateJournalEntry} />
      <Route path="/documents" component={Documents} />
      <Route path="/reports" component={ZeinahFinancialReports} />
      <Route path="/financial-reports" component={ZeinahFinancialReports} />
      <Route path="/advanced-reports" component={ZeinahAdvancedReports} />
      <Route path="/tax-compliance" component={ZeinahTaxCompliance} />
      <Route path="/procurement" component={ZeinahProcurement} />
      <Route path="/inventory" component={ZeinahInventory} />
      <Route path="/payroll" component={ZeinahPayroll} />
      <Route path="/admin-dashboard" component={ZeinahAdminDashboard} />
      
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

