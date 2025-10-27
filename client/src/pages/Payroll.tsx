import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Users, DollarSign, CreditCard, Edit, Printer, FileSpreadsheet } from "lucide-react";

export default function Payroll() {
  const [activeTab, setActiveTab] = useState("employees");
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Payroll Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage employees, process payroll, and track loans
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="employees">
            <Users className="h-4 w-4 mr-2" />
            Employees
          </TabsTrigger>
          <TabsTrigger value="payroll">
            <DollarSign className="h-4 w-4 mr-2" />
            Payroll Runs
          </TabsTrigger>
          <TabsTrigger value="loans">
            <CreditCard className="h-4 w-4 mr-2" />
            Loans
          </TabsTrigger>
        </TabsList>

        <TabsContent value="employees">
          <EmployeesTab />
        </TabsContent>

        <TabsContent value="payroll">
          <PayrollTab />
        </TabsContent>

        <TabsContent value="loans">
          <LoansTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmployeesTab() {
  const { data: employees, isLoading, refetch } = trpc.payroll.listEmployees.useQuery();
  const createEmployee = trpc.payroll.createEmployee.useMutation();
  const updateEmployee = trpc.payroll.updateEmployee.useMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      employeeCode: formData.get("employeeCode") as string,
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      department: formData.get("department") as string || undefined,
      position: formData.get("position") as string || undefined,
      hireDate: formData.get("hireDate") as string,
      basicSalary: Number(formData.get("basicSalary")),
      housingAllowance: Number(formData.get("housingAllowance")) || 0,
      transportAllowance: Number(formData.get("transportAllowance")) || 0,
      otherAllowances: Number(formData.get("otherAllowances")) || 0,
      bankName: formData.get("bankName") as string || undefined,
      bankAccountNumber: formData.get("bankAccountNumber") as string || undefined,
      iban: formData.get("iban") as string || undefined,
    };
    
    try {
      if (editingEmployee) {
        await updateEmployee.mutateAsync({
          id: editingEmployee.id,
          ...data
        });
        toast.success("Employee updated successfully");
        setEditingEmployee(null);
      } else {
        await createEmployee.mutateAsync(data);
        toast.success("Employee created successfully");
      }
      
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to save employee");
    }
  };

  const handleEdit = (employee: any) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEmployee(null);
  };

  if (isLoading) return <div>Loading employees...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Employees</h2>
        <Button onClick={() => { setEditingEmployee(null); setShowForm(!showForm); }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingEmployee ? "Edit Employee" : "New Employee"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employeeCode">Employee Code *</Label>
                  <Input id="employeeCode" name="employeeCode" defaultValue={editingEmployee?.employeeCode} required />
                </div>
                <div>
                  <Label htmlFor="hireDate">Hire Date *</Label>
                  <Input id="hireDate" name="hireDate" type="date" defaultValue={editingEmployee?.hireDate ? (typeof editingEmployee.hireDate === 'string' ? editingEmployee.hireDate.split('T')[0] : new Date(editingEmployee.hireDate).toISOString().split('T')[0]) : ''} required />
                </div>
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input id="firstName" name="firstName" defaultValue={editingEmployee?.firstName} required />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input id="lastName" name="lastName" defaultValue={editingEmployee?.lastName} required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" defaultValue={editingEmployee?.email} />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" defaultValue={editingEmployee?.phone} />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input id="department" name="department" defaultValue={editingEmployee?.department} />
                </div>
                <div>
                  <Label htmlFor="position">Position</Label>
                  <Input id="position" name="position" defaultValue={editingEmployee?.position} />
                </div>
                <div>
                  <Label htmlFor="basicSalary">Basic Salary (AED) *</Label>
                  <Input id="basicSalary" name="basicSalary" type="number" step="0.01" defaultValue={editingEmployee?.basicSalary} required />
                </div>
                <div>
                  <Label htmlFor="housingAllowance">Housing Allowance (AED)</Label>
                  <Input id="housingAllowance" name="housingAllowance" type="number" step="0.01" defaultValue={editingEmployee?.housingAllowance || 0} />
                </div>
                <div>
                  <Label htmlFor="transportAllowance">Transport Allowance (AED)</Label>
                  <Input id="transportAllowance" name="transportAllowance" type="number" step="0.01" defaultValue={editingEmployee?.transportAllowance || 0} />
                </div>
                <div>
                  <Label htmlFor="otherAllowances">Other Allowances (AED)</Label>
                  <Input id="otherAllowances" name="otherAllowances" type="number" step="0.01" defaultValue={editingEmployee?.otherAllowances || 0} />
                </div>
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input id="bankName" name="bankName" defaultValue={editingEmployee?.bankName} />
                </div>
                <div>
                  <Label htmlFor="bankAccountNumber">Account Number</Label>
                  <Input id="bankAccountNumber" name="bankAccountNumber" defaultValue={editingEmployee?.bankAccountNumber} />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="iban">IBAN</Label>
                  <Input id="iban" name="iban" defaultValue={editingEmployee?.iban} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">{editingEmployee ? "Update" : "Create"} Employee</Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {employees?.map((employee) => {
          const totalSalary = employee.basicSalary + employee.housingAllowance + 
                             employee.transportAllowance + employee.otherAllowances;
          return (
            <Card key={employee.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{employee.firstName} {employee.lastName}</CardTitle>
                    <CardDescription>
                      {employee.employeeCode} • {employee.position || "N/A"} • {employee.department || "N/A"}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(employee)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Status:</span>{" "}
                    <span className={employee.status === "active" ? "text-green-600" : "text-red-600"}>
                      {employee.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Hire Date:</span>{" "}
                    {new Date(employee.hireDate).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Basic Salary:</span> {employee.basicSalary.toFixed(2)} AED
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Salary:</span>{" "}
                    <span className="font-semibold">{totalSalary.toFixed(2)} AED</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function PayrollTab() {
  const { data: payrollRuns, isLoading, refetch } = trpc.payroll.listPayrollRuns.useQuery();
  const createPayrollRun = trpc.payroll.createPayrollRun.useMutation();
  const { data: payrollDetails } = trpc.payroll.getPayrollDetails.useQuery(
    { payrollRunId: payrollRuns?.[0]?.id || 0 },
    { enabled: !!payrollRuns?.[0]?.id }
  );
  const [showForm, setShowForm] = useState(false);
  const [showPayrollSheet, setShowPayrollSheet] = useState(false);
  const [selectedPayrollRun, setSelectedPayrollRun] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createPayrollRun.mutateAsync({
        payrollNumber: formData.get("payrollNumber") as string,
        periodStart: formData.get("periodStart") as string,
        periodEnd: formData.get("periodEnd") as string,
        paymentDate: formData.get("paymentDate") as string,
      });
      
      toast.success("Payroll run processed successfully for all active employees");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to process payroll");
    }
  };

  const handleViewSheet = (run: any) => {
    setSelectedPayrollRun(run);
    setShowPayrollSheet(true);
  };

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  if (isLoading) return <div>Loading payroll runs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Payroll Runs</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Process Payroll (All Staff)
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Payroll Run</CardTitle>
            <CardDescription>Process payroll for all active employees at once</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="payrollNumber">Payroll Number *</Label>
                  <Input id="payrollNumber" name="payrollNumber" required placeholder="e.g., PAY-2025-01" />
                </div>
                <div>
                  <Label htmlFor="paymentDate">Payment Date *</Label>
                  <Input id="paymentDate" name="paymentDate" type="date" required />
                </div>
                <div>
                  <Label htmlFor="periodStart">Period Start *</Label>
                  <Input id="periodStart" name="periodStart" type="date" required />
                </div>
                <div>
                  <Label htmlFor="periodEnd">Period End *</Label>
                  <Input id="periodEnd" name="periodEnd" type="date" required />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Process Payroll for All Staff</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {payrollRuns?.map((run) => (
          <Card key={run.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Payroll {run.payrollNumber}</CardTitle>
                  <CardDescription>
                    Period: {new Date(run.periodStart).toLocaleDateString()} to{" "}
                    {new Date(run.periodEnd).toLocaleDateString()}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleViewSheet(run)}>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    View Sheet
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <span className={run.status === "paid" ? "text-green-600" : "text-yellow-600"}>
                    {run.status}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Date:</span>{" "}
                  {new Date(run.paymentDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Gross Salary:</span> {run.totalGrossSalary.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Net Salary:</span>{" "}
                  <span className="font-semibold text-green-600">{run.totalNetSalary.toFixed(2)} AED</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Deductions:</span>{" "}
                  <span className="text-red-600">{run.totalDeductions.toFixed(2)} AED</span>
                </div>
                <div>
                  <span className="text-muted-foreground">JE ID:</span> {run.journalEntryId || "N/A"}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Payroll Sheet Dialog */}
      <Dialog open={showPayrollSheet} onOpenChange={setShowPayrollSheet}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle>Payroll Sheet - {selectedPayrollRun?.payrollNumber}</DialogTitle>
                <DialogDescription>
                  Period: {selectedPayrollRun && new Date(selectedPayrollRun.periodStart).toLocaleDateString()} to{" "}
                  {selectedPayrollRun && new Date(selectedPayrollRun.periodEnd).toLocaleDateString()}
                </DialogDescription>
              </div>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>
          </DialogHeader>
          
          <div className="payroll-sheet-print">
            <div className="text-center mb-6 print-header">
              <h2 className="text-2xl font-bold">AFAQ Al Ain Accounting</h2>
              <h3 className="text-xl">Payroll Sheet</h3>
              <p className="text-sm text-muted-foreground">
                Payroll Number: {selectedPayrollRun?.payrollNumber} | 
                Payment Date: {selectedPayrollRun && new Date(selectedPayrollRun.paymentDate).toLocaleDateString()}
              </p>
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left p-2">Code</th>
                  <th className="text-left p-2">Employee Name</th>
                  <th className="text-right p-2">Basic Salary</th>
                  <th className="text-right p-2">Housing</th>
                  <th className="text-right p-2">Transport</th>
                  <th className="text-right p-2">Other</th>
                  <th className="text-right p-2">Gross</th>
                  <th className="text-right p-2">Deductions</th>
                  <th className="text-right p-2">Net Salary</th>
                </tr>
              </thead>
              <tbody>
                {payrollDetails?.map((detail: any) => (
                  <tr key={detail.id} className="border-b">
                    <td className="p-2">{detail.employee.employeeCode}</td>
                    <td className="p-2">{detail.employee.firstName} {detail.employee.lastName}</td>
                    <td className="text-right p-2">{detail.basicSalary.toFixed(2)}</td>
                    <td className="text-right p-2">{detail.housingAllowance.toFixed(2)}</td>
                    <td className="text-right p-2">{detail.transportAllowance.toFixed(2)}</td>
                    <td className="text-right p-2">{detail.otherAllowances.toFixed(2)}</td>
                    <td className="text-right p-2 font-semibold">{detail.grossSalary.toFixed(2)}</td>
                    <td className="text-right p-2 text-red-600">{detail.totalDeductions.toFixed(2)}</td>
                    <td className="text-right p-2 font-bold text-green-600">{detail.netSalary.toFixed(2)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-gray-300 font-bold text-lg">
                  <td colSpan={6} className="p-2 text-right">TOTAL:</td>
                  <td className="text-right p-2">{selectedPayrollRun?.totalGrossSalary.toFixed(2)}</td>
                  <td className="text-right p-2 text-red-600">{selectedPayrollRun?.totalDeductions.toFixed(2)}</td>
                  <td className="text-right p-2 text-green-600">{selectedPayrollRun?.totalNetSalary.toFixed(2)} AED</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-8 grid grid-cols-3 gap-8 print-signatures">
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-16">
                  <p className="font-semibold">Prepared By</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-16">
                  <p className="font-semibold">Reviewed By</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-16">
                  <p className="font-semibold">Approved By</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LoansTab() {
  const { data: loans, isLoading, refetch } = trpc.payroll.listLoans.useQuery({});
  const createLoan = trpc.payroll.createLoan.useMutation();
  const { data: employees } = trpc.payroll.listEmployees.useQuery();
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createLoan.mutateAsync({
        employeeId: Number(formData.get("employeeId")),
        loanNumber: formData.get("loanNumber") as string,
        loanAmount: Number(formData.get("loanAmount")),
        installmentAmount: Number(formData.get("installmentAmount")),
        loanDate: formData.get("loanDate") as string,
        notes: formData.get("notes") as string || undefined,
      });
      
      toast.success("Loan created successfully");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to create loan");
    }
  };

  if (isLoading) return <div>Loading loans...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Employee Loans</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          New Loan
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Employee Loan</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employeeId">Employee *</Label>
                  <select
                    id="employeeId"
                    name="employeeId"
                    className="w-full border rounded-md p-2"
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees?.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="loanNumber">Loan Number *</Label>
                  <Input id="loanNumber" name="loanNumber" required />
                </div>
                <div>
                  <Label htmlFor="loanAmount">Loan Amount (AED) *</Label>
                  <Input id="loanAmount" name="loanAmount" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="installmentAmount">Monthly Installment (AED) *</Label>
                  <Input id="installmentAmount" name="installmentAmount" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="loanDate">Loan Date *</Label>
                  <Input id="loanDate" name="loanDate" type="date" required />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input id="notes" name="notes" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Loan</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {loans?.map((loan) => (
          <Card key={loan.id}>
            <CardHeader>
              <CardTitle>Loan {loan.loanNumber}</CardTitle>
              <CardDescription>
                Employee ID: {loan.employeeId} • Date: {new Date(loan.loanDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <span className={loan.status === "paid" ? "text-green-600" : "text-yellow-600"}>
                    {loan.status}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Loan Amount:</span> {loan.loanAmount.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Installment:</span> {loan.installmentAmount.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Remaining:</span>{" "}
                  <span className="font-semibold">{loan.remainingBalance.toFixed(2)} AED</span>
                </div>
              </div>
              {loan.notes && (
                <div className="mt-2 text-sm text-muted-foreground">
                  Notes: {loan.notes}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

