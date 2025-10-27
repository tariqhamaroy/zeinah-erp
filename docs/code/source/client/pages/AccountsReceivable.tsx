import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Receipt, Plus, Search, Download, DollarSign, Calendar, User } from "lucide-react";

export default function AccountsReceivable() {
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data - will be replaced with actual API calls
  const receivables = [
    {
      id: 1,
      invoiceNumber: "INV-2025-001",
      customerName: "ABC Trading LLC",
      amount: 15000,
      dueDate: "2025-02-15",
      status: "overdue",
      daysOverdue: 12
    },
    {
      id: 2,
      invoiceNumber: "INV-2025-002",
      customerName: "XYZ Corporation",
      amount: 8500,
      dueDate: "2025-03-01",
      status: "pending",
      daysOverdue: 0
    },
    {
      id: 3,
      invoiceNumber: "INV-2025-003",
      customerName: "Tech Solutions FZ",
      amount: 22000,
      dueDate: "2025-03-10",
      status: "pending",
      daysOverdue: 0
    }
  ];

  const totalReceivable = receivables.reduce((sum, item) => sum + item.amount, 0);
  const overdueAmount = receivables
    .filter(item => item.status === "overdue")
    .reduce((sum, item) => sum + item.amount, 0);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      overdue: { variant: "destructive", label: "Overdue" },
      pending: { variant: "outline", label: "Pending" },
      paid: { variant: "default", label: "Paid" }
    };
    const config = variants[status] || variants.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent flex items-center gap-2">
          <Receipt className="h-8 w-8 text-blue-600" />
          Accounts Receivable
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage customer invoices and track outstanding payments
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Receivable</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              AED {totalReceivable.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {receivables.length} outstanding invoices
            </p>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
            <Calendar className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              AED {overdueAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {receivables.filter(r => r.status === "overdue").length} overdue invoices
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current (Not Due)</CardTitle>
            <User className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              AED {(totalReceivable - overdueAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {receivables.filter(r => r.status === "pending").length} pending invoices
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Search */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Outstanding Invoices</CardTitle>
              <CardDescription>Track and manage customer payments</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Invoice
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by invoice number or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {/* Receivables Table */}
          <div className="rounded-md border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-4 text-left font-medium">Invoice #</th>
                  <th className="p-4 text-left font-medium">Customer</th>
                  <th className="p-4 text-right font-medium">Amount (AED)</th>
                  <th className="p-4 text-left font-medium">Due Date</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-center font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {receivables.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="p-4 font-mono text-sm">{item.invoiceNumber}</td>
                    <td className="p-4">{item.customerName}</td>
                    <td className="p-4 text-right font-semibold">
                      {item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span>{new Date(item.dueDate).toLocaleDateString()}</span>
                        {item.daysOverdue > 0 && (
                          <span className="text-xs text-red-600">
                            {item.daysOverdue} days overdue
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">{getStatusBadge(item.status)}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <Button size="sm" variant="outline">View</Button>
                        <Button size="sm">Record Payment</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Info Note */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Enterprise Feature:</strong> Accounts Receivable management helps you track customer invoices, monitor payment status, and reduce collection time. Integrate with your invoicing system for automatic updates.
        </p>
      </div>
    </div>
  );
}

