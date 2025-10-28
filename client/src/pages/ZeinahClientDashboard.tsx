import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3,
  FileText,
  DollarSign,
  TrendingUp,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  BookOpen,
  Receipt,
  PieChart
} from "lucide-react";

export default function ZeinahClientDashboard() {
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { icon: <Home className="w-5 h-5" />, label: "Dashboard", path: "/dashboard" },
    { icon: <BookOpen className="w-5 h-5" />, label: "Chart of Accounts", path: "/accounts" },
    { icon: <Receipt className="w-5 h-5" />, label: "Journal Entries", path: "/journal-entries" },
    { icon: <BarChart3 className="w-5 h-5" />, label: "Reports", path: "/reports" },
    { icon: <FileText className="w-5 h-5" />, label: "Documents", path: "/documents" },
    { icon: <PieChart className="w-5 h-5" />, label: "Tax Compliance", path: "/tax-compliance" },
  ];

  const quickStats = [
    {
      label: "Total Accounts",
      value: "0",
      icon: <BookOpen className="w-6 h-6 text-teal-600" />,
      color: "from-teal-50 to-cyan-50"
    },
    {
      label: "Journal Entries",
      value: "0",
      icon: <Receipt className="w-6 h-6 text-cyan-600" />,
      color: "from-cyan-50 to-blue-50"
    },
    {
      label: "Total Assets",
      value: "AED 0",
      icon: <DollarSign className="w-6 h-6 text-emerald-600" />,
      color: "from-emerald-50 to-teal-50"
    },
    {
      label: "Net Income",
      value: "AED 0",
      icon: <TrendingUp className="w-6 h-6 text-blue-600" />,
      color: "from-blue-50 to-indigo-50"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">Z</span>
              </div>
              <h1 className="text-xl font-bold text-slate-900">Zeinah ERP</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="text-slate-600 hover:text-slate-900"
            >
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/login")}
              className="text-slate-600 hover:text-slate-900"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-0"
          } hidden lg:block bg-white border-r border-slate-200 transition-all duration-300`}
        >
          <nav className="p-6 space-y-2">
            {menuItems.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setLocation(item.path)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors"
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome to Zeinah ERP</h2>
            <p className="text-slate-600">Manage your accounting and financial operations efficiently</p>
          </div>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            {quickStats.map((stat, idx) => (
              <Card key={idx} className={`bg-gradient-to-br ${stat.color} border-0`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                    </div>
                    {stat.icon}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with common tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Button
                  onClick={() => setLocation("/accounts")}
                  className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Setup Chart of Accounts
                </Button>
                <Button
                  onClick={() => setLocation("/journal-entries")}
                  variant="outline"
                  className="border-teal-300 hover:bg-teal-50"
                >
                  <Receipt className="w-4 h-4 mr-2" />
                  Create Journal Entry
                </Button>
                <Button
                  onClick={() => setLocation("/reports")}
                  variant="outline"
                  className="border-teal-300 hover:bg-teal-50"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Getting Started */}
          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>Follow these steps to set up your accounting system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Create Chart of Accounts</h4>
                    <p className="text-sm text-slate-600">Set up your account structure with assets, liabilities, equity, revenue, and expenses</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Record Journal Entries</h4>
                    <p className="text-sm text-slate-600">Enter your financial transactions with automatic validation and balancing</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Generate Reports</h4>
                    <p className="text-sm text-slate-600">View IFRS-compliant financial statements and tax reports</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

