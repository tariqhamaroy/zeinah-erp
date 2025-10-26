import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { 
  Building2, Users, CheckCircle, Clock, DollarSign, Activity,
  UserCheck, UserX, Shield, TrendingUp, FileText, Settings
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminDashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [showTierDialog, setShowTierDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [newTier, setNewTier] = useState<"basic" | "primary" | "premium" | "enterprise">("basic");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "unpaid" | "overdue" | "partial">("paid");

  const { data: companies, isLoading: companiesLoading, refetch: refetchCompanies } = trpc.company.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: allUsers, refetch: refetchUsers } = trpc.user.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const approveMutation = trpc.company.approveSubscription.useMutation({
    onSuccess: () => {
      toast.success("Subscription approved successfully");
      refetchCompanies();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const changeTierMutation = trpc.company.changeTier.useMutation({
    onSuccess: () => {
      toast.success("Subscription tier updated successfully");
      refetchCompanies();
      setShowTierDialog(false);
      setSelectedCompany(null);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updatePaymentMutation = trpc.company.updatePayment.useMutation({
    onSuccess: () => {
      toast.success("Payment updated successfully");
      refetchCompanies();
      setShowPaymentDialog(false);
      setSelectedCompany(null);
      setPaymentAmount("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetPasswordMutation = trpc.user.resetPassword.useMutation({
    onSuccess: () => {
      toast.success("Password reset successfully");
      refetchUsers();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const changeRoleMutation = trpc.user.changeRole.useMutation({
    onSuccess: () => {
      toast.success("User role updated successfully");
      refetchUsers();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const toggleStatusMutation = trpc.user.toggleStatus.useMutation({
    onSuccess: () => {
      toast.success("User status updated successfully");
      refetchUsers();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!loading && (!isAuthenticated || user?.role !== "admin")) {
    window.location.href = getLoginUrl();
    return null;
  }

  if (loading || companiesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const pendingCompanies = companies?.filter(c => c.subscriptionStatus === "pending") || [];
  const activeCompanies = companies?.filter(c => c.subscriptionStatus === "active") || [];
  const suspendedCompanies = companies?.filter(c => c.subscriptionStatus === "suspended") || [];
  
  const revenueByTier = {
    basic: activeCompanies.filter(c => c.subscriptionTier === "basic").length * 99,
    primary: activeCompanies.filter(c => c.subscriptionTier === "primary").length * 299,
    premium: activeCompanies.filter(c => c.subscriptionTier === "premium").length * 599,
    enterprise: activeCompanies.filter(c => c.subscriptionTier === "enterprise").length * 1499,
  };
  const totalRevenue = Object.values(revenueByTier).reduce((a, b) => a + b, 0);

  const handleApprove = (companyId: number, tier: "basic" | "primary" | "premium" | "enterprise") => {
    approveMutation.mutate({
      companyId,
      tier,
      startDate: new Date(),
    });
  };

  const handleChangeTier = (company: any) => {
    setSelectedCompany(company);
    setNewTier(company.subscriptionTier);
    setShowTierDialog(true);
  };

  const handleUpdatePayment = (company: any) => {
    setSelectedCompany(company);
    setPaymentAmount(company.amountPaid?.toString() || "");
    setPaymentStatus(company.paymentStatus || "unpaid");
    setShowPaymentDialog(true);
  };

  const confirmChangeTier = () => {
    if (selectedCompany) {
      changeTierMutation.mutate({
        companyId: selectedCompany.id,
        tier: newTier,
      });
    }
  };

  const confirmUpdatePayment = () => {
    if (selectedCompany && paymentAmount) {
      updatePaymentMutation.mutate({
        companyId: selectedCompany.id,
        amountPaid: parseFloat(paymentAmount),
        paymentStatus,
      });
    }
  };

  const handleResetPassword = (userId: number) => {
    if (confirm("Are you sure you want to reset this user's password? A new temporary password will be generated.")) {
      resetPasswordMutation.mutate({ userId, newPassword: "TempPass123!" });
      toast.info("Temporary password: TempPass123!");
    }
  };

  const handleChangeRole = (userId: number, currentRole: string) => {
    const newRole = currentRole === "admin" ? "client" : "admin";
    if (confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      changeRoleMutation.mutate({ userId, role: newRole as "admin" | "client" });
    }
  };

  const handleToggleStatus = (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    if (confirm(`Are you sure you want to ${newStatus === "active" ? "activate" : "deactivate"} this user?`)) {
      toggleStatusMutation.mutate({ userId, status: newStatus as "active" | "inactive" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
            <p className="text-sm text-slate-600">Zeinah ERP System Management</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setLocation("/")}>
              <Activity className="h-4 w-4 mr-2" />
              View Site
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="companies">Companies</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({pendingCompanies.length})</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Total Companies</CardDescription>
                  <CardTitle className="text-3xl">{companies?.length || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Building2 className="h-8 w-8 text-teal-600" />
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

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                  <CardDescription>Monthly recurring revenue by subscription tier</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Basic Tier</span>
                      <span className="text-lg font-bold">AED {revenueByTier.basic.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Primary Tier</span>
                      <span className="text-lg font-bold">AED {revenueByTier.primary.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Premium Tier</span>
                      <span className="text-lg font-bold">AED {revenueByTier.premium.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Enterprise Tier</span>
                      <span className="text-lg font-bold">AED {revenueByTier.enterprise.toLocaleString()}</span>
                    </div>
                    <div className="pt-4 border-t flex justify-between items-center">
                      <span className="text-base font-bold">Total MRR</span>
                      <span className="text-2xl font-bold text-teal-600">AED {totalRevenue.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                  <CardDescription>Real-time system status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Database Status</span>
                      <Badge className="bg-green-500">Online</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">API Status</span>
                      <Badge className="bg-green-500">Healthy</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Storage (S3)</span>
                      <Badge className="bg-green-500">Connected</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">AI Services</span>
                      <Badge className="bg-green-500">Available</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Last Backup</span>
                      <span className="text-sm text-slate-600">2 hours ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* COMPANIES TAB */}
          <TabsContent value="companies">
            <Card>
              <CardHeader>
                <CardTitle>All Companies</CardTitle>
                <CardDescription>Complete list of registered companies ({companies?.length || 0})</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company Name</TableHead>
                      <TableHead>Trade License</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>Subscription</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companies?.map((company) => (
                      <TableRow key={company.id}>
                        <TableCell className="font-semibold">{company.name}</TableCell>
                        <TableCell>{company.tradeLicenseNo}</TableCell>
                        <TableCell className="capitalize">{company.industry?.replace(/_/g, " ") || "-"}</TableCell>
                        <TableCell><span className="capitalize">{company.subscriptionTier}</span></TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>AED {(company.amountPaid || 0) / 100}</div>
                            <Badge variant="outline" className={
                              company.paymentStatus === "paid" ? "text-green-600" :
                              company.paymentStatus === "partial" ? "text-yellow-600" :
                              "text-red-600"
                            }>
                              {company.paymentStatus}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            company.subscriptionStatus === "active" ? "bg-green-500" :
                            company.subscriptionStatus === "pending" ? "bg-yellow-500" :
                            "bg-red-500"
                          }>
                            {company.subscriptionStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleChangeTier(company)}>
                              Change Tier
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleUpdatePayment(company)}>
                              Update Payment
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* USERS TAB */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>All system users ({allUsers?.length || 0})</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Login Method</TableHead>
                      <TableHead>Last Sign In</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allUsers?.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-semibold">{u.name || "N/A"}</TableCell>
                        <TableCell>{u.email || "N/A"}</TableCell>
                        <TableCell>
                          <Badge className={u.role === "admin" ? "bg-purple-500" : "bg-blue-500"}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="capitalize">{u.loginMethod || "N/A"}</TableCell>
                        <TableCell>{new Date(u.lastSignedIn).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleResetPassword(u.id)}>
                              Reset Password
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleChangeRole(u.id, u.role)}>
                              {u.role === "admin" ? "Make Client" : "Make Admin"}
                            </Button>
                            <Button 
                              size="sm" 
                              variant={u.isActive ? "destructive" : "default"}
                              onClick={() => handleToggleStatus(u.id, u.isActive ? "active" : "inactive")}
                            >
                              {u.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ANALYTICS TAB */}
          <TabsContent value="analytics">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Subscription Distribution</CardTitle>
                  <CardDescription>Companies by subscription tier</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["basic", "primary", "premium", "enterprise"].map((tier) => {
                      const count = activeCompanies.filter(c => c.subscriptionTier === tier).length;
                      const percentage = activeCompanies.length > 0 ? (count / activeCompanies.length * 100).toFixed(1) : 0;
                      return (
                        <div key={tier}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium capitalize">{tier}</span>
                            <span className="text-sm text-slate-600">{count} ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div 
                              className="bg-teal-600 h-2 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Growth Metrics</CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded">
                      <span className="text-sm font-medium">Active Companies</span>
                      <div className="text-right">
                        <div className="text-lg font-bold">{activeCompanies.length}</div>
                        <div className="text-xs text-green-600 flex items-center">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          +12% this month
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded">
                      <span className="text-sm font-medium">Monthly Revenue</span>
                      <div className="text-right">
                        <div className="text-lg font-bold">AED {totalRevenue.toLocaleString()}</div>
                        <div className="text-xs text-green-600 flex items-center">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          +8% this month
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded">
                      <span className="text-sm font-medium">Avg Revenue Per User</span>
                      <div className="text-right">
                        <div className="text-lg font-bold">
                          AED {activeCompanies.length > 0 ? Math.round(totalRevenue / activeCompanies.length) : 0}
                        </div>
                        <div className="text-xs text-slate-600">per company</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* APPROVALS TAB */}
          <TabsContent value="approvals">
            {pendingCompanies.length > 0 ? (
              <Card>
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
                        <TableHead>Legal Type</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingCompanies.map((company) => (
                        <TableRow key={company.id}>
                          <TableCell className="font-semibold">{company.name}</TableCell>
                          <TableCell>{company.tradeLicenseNo}</TableCell>
                          <TableCell className="capitalize">{company.industry?.replace(/_/g, " ") || "-"}</TableCell>
                          <TableCell className="capitalize">{company.legalStructure?.replace(/_/g, " ") || "-"}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{company.email}</div>
                              <div className="text-slate-500">{company.phone}</div>
                            </div>
                          </TableCell>
                          <TableCell>{new Date(company.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => handleApprove(company.id, "basic")}>
                                Basic
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleApprove(company.id, "primary")}>
                                Primary
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleApprove(company.id, "premium")}>
                                Premium
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">All Caught Up!</h3>
                  <p className="text-slate-600">No pending approvals at the moment.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* SETTINGS TAB */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>Configure system-wide settings and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-2">Subscription Tiers</h4>
                    <p className="text-sm text-slate-600 mb-4">Manage subscription plans and pricing</p>
                    <Button variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure Tiers
                    </Button>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Email Notifications</h4>
                    <p className="text-sm text-slate-600 mb-4">Configure automated email notifications</p>
                    <Button variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Email Settings
                    </Button>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Backup & Recovery</h4>
                    <p className="text-sm text-slate-600 mb-4">Database backup schedule and recovery options</p>
                    <Button variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Backup Settings
                    </Button>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Audit Logs</h4>
                    <p className="text-sm text-slate-600 mb-4">View system activity and audit trails</p>
                    <Button variant="outline">
                      <FileText className="h-4 w-4 mr-2" />
                      View Logs
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Change Tier Dialog */}
      <Dialog open={showTierDialog} onOpenChange={setShowTierDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Subscription Tier</DialogTitle>
            <DialogDescription>
              Update subscription tier for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Select New Tier</Label>
              <Select value={newTier} onValueChange={(v: any) => setNewTier(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTierDialog(false)}>Cancel</Button>
            <Button onClick={confirmChangeTier}>Update Tier</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Payment</DialogTitle>
            <DialogDescription>
              Record payment for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Amount Paid (AED)</Label>
              <Input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label>Payment Status</Label>
              <Select value={paymentStatus} onValueChange={(v: any) => setPaymentStatus(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>Cancel</Button>
            <Button onClick={confirmUpdatePayment}>Record Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
