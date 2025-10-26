import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Building2, Users, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: companies, isLoading, refetch } = trpc.company.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: allUsers } = trpc.user.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const approveMutation = trpc.company.approveSubscription.useMutation({
    onSuccess: () => {
      toast.success("Subscription approved successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!loading && (!isAuthenticated || user?.role !== "admin")) {
    window.location.href = getLoginUrl();
    return null;
  }

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const pendingCompanies = companies?.filter(c => c.subscriptionStatus === "pending") || [];
  const activeCompanies = companies?.filter(c => c.subscriptionStatus === "active") || [];

  const handleApprove = (companyId: number, tier: "basic" | "primary" | "premium" | "enterprise") => {
    approveMutation.mutate({
      companyId,
      tier,
      startDate: new Date(),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-600">System management and oversight</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setLocation("/")}>Home</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Companies</CardDescription>
              <CardTitle className="text-3xl">{companies?.length || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <Building2 className="h-8 w-8 text-blue-600" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active Subscriptions</CardDescription>
              <CardTitle className="text-3xl text-green-600">{activeCompanies.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Approvals</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{pendingCompanies.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <Clock className="h-8 w-8 text-yellow-600" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Users</CardDescription>
              <CardTitle className="text-3xl">{allUsers?.length || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <Users className="h-8 w-8 text-purple-600" />
            </CardContent>
          </Card>
        </div>

        {pendingCompanies.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Pending Subscription Approvals</CardTitle>
              <CardDescription>Review and approve new company registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company Name</TableHead>
                    <TableHead>Trade License</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Registered Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingCompanies.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-semibold">{company.name}</TableCell>
                      <TableCell>{company.tradeLicenseNo}</TableCell>
                      <TableCell>{company.industry || "-"}</TableCell>
                      <TableCell>{new Date(company.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(company.id, "basic")}>
                            Approve (Basic)
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleApprove(company.id, "primary")}>
                            Primary
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>All Companies</CardTitle>
            <CardDescription>Complete list of registered companies</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Trade License</TableHead>
                  <TableHead>Subscription Tier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies?.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell className="font-semibold">{company.name}</TableCell>
                    <TableCell>{company.tradeLicenseNo}</TableCell>
                    <TableCell><span className="capitalize">{company.subscriptionTier}</span></TableCell>
                    <TableCell>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                        company.subscriptionStatus === "active" ? "bg-green-100 text-green-800" :
                        company.subscriptionStatus === "pending" ? "bg-yellow-100 text-yellow-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {company.subscriptionStatus}
                      </span>
                    </TableCell>
                    <TableCell>{new Date(company.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
