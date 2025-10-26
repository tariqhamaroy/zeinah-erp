import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Users, DollarSign, CreditCard } from "lucide-react";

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
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createEmployee.mutateAsync({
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
      });
      
      toast.success("Employee created successfully");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to create employee");
    }
  };

  if (isLoading) return <div>Loading employees...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Employees</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employeeCode">Employee Code *</Label>
                  <Input id="employeeCode" name="employeeCode" required />
                </div>
                <div>
                  <Label htmlFor="hireDate">Hire Date *</Label>
                  <Input id="hireDate" name="hireDate" type="date" required />
                </div>
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input id="firstName" name="firstName" required />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input id="lastName" name="lastName" required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input id="department" name="department" />
                </div>
                <div>
                  <Label htmlFor="position">Position</Label>
                  <Input id="position" name="position" />
                </div>
                <div>
                  <Label htmlFor="basicSalary">Basic Salary (AED) *</Label>
                  <Input id="basicSalary" name="basicSalary" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="housingAllowance">Housing Allowance (AED)</Label>
                  <Input id="housingAllowance" name="housingAllowance" type="number" step="0.01" defaultValue="0" />
                </div>
                <div>
                  <Label htmlFor="transportAllowance">Transport Allowance (AED)</Label>
                  <Input id="transportAllowance" name="transportAllowance" type="number" step="0.01" defaultValue="0" />
                </div>
                <div>
                  <Label htmlFor="otherAllowances">Other Allowances (AED)</Label>
                  <Input id="otherAllowances" name="otherAllowances" type="number" step="0.01" defaultValue="0" />
                </div>
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input id="bankName" name="bankName" />
                </div>
                <div>
                  <Label htmlFor="bankAccountNumber">Account Number</Label>
                  <Input id="bankAccountNumber" name="bankAccountNumber" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="iban">IBAN</Label>
                  <Input id="iban" name="iban" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Employee</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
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
                <CardTitle>{employee.firstName} {employee.lastName}</CardTitle>
                <CardDescription>
                  {employee.employeeCode} • {employee.position || "N/A"} • {employee.department || "N/A"}
                </CardDescription>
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
  const [showForm, setShowForm] = useState(false);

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
      
      toast.success("Payroll run processed successfully");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to process payroll");
    }
  };

  if (isLoading) return <div>Loading payroll runs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Payroll Runs</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Process Payroll
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Payroll Run</CardTitle>
            <CardDescription>Process payroll for all active employees</CardDescription>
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
                <Button type="submit">Process Payroll</Button>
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
              <CardTitle>Payroll {run.payrollNumber}</CardTitle>
              <CardDescription>
                Period: {new Date(run.periodStart).toLocaleDateString()} to{" "}
                {new Date(run.periodEnd).toLocaleDateString()}
              </CardDescription>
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
