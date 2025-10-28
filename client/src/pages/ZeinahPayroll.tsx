import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Users, DollarSign, FileText, TrendingUp, Calendar, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  baseSalary: number;
  joinDate: string;
  status: "active" | "inactive";
  bankAccount: string;
}

interface Payroll {
  id: string;
  month: string;
  employeeId: string;
  employeeName: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: "draft" | "approved" | "paid";
  paidDate?: string;
}

interface Deduction {
  id: string;
  name: string;
  type: "tax" | "insurance" | "loan" | "other";
  percentage: number;
  isActive: boolean;
}

const mockEmployees: Employee[] = [
  {
    id: "EMP001",
    name: "Ahmed Al Mansouri",
    email: "ahmed.mansouri@company.ae",
    position: "Senior Accountant",
    department: "Finance",
    baseSalary: 8000,
    joinDate: "2022-01-15",
    status: "active",
    bankAccount: "AE070331234567890123456",
  },
  {
    id: "EMP002",
    name: "Fatima Al Zahra",
    email: "fatima.zahra@company.ae",
    position: "Finance Manager",
    department: "Finance",
    baseSalary: 12000,
    joinDate: "2021-06-01",
    status: "active",
    bankAccount: "AE070331234567890123457",
  },
  {
    id: "EMP003",
    name: "Mohammed Al Qasimi",
    email: "mohammed.qasimi@company.ae",
    position: "Accountant",
    department: "Finance",
    baseSalary: 6000,
    joinDate: "2023-03-20",
    status: "active",
    bankAccount: "AE070331234567890123458",
  },
];

const mockPayrolls: Payroll[] = [
  {
    id: "PAY001",
    month: "October 2025",
    employeeId: "EMP001",
    employeeName: "Ahmed Al Mansouri",
    baseSalary: 8000,
    allowances: 1000,
    deductions: 1200,
    netSalary: 7800,
    status: "approved",
    paidDate: "2025-10-28",
  },
  {
    id: "PAY002",
    month: "October 2025",
    employeeId: "EMP002",
    employeeName: "Fatima Al Zahra",
    baseSalary: 12000,
    allowances: 2000,
    deductions: 1800,
    netSalary: 12200,
    status: "paid",
    paidDate: "2025-10-28",
  },
];

const mockDeductions: Deduction[] = [
  { id: "DED001", name: "Income Tax", type: "tax", percentage: 5, isActive: true },
  { id: "DED002", name: "Health Insurance", type: "insurance", percentage: 3, isActive: true },
  { id: "DED003", name: "Pension Fund", type: "insurance", percentage: 5, isActive: true },
];

export default function ZeinahPayroll() {
  const [activeTab, setActiveTab] = useState("employees");
  const [employees, setEmployees] = useState(mockEmployees);
  const [payrolls, setPayrolls] = useState(mockPayrolls);
  const [deductions, setDeductions] = useState(mockDeductions);

  const totalMonthlyPayroll = payrolls.reduce((sum, p) => sum + p.netSalary, 0);
  const activeEmployees = employees.filter(e => e.status === "active").length;
  const paidPayrolls = payrolls.filter(p => p.status === "paid").length;

  const handleProcessPayroll = () => {
    toast.success("Payroll processed successfully");
  };

  const handleApprovePayroll = () => {
    toast.success("Payroll approved");
  };

  const handlePayEmployees = () => {
    toast.success("Payment processed to all employees");
  };

  return (
    <div className="space-y-6">
      {/* Header with Gradient Background */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 via-cyan-600 to-blue-600 p-8 text-white shadow-lg">
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
        <div className="relative">
          <h2 className="text-4xl font-bold mb-2">Payroll Management</h2>
          <p className="text-cyan-100">Manage employees, salaries, and deductions</p>
        </div>
      </div>

      {/* Summary Cards with Enhanced Design */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-0 bg-gradient-to-br from-teal-50 to-cyan-50 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Active Employees</p>
                <p className="text-4xl font-bold text-teal-600">{activeEmployees}</p>
              </div>
              <div className="p-3 bg-teal-100 rounded-lg">
                <Users className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Monthly Payroll</p>
                <p className="text-4xl font-bold text-blue-600">AED {totalMonthlyPayroll.toFixed(0)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Paid Payrolls</p>
                <p className="text-4xl font-bold text-green-600">{paidPayrolls}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Pending Payrolls</p>
                <p className="text-4xl font-bold text-purple-600">{payrolls.filter(p => p.status === "draft").length}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-lg">
          <TabsTrigger value="employees" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Users className="w-4 h-4 mr-2" />
            Employees
          </TabsTrigger>
          <TabsTrigger value="payroll" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FileText className="w-4 h-4 mr-2" />
            Payroll
          </TabsTrigger>
          <TabsTrigger value="deductions" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <DollarSign className="w-4 h-4 mr-2" />
            Deductions
          </TabsTrigger>
        </TabsList>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl transition-all">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </div>

          <div className="grid gap-4">
            {employees.map((emp) => (
              <Card key={emp.id} className="border-0 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-teal-600 to-cyan-600"></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{emp.name}</h3>
                      <p className="text-sm text-slate-600">{emp.position} • {emp.department}</p>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                      {emp.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4 pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Email</p>
                      <p className="font-semibold text-slate-900">{emp.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Base Salary</p>
                      <p className="font-semibold text-teal-600">AED {emp.baseSalary.toFixed(0)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Join Date</p>
                      <p className="font-semibold text-slate-900">{emp.joinDate}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="border-teal-300 hover:bg-teal-50">
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="border-red-300 hover:bg-red-50">
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Payroll Tab */}
        <TabsContent value="payroll" className="space-y-4 mt-6">
          <div className="flex justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">October 2025 Payroll</h3>
              <p className="text-sm text-slate-600">Process and manage monthly payroll</p>
            </div>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg">
              <DollarSign className="w-4 h-4 mr-2" />
              Process Payroll
            </Button>
          </div>

          <div className="space-y-3">
            {payrolls.map((payroll) => (
              <Card key={payroll.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-bold text-slate-900">{payroll.employeeName}</p>
                      <p className="text-sm text-slate-600">{payroll.month}</p>
                    </div>
                    <div className="grid grid-cols-4 gap-6 text-right">
                      <div>
                        <p className="text-xs text-slate-500">Base Salary</p>
                        <p className="font-semibold">AED {payroll.baseSalary.toFixed(0)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Allowances</p>
                        <p className="font-semibold text-green-600">+AED {payroll.allowances.toFixed(0)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Deductions</p>
                        <p className="font-semibold text-red-600">-AED {payroll.deductions.toFixed(0)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Net Salary</p>
                        <p className="font-bold text-teal-600 text-lg">AED {payroll.netSalary.toFixed(0)}</p>
                      </div>
                    </div>
                    <div className="ml-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        payroll.status === "draft" ? "bg-gray-100 text-gray-800" :
                        payroll.status === "approved" ? "bg-blue-100 text-blue-800" :
                        "bg-green-100 text-green-800"
                      }`}>
                        {payroll.status.charAt(0).toUpperCase() + payroll.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Deductions Tab */}
        <TabsContent value="deductions" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              Add Deduction
            </Button>
          </div>

          <div className="grid gap-4">
            {deductions.map((ded) => (
              <Card key={ded.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{ded.name}</p>
                      <p className="text-sm text-slate-600 capitalize">{ded.type}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-2xl font-bold text-teal-600">{ded.percentage}%</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        ded.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}>
                        {ded.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

