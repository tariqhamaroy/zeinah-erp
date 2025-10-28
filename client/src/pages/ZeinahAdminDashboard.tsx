import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Building2, Users, Settings, TrendingUp, AlertCircle, CheckCircle, Clock, MoreVertical } from "lucide-react";
import { toast } from "sonner";

interface Company {
  id: string;
  name: string;
  tradeLicense: string;
  taxId: string;
  status: "pending" | "active" | "suspended";
  users: number;
  createdDate: string;
  plan: "basic" | "professional" | "premium" | "enterprise";
}

interface SystemMetrics {
  totalCompanies: number;
  activeUsers: number;
  monthlyRevenue: number;
  systemHealth: number;
}

const mockCompanies: Company[] = [
  {
    id: "COM001",
    name: "AFAQ AL AIN TAX CONSULTANT",
    tradeLicense: "7854321",
    taxId: "100123456789",
    status: "active",
    users: 5,
    createdDate: "2024-01-15",
    plan: "enterprise",
  },
  {
    id: "COM002",
    name: "Emirates Trading LLC",
    tradeLicense: "1234567",
    taxId: "100987654321",
    status: "active",
    users: 3,
    createdDate: "2024-03-20",
    plan: "professional",
  },
  {
    id: "COM003",
    name: "Dubai Tech Solutions",
    tradeLicense: "9876543",
    taxId: "100555666777",
    status: "pending",
    users: 0,
    createdDate: "2025-10-25",
    plan: "basic",
  },
];

const mockMetrics: SystemMetrics = {
  totalCompanies: 3,
  activeUsers: 12,
  monthlyRevenue: 45000,
  systemHealth: 99.8,
};

export default function ZeinahAdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [companies, setCompanies] = useState(mockCompanies);
  const [showNewCompany, setShowNewCompany] = useState(false);

  const activeCompanies = companies.filter(c => c.status === "active").length;
  const pendingCompanies = companies.filter(c => c.status === "pending").length;

  const handleApproveCompany = (id: string) => {
    toast.success("Company approved successfully");
  };

  const handleSuspendCompany = (id: string) => {
    toast.warning("Company suspended");
  };

  return (
    <div className="space-y-6">
      {/* Header with Gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-900 to-cyan-900 p-8 text-white shadow-2xl">
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-white/5 blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-white/5 blur-3xl"></div>
        <div className="relative">
          <h2 className="text-4xl font-bold mb-2">Admin Dashboard</h2>
          <p className="text-cyan-100">System overview and company management</p>
        </div>
      </div>

      {/* System Metrics */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-0 bg-gradient-to-br from-slate-50 to-slate-100 shadow-lg hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Total Companies</p>
                <p className="text-4xl font-bold text-slate-900">{mockMetrics.totalCompanies}</p>
              </div>
              <div className="p-3 bg-slate-200 rounded-lg">
                <Building2 className="w-6 h-6 text-slate-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Active Users</p>
                <p className="text-4xl font-bold text-blue-600">{mockMetrics.activeUsers}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Monthly Revenue</p>
                <p className="text-4xl font-bold text-green-600">AED {mockMetrics.monthlyRevenue.toFixed(0)}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">System Health</p>
                <p className="text-4xl font-bold text-purple-600">{mockMetrics.systemHealth}%</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Active Companies</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{activeCompanies}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-amber-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Pending Approval</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{pendingCompanies}</p>
              </div>
              <Clock className="w-12 h-12 text-orange-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-lg">
          <TabsTrigger value="overview" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Building2 className="w-4 h-4 mr-2" />
            Companies
          </TabsTrigger>
          <TabsTrigger value="users" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Users className="w-4 h-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Companies Tab */}
        <TabsContent value="overview" className="space-y-4 mt-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900">Registered Companies</h3>
            <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              Add Company
            </Button>
          </div>

          <div className="space-y-3">
            {companies.map((company) => (
              <Card key={company.id} className="border-0 shadow-md hover:shadow-lg transition-all">
                <div className={`h-1 bg-gradient-to-r ${
                  company.status === "active" ? "from-green-600 to-emerald-600" :
                  company.status === "pending" ? "from-orange-600 to-amber-600" :
                  "from-red-600 to-pink-600"
                }`}></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">{company.name}</h4>
                      <p className="text-sm text-slate-600">License: {company.tradeLicense} • Tax ID: {company.taxId}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        company.status === "active" ? "bg-green-100 text-green-800" :
                        company.status === "pending" ? "bg-orange-100 text-orange-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {company.status.charAt(0).toUpperCase() + company.status.slice(1)}
                      </span>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Plan</p>
                      <p className="font-semibold text-slate-900 capitalize">{company.plan}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Users</p>
                      <p className="font-semibold text-slate-900">{company.users}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Created</p>
                      <p className="font-semibold text-slate-900">{company.createdDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Status</p>
                      <p className={`font-semibold ${
                        company.status === "active" ? "text-green-600" :
                        company.status === "pending" ? "text-orange-600" :
                        "text-red-600"
                      }`}>
                        {company.status === "active" ? "✓ Active" :
                         company.status === "pending" ? "⏳ Pending" :
                         "✗ Suspended"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {company.status === "pending" && (
                      <>
                        <Button
                          onClick={() => handleApproveCompany(company.id)}
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleSuspendCompany(company.id)}
                          variant="outline"
                          size="sm"
                          className="border-red-300 hover:bg-red-50"
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {company.status === "active" && (
                      <Button
                        onClick={() => handleSuspendCompany(company.id)}
                        variant="outline"
                        size="sm"
                        className="border-orange-300 hover:bg-orange-50"
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4 mt-6">
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-semibold">User management coming soon</p>
            <p className="text-sm text-slate-500">Advanced user and role management features</p>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4 mt-6">
          <Card className="border-0 shadow-md">
            <CardHeader className="bg-slate-50 border-b border-slate-200">
              <CardTitle>System Settings</CardTitle>
              <CardDescription>Configure system-wide settings and preferences</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="app-name" className="text-slate-900 font-semibold">
                    Application Name
                  </Label>
                  <Input
                    id="app-name"
                    value="Zeinah ERP"
                    className="mt-2 border-teal-200 focus:border-teal-500 focus:ring-teal-500"
                    readOnly
                  />
                </div>

                <div>
                  <Label htmlFor="support-email" className="text-slate-900 font-semibold">
                    Support Email
                  </Label>
                  <Input
                    id="support-email"
                    type="email"
                    placeholder="support@zeinah.ae"
                    className="mt-2 border-teal-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <Label htmlFor="timezone" className="text-slate-900 font-semibold">
                    Default Timezone
                  </Label>
                  <select className="w-full mt-2 px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:border-teal-500">
                    <option>Asia/Dubai (GST)</option>
                    <option>Asia/Abu_Dhabi (GST)</option>
                    <option>UTC</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h4 className="font-bold text-slate-900 mb-4">Security Settings</h4>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-teal-300" />
                    <span className="text-slate-900">Enable two-factor authentication</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-teal-300" />
                    <span className="text-slate-900">Require password change every 90 days</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-teal-300" />
                    <span className="text-slate-900">Enable audit logging</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-6 border-t border-slate-200">
                <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white">
                  Save Changes
                </Button>
                <Button variant="outline">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

