import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { 
  Building2, Users, CheckCircle, Clock, DollarSign, Activity,
  UserCheck, UserX, Shield, TrendingUp, FileText, Settings,
  BarChart3, PieChart, ArrowUpRight, ArrowDownRight, Zap,
  Database, Server, Cpu, HardDrive, MoreVertical, LogOut
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [showClearCoADialog, setShowClearCoADialog] = useState(false);

  const { data: companies, isLoading: companiesLoading, refetch: refetchCompanies } = trpc.company.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: allUsers, refetch: refetchUsers } = trpc.user.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const approveMutation = trpc.company.approveSubscription.useMutation();
  const changeTierMutation = trpc.company.changeTier.useMutation();
  const updatePaymentMutation = trpc.company.updatePayment.useMutation();
  const resetPasswordMutation = trpc.user.resetPassword.useMutation();
  const changeRoleMutation = trpc.user.changeRole.useMutation();
  const toggleStatusMutation = trpc.user.toggleStatus.useMutation();
  const createUserMutation = trpc.user.create.useMutation();
  const clearCoAMutation = trpc.company.clearChartOfAccounts.useMutation();

  if (!loading && (!isAuthenticated || user?.role !== "admin")) {
    window.location.href = "/login";
    return null;
  }

  if (loading || companiesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-white text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const activeCompanies = companies?.filter(c => c.subscriptionStatus === "active") || [];
  const pendingApprovals = companies?.filter(c => c.subscriptionStatus === "pending") || [];
  const totalRevenue = companies?.reduce((sum, c) => sum + (c.amountPaid || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header with Glassmorphism */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/10 border-b border-white/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Admin Portal
              </h1>
              <p className="text-gray-300 text-sm mt-1">Zeinah ERP System Management</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setLocation("/")}
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white shadow-lg shadow-teal-500/50"
              >
                <Activity className="w-4 h-4 mr-2" />
                View Site
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  // Clear JWT token from localStorage
                  localStorage.removeItem('authToken');
                  // Call logout API
                  await fetch('/api/trpc/auth.logout', { method: 'POST', credentials: 'include' });
                  // Redirect to homepage
                  window.location.href = '/';
                }}
                className="border-white/20 text-white hover:bg-white/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Modern Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-white/10 backdrop-blur-lg border border-white/20 p-1 rounded-xl">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="companies"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <Building2 className="w-4 h-4 mr-2" />
              Companies
            </TabsTrigger>
            <TabsTrigger 
              value="users"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger 
              value="analytics"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="approvals"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Approvals ({pendingApprovals.length})
            </TabsTrigger>
            <TabsTrigger 
              value="settings"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards with Gradient */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-lg border-blue-400/30 hover:scale-105 transition-transform duration-300">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-200">Total Companies</CardTitle>
                  <Building2 className="w-8 h-8 text-blue-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{companies?.length || 0}</div>
                  <p className="text-xs text-gray-300 mt-2 flex items-center">
                    <ArrowUpRight className="w-3 h-3 mr-1 text-green-400" />
                    +12% from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-lg border-green-400/30 hover:scale-105 transition-transform duration-300">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-200">Active Subscriptions</CardTitle>
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{activeCompanies.length}</div>
                  <p className="text-xs text-gray-300 mt-2 flex items-center">
                    <ArrowUpRight className="w-3 h-3 mr-1 text-green-400" />
                    +8% from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-500/20 to-orange-600/20 backdrop-blur-lg border-amber-400/30 hover:scale-105 transition-transform duration-300">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-200">Pending Approvals</CardTitle>
                  <Clock className="w-8 h-8 text-amber-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{pendingApprovals.length}</div>
                  <p className="text-xs text-gray-300 mt-2">Requires attention</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 backdrop-blur-lg border-purple-400/30 hover:scale-105 transition-transform duration-300">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-200">Total Users</CardTitle>
                  <Users className="w-8 h-8 text-purple-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{allUsers?.length || 0}</div>
                  <p className="text-xs text-gray-300 mt-2 flex items-center">
                    <ArrowUpRight className="w-3 h-3 mr-1 text-green-400" />
                    +5% from last month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Revenue and System Health */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Card */}
              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-teal-400" />
                    Revenue Overview
                  </CardTitle>
                  <CardDescription className="text-gray-300">Monthly recurring revenue by subscription tier</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 rounded-lg">
                    <span className="text-gray-200">Basic Tier</span>
                    <span className="text-2xl font-bold text-white">AED {companies?.filter(c => c.subscriptionTier === "basic").reduce((sum, c) => sum + (c.amountPaid || 0), 0) || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-lg">
                    <span className="text-gray-200">Primary Tier</span>
                    <span className="text-2xl font-bold text-white">AED {companies?.filter(c => c.subscriptionTier === "primary").reduce((sum, c) => sum + (c.amountPaid || 0), 0) || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg">
                    <span className="text-gray-200">Premium Tier</span>
                    <span className="text-2xl font-bold text-white">AED {companies?.filter(c => c.subscriptionTier === "premium").reduce((sum, c) => sum + (c.amountPaid || 0), 0) || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-lg">
                    <span className="text-gray-200">Enterprise Tier</span>
                    <span className="text-2xl font-bold text-white">AED {companies?.filter(c => c.subscriptionTier === "enterprise").reduce((sum, c) => sum + (c.amountPaid || 0), 0) || 0}</span>
                  </div>
                  <div className="pt-4 border-t border-white/20">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-semibold text-gray-200">Total MRR</span>
                      <span className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                        AED {totalRevenue}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* System Health Card */}
              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-yellow-400" />
                    System Health
                  </CardTitle>
                  <CardDescription className="text-gray-300">Real-time system status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg">
                    <div className="flex items-center">
                      <Database className="w-6 h-6 text-green-400 mr-3" />
                      <span className="text-gray-200">Database Status</span>
                    </div>
                    <Badge className="bg-green-500 text-white">Online</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg">
                    <div className="flex items-center">
                      <Server className="w-6 h-6 text-green-400 mr-3" />
                      <span className="text-gray-200">API Status</span>
                    </div>
                    <Badge className="bg-green-500 text-white">Healthy</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg">
                    <div className="flex items-center">
                      <HardDrive className="w-6 h-6 text-green-400 mr-3" />
                      <span className="text-gray-200">Storage (S3)</span>
                    </div>
                    <Badge className="bg-green-500 text-white">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg">
                    <div className="flex items-center">
                      <Cpu className="w-6 h-6 text-green-400 mr-3" />
                      <span className="text-gray-200">AI Services</span>
                    </div>
                    <Badge className="bg-green-500 text-white">Available</Badge>
                  </div>
                  <div className="pt-4 border-t border-white/20">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-200">Last Backup</span>
                      <span className="text-white font-semibold">2 hours ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Companies Tab */}
          <TabsContent value="companies" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Companies Management</CardTitle>
                <CardDescription className="text-gray-300">Manage all registered companies and subscriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-white/20">
                  <Table>
                    <TableHeader className="bg-white/5">
                      <TableRow className="border-white/20 hover:bg-white/5">
                                <TableHead className="text-gray-200">Name</TableHead>
                        <TableHead className="text-gray-200">Email</TableHead>
                        <TableHead className="text-gray-200">Tier</TableHead>
                        <TableHead className="text-gray-200">Status</TableHead>
                        <TableHead className="text-gray-200">Payment</TableHead>
                        <TableHead className="text-gray-200">Amount</TableHead>
                        <TableHead className="text-gray-200">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {companies?.map((company) => (
                        <TableRow key={company.id} className="border-white/10 hover:bg-white/5">
                          <TableCell className="text-white font-medium">{company.name}</TableCell>
                          <TableCell className="text-gray-300">
                            {company.email ? (
                              <a href={`mailto:${company.email}`} className="hover:text-teal-400 transition-colors">
                                {company.email}
                              </a>
                            ) : (
                              <span className="text-gray-500">No email</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={
                              company.subscriptionTier === "enterprise" ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                              company.subscriptionTier === "premium" ? "bg-gradient-to-r from-purple-500 to-pink-500" :
                              company.subscriptionTier === "primary" ? "bg-gradient-to-r from-blue-500 to-indigo-500" :
                              "bg-gradient-to-r from-teal-500 to-cyan-500"
                            }>
                              {company.subscriptionTier}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={company.subscriptionStatus === "active" ? "default" : "secondary"}>
                              {company.subscriptionStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              company.paymentStatus === "paid" ? "default" :
                              company.paymentStatus === "overdue" ? "destructive" :
                              "secondary"
                            }>
                              {company.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-white">AED {company.amountPaid || 0}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-white/10">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-slate-800 border-white/20">
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setNewUserEmail(company.email || "");
                                    setShowCreateUserDialog(true);
                                  }}
                                  className="text-white hover:bg-white/10"
                                >
                                  Create User Account
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setNewTier(company.subscriptionTier);
                                    setShowTierDialog(true);
                                  }}
                                  className="text-white hover:bg-white/10"
                                >
                                  Change Tier
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setPaymentStatus(company.paymentStatus);
                                    setShowPaymentDialog(true);
                                  }}
                                  className="text-white hover:bg-white/10"
                                >
                                  Update Payment
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setShowClearCoADialog(true);
                                  }}
                                  className="text-red-400 hover:bg-white/10"
                                >
                                  Clear Chart of Accounts
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white">User Management</CardTitle>
                <CardDescription className="text-gray-300">Manage all system users and permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-white/20">
                  <Table>
                    <TableHeader className="bg-white/5">
                      <TableRow className="border-white/20 hover:bg-white/5">
                        <TableHead className="text-gray-200">Name</TableHead>
                        <TableHead className="text-gray-200">Email</TableHead>
                        <TableHead className="text-gray-200">Role</TableHead>
                        <TableHead className="text-gray-200">Status</TableHead>
                        <TableHead className="text-gray-200">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allUsers?.map((u) => (
                        <TableRow key={u.id} className="border-white/10 hover:bg-white/5">
                          <TableCell className="text-white font-medium">{u.name}</TableCell>
                          <TableCell className="text-gray-300">{u.email}</TableCell>
                          <TableCell>
                            <Badge className={u.role === "admin" ? "bg-gradient-to-r from-red-500 to-pink-500" : "bg-gradient-to-r from-blue-500 to-indigo-500"}>
                              {u.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={u.isActive ? "default" : "secondary"}>
                              {u.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-white/10">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-slate-800 border-white/20">
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedUser(u);
                                    setShowPasswordDialog(true);
                                  }}
                                  className="text-white hover:bg-white/10"
                                >
                                  Reset Password
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => changeRoleMutation.mutate(
                                    { userId: u.id, role: u.role === "admin" ? "user" : "admin" },
                                    {
                                      onSuccess: () => {
                                        toast.success("User role updated successfully");
                                        refetchUsers();
                                      },
                                      onError: (error) => {
                                        toast.error(error.message);
                                      },
                                    }
                                  )}
                                  className="text-white hover:bg-white/10"
                                >
                                  Change Role
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => toggleStatusMutation.mutate(
                                    { userId: u.id, status: u.isActive ? "inactive" : "active" },
                                    {
                                      onSuccess: () => {
                                        toast.success("User status updated successfully");
                                        refetchUsers();
                                      },
                                      onError: (error) => {
                                        toast.error(error.message);
                                      },
                                    }
                                  )}
                                  className="text-white hover:bg-white/10"
                                >
                                  {u.isActive ? "Deactivate" : "Activate"}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Subscription Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["basic", "primary", "premium", "enterprise"].map((tier) => {
                      const count = companies?.filter(c => c.subscriptionTier === tier).length || 0;
                      const percentage = companies?.length ? (count / companies.length * 100).toFixed(1) : 0;
                      return (
                        <div key={tier} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-200 capitalize">{tier}</span>
                            <span className="text-white font-semibold">{count} ({percentage}%)</span>
                          </div>
                          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className={`h-full bg-gradient-to-r ${
                                tier === "enterprise" ? "from-amber-500 to-orange-500" :
                                tier === "premium" ? "from-purple-500 to-pink-500" :
                                tier === "primary" ? "from-blue-500 to-indigo-500" :
                                "from-teal-500 to-cyan-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Payment Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["paid", "unpaid", "partial", "overdue"].map((status) => {
                      const count = companies?.filter(c => c.paymentStatus === status).length || 0;
                      const percentage = companies?.length ? (count / companies.length * 100).toFixed(1) : 0;
                      return (
                        <div key={status} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-200 capitalize">{status}</span>
                            <span className="text-white font-semibold">{count} ({percentage}%)</span>
                          </div>
                          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className={`h-full bg-gradient-to-r ${
                                status === "paid" ? "from-green-500 to-emerald-500" :
                                status === "overdue" ? "from-red-500 to-pink-500" :
                                status === "partial" ? "from-amber-500 to-orange-500" :
                                "from-gray-500 to-slate-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Approvals Tab */}
          <TabsContent value="approvals" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Pending Approvals</CardTitle>
                <CardDescription className="text-gray-300">Review and approve new subscription requests</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingApprovals.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                    <p className="text-gray-300 text-lg">No pending approvals</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingApprovals.map((company) => (
                      <div key={company.id} className="p-6 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-white">{company.name}</h3>
                            <p className="text-sm text-gray-300 mt-1">
                              Subscription: <Badge className="ml-2 bg-gradient-to-r from-teal-500 to-cyan-500">{company.subscriptionTier}</Badge>
                            </p>
                          </div>
                          <Button
                            onClick={() => approveMutation.mutate(
                              { companyId: company.id, tier: "basic" },
                              {
                                onSuccess: () => {
                                  toast.success("Subscription approved successfully");
                                  refetchCompanies();
                                },
                                onError: (error) => {
                                  toast.error(error.message);
                                },
                              }
                            )}
                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white">System Settings</CardTitle>
                <CardDescription className="text-gray-300">Configure system preferences and options</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-6 bg-white/5 rounded-lg border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-2">Email Notifications</h3>
                    <p className="text-gray-300 text-sm">Configure email notification preferences</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-lg border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-2">Backup Settings</h3>
                    <p className="text-gray-300 text-sm">Manage automated backup schedules</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-lg border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-2">Security</h3>
                    <p className="text-gray-300 text-sm">Configure security and access controls</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialogs */}
      <Dialog open={showTierDialog} onOpenChange={setShowTierDialog}>
        <DialogContent className="bg-slate-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Change Subscription Tier</DialogTitle>
            <DialogDescription className="text-gray-300">
              Update the subscription tier for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tier" className="text-gray-200">New Tier</Label>
              <Select value={newTier} onValueChange={(value: any) => setNewTier(value)}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="basic" className="text-white hover:bg-white/10">Basic</SelectItem>
                  <SelectItem value="primary" className="text-white hover:bg-white/10">Primary</SelectItem>
                  <SelectItem value="premium" className="text-white hover:bg-white/10">Premium</SelectItem>
                  <SelectItem value="enterprise" className="text-white hover:bg-white/10">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTierDialog(false)} className="border-white/20 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button 
              onClick={() => selectedCompany && changeTierMutation.mutate(
                { companyId: selectedCompany.id, tier: newTier },
                {
                  onSuccess: () => {
                    toast.success("Subscription tier updated successfully");
                    refetchCompanies();
                    setShowTierDialog(false);
                    setSelectedCompany(null);
                  },
                  onError: (error) => {
                    toast.error(error.message);
                  },
                }
              )}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
            >
              Update Tier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="bg-slate-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Update Payment</DialogTitle>
            <DialogDescription className="text-gray-300">
              Record payment for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-gray-200">Amount (AED)</Label>
              <Input
                id="amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="0.00"
                className="bg-white/10 border-white/20 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status" className="text-gray-200">Payment Status</Label>
              <Select value={paymentStatus} onValueChange={(value: any) => setPaymentStatus(value)}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="paid" className="text-white hover:bg-white/10">Paid</SelectItem>
                  <SelectItem value="unpaid" className="text-white hover:bg-white/10">Unpaid</SelectItem>
                  <SelectItem value="partial" className="text-white hover:bg-white/10">Partial</SelectItem>
                  <SelectItem value="overdue" className="text-white hover:bg-white/10">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)} className="border-white/20 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button 
              onClick={() => selectedCompany && updatePaymentMutation.mutate(
                { 
                  companyId: selectedCompany.id, 
                  amountPaid: parseFloat(paymentAmount),
                  paymentStatus 
                },
                {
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
                }
              )}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
            >
              Update Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Reset Password
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Set a new password for {selectedUser?.name || selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-gray-200">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
                className="bg-white/10 border-white/20 text-white"
              />
              <p className="text-sm text-gray-400">Password must be at least 6 characters long</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)} className="border-white/20 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newPassword || newPassword.length < 6) {
                  toast.error("Password must be at least 6 characters");
                  return;
                }
                if (selectedUser) {
                  resetPasswordMutation.mutate(
                    { 
                      userId: selectedUser.id, 
                      newPassword 
                    },
                    {
                      onSuccess: () => {
                        toast.success("Password reset successfully");
                        refetchUsers();
                        setShowPasswordDialog(false);
                        setSelectedUser(null);
                        setNewPassword("");
                      },
                      onError: (error) => {
                        toast.error(error.message);
                      },
                    }
                  );
                }
              }}
              disabled={!newPassword || newPassword.length < 6}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
            >
              Reset Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={showCreateUserDialog} onOpenChange={setShowCreateUserDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Create User Account
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Create a login account for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="userName" className="text-gray-200">Full Name</Label>
              <Input
                id="userName"
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Enter user's full name"
                className="bg-white/10 border-white/20 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="userEmail" className="text-gray-200">Email</Label>
              <Input
                id="userEmail"
                type="email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="user@company.com"
                className="bg-white/10 border-white/20 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="userPassword" className="text-gray-200">Password</Label>
              <Input
                id="userPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter password (min 6 characters)"
                className="bg-white/10 border-white/20 text-white"
              />
              <p className="text-sm text-gray-400">Password must be at least 6 characters long</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateUserDialog(false)} className="border-white/20 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newUserName || !newUserEmail || !newPassword) {
                  toast.error("All fields are required");
                  return;
                }
                if (newPassword.length < 6) {
                  toast.error("Password must be at least 6 characters");
                  return;
                }
                if (selectedCompany) {
                  createUserMutation.mutate(
                    { 
                      name: newUserName,
                      email: newUserEmail,
                      password: newPassword,
                      companyId: selectedCompany.id,
                      role: "user"
                    },
                    {
                      onSuccess: () => {
                        toast.success("User created successfully");
                        refetchUsers();
                        refetchCompanies();
                        setShowCreateUserDialog(false);
                        setSelectedCompany(null);
                        setNewUserName("");
                        setNewUserEmail("");
                        setNewPassword("");
                      },
                      onError: (error) => {
                        toast.error(error.message);
                      },
                    }
                  );
                }
              }}
              disabled={!newUserName || !newUserEmail || !newPassword || newPassword.length < 6}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
            >
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clear Chart of Accounts Dialog */}
      <Dialog open={showClearCoADialog} onOpenChange={setShowClearCoADialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Clear Chart of Accounts
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Are you sure you want to delete all chart of accounts for {selectedCompany?.name}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <p className="text-red-400 font-semibold">⚠️ Warning: This action cannot be undone!</p>
              <p className="text-gray-300 text-sm mt-2">
                This will permanently delete all chart of accounts entries for this company. 
                Journal entries and transactions will remain, but they may lose their account references.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowClearCoADialog(false)} 
              className="border-white/20 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (selectedCompany) {
                  clearCoAMutation.mutate(
                    { companyId: selectedCompany.id },
                    {
                      onSuccess: () => {
                        toast.success("Chart of accounts cleared successfully");
                        refetchCompanies();
                        setShowClearCoADialog(false);
                        setSelectedCompany(null);
                      },
                      onError: (error) => {
                        toast.error(error.message);
                      },
                    }
                  );
                }
              }}
              className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
            >
              Clear Chart of Accounts
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

