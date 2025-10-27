import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { 
  Building2, 
  FileText, 
  Upload, 
  TrendingUp, 
  AlertCircle,
  Clock,
  LogOut
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useEffect, useRef } from "react";

export default function ClientDashboard() {
  const { user, isAuthenticated, loading, refresh } = useAuth();
  const hasRefetched = useRef(false);
  
  // Auto-refetch user data if companyId is missing (fixes stale session cache)
  // Only refetch once to avoid infinite loop
  useEffect(() => {
    if (isAuthenticated && user && !user.companyId && !loading && !hasRefetched.current) {
      console.log('[ClientDashboard] CompanyId missing, refetching user data...');
      hasRefetched.current = true;
      refresh();
    }
  }, [isAuthenticated, user, loading, refresh]);
  
  console.log('[ClientDashboard] Render:', { user, isAuthenticated, loading });
  console.log('[ClientDashboard] User companyId:', user?.companyId, 'Type:', typeof user?.companyId);
  const [, setLocation] = useLocation();

  const { data: company, isLoading: companyLoading, error: companyError } = trpc.company.getMy.useQuery(undefined, {
    enabled: isAuthenticated && !!user?.companyId,
    retry: false,
  });
  
  // Log company query results
  useEffect(() => {
    if (companyError) {
      console.error('[ClientDashboard] Company query error:', companyError);
    }
    if (company) {
      console.log('[ClientDashboard] Company loaded:', company);
    }
  }, [company, companyError]);
  
  console.log('[ClientDashboard] Company query state:', { companyLoading, companyError, hasCompanyId: !!user?.companyId });

  const { data: accounts } = trpc.chartOfAccounts.list.useQuery(undefined, {
    enabled: isAuthenticated && !!user?.companyId,
  });

  const { data: journalEntries } = trpc.journalEntry.list.useQuery(
    { limit: 10 },
    { enabled: isAuthenticated && !!user?.companyId }
  );

  if (!loading && !isAuthenticated) {
    console.log('[ClientDashboard] Not authenticated, redirecting to login');
    window.location.href = "/login";
    return null;
  }

  if (!loading && isAuthenticated && !user?.companyId) {
    console.log('[ClientDashboard] No company linked for user:', user);
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Company Linked</CardTitle>
            <CardDescription>
              Your account is not linked to any company. Please contact your administrator.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} className="w-full">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading || companyLoading) {
    console.log('[ClientDashboard] Loading...', { loading, companyLoading, companyError });
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const subscriptionStatusColor = {
    pending: "bg-yellow-100 text-yellow-800",
    active: "bg-green-100 text-green-800",
    suspended: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-800",
  };

  const quickActions = [
    {
      title: "Chart of Accounts",
      description: "Manage your account structure",
      icon: Building2,
      href: "/accounts",
      color: "text-blue-600",
    },
    {
      title: "Journal Entries",
      description: "Create and view entries",
      icon: FileText,
      href: "/journal-entries",
      color: "text-green-600",
    },
    {
      title: "Upload Documents",
      description: "AI-powered processing",
      icon: Upload,
      href: "/documents",
      color: "text-purple-600",
    },
    {
      title: "Financial Reports",
      description: "View IFRS reports",
      icon: TrendingUp,
      href: "/reports",
      color: "text-orange-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-600">Welcome back, {user?.name || "User"}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setLocation("/")}>Home</Button>
            <Button variant="outline" onClick={async () => {
              // Clear JWT token from localStorage
              localStorage.removeItem('authToken');
              // Call logout API
              await fetch('/api/trpc/auth.logout', { method: 'POST', credentials: 'include' });
              // Redirect to homepage
              window.location.href = '/';
            }}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {company?.subscriptionStatus === "pending" && (
          <Alert className="mb-6 bg-yellow-50 border-yellow-200">
            <Clock className="h-4 w-4 text-yellow-600" />
            <AlertTitle className="text-yellow-800">Pending Approval</AlertTitle>
            <AlertDescription className="text-yellow-700">
              Your subscription is pending admin approval.
            </AlertDescription>
          </Alert>
        )}

        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{company?.name}</CardTitle>
                <CardDescription>Trade License: {company?.tradeLicenseNo}</CardDescription>
              </div>
              <div className="text-right">
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${subscriptionStatusColor[company?.subscriptionStatus || "pending"]}`}>
                  {company?.subscriptionStatus?.toUpperCase()}
                </span>
                <p className="text-sm text-slate-600 mt-2">
                  Plan: <span className="font-semibold">{company?.subscriptionTier?.toUpperCase()}</span>
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Accounts</CardDescription>
              <CardTitle className="text-3xl">{accounts?.length || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">Chart of Accounts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Journal Entries</CardDescription>
              <CardTitle className="text-3xl">{journalEntries?.length || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">Recent entries</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Documents</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">Uploaded this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>VAT Period</CardDescription>
              <CardTitle className="text-2xl">{company?.vatPeriod?.toUpperCase()}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">Filing frequency</p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Card key={action.href} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation(action.href)}>
                <CardHeader>
                  <action.icon className={`h-10 w-10 ${action.color} mb-2`} />
                  <CardTitle className="text-lg">{action.title}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Journal Entries</CardTitle>
            <CardDescription>Your latest accounting transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {journalEntries && journalEntries.length > 0 ? (
              <div className="space-y-3">
                {journalEntries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{entry.entryNumber}</p>
                      <p className="text-sm text-slate-600">{entry.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {new Date(entry.entryDate).toLocaleDateString()}
                      </p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${entry.status === "posted" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                        {entry.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 mb-4">No journal entries yet</p>
                <Button onClick={() => setLocation("/journal-entries/new")}>Create Your First Entry</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
