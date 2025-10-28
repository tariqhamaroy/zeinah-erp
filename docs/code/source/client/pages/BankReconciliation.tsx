import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Building2, Upload, CheckCircle, XCircle, AlertCircle, Download } from "lucide-react";

export default function BankReconciliation() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  // Mock data
  const reconciliationSummary = {
    bookBalance: 125000,
    bankBalance: 123500,
    difference: 1500,
    reconciledItems: 45,
    unreconciledItems: 3
  };

  const unreconciledTransactions = [
    {
      id: 1,
      date: "2025-01-25",
      description: "Outstanding Check #1234",
      amount: -1200,
      type: "check"
    },
    {
      id: 2,
      date: "2025-01-26",
      description: "Deposit in Transit",
      amount: 2500,
      type: "deposit"
    },
    {
      id: 3,
      date: "2025-01-27",
      description: "Bank Service Charge",
      amount: -200,
      type: "fee"
    }
  ];

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <Building2 className="h-8 w-8 text-indigo-600" />
          Bank Reconciliation
        </h1>
        <p className="text-muted-foreground mt-2">
          Reconcile your bank statements with accounting records
        </p>
      </div>

      {/* Month Selector */}
      <Card className="mb-6 border-indigo-200">
        <CardHeader>
          <CardTitle>Reconciliation Period</CardTitle>
          <CardDescription>Select the month to reconcile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-xs">
              <Label>Month</Label>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="border-indigo-200"
              />
            </div>
            <Button className="mt-6">
              <Upload className="mr-2 h-4 w-4" />
              Upload Bank Statement
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Book Balance</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              AED {reconciliationSummary.bookBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bank Balance</CardTitle>
            <Building2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              AED {reconciliationSummary.bankBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Difference</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700">
              AED {reconciliationSummary.difference.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unreconciled</CardTitle>
            <XCircle className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">
              {reconciliationSummary.unreconciledItems}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {reconciliationSummary.reconciledItems} reconciled
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unreconciled Transactions */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Unreconciled Transactions</CardTitle>
              <CardDescription>Items that need to be matched or adjusted</CardDescription>
            </div>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-4 text-left font-medium">Date</th>
                  <th className="p-4 text-left font-medium">Description</th>
                  <th className="p-4 text-left font-medium">Type</th>
                  <th className="p-4 text-right font-medium">Amount (AED)</th>
                  <th className="p-4 text-center font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {unreconciledTransactions.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="p-4">{new Date(item.date).toLocaleDateString()}</td>
                    <td className="p-4">{item.description}</td>
                    <td className="p-4">
                      <Badge variant="outline" className="capitalize">
                        {item.type}
                      </Badge>
                    </td>
                    <td className={`p-4 text-right font-semibold ${item.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {item.amount < 0 ? '-' : '+'}AED {Math.abs(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <Button size="sm" variant="outline">Match</Button>
                        <Button size="sm">Adjust</Button>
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
      <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
        <p className="text-sm text-indigo-800">
          <strong>Enterprise Feature:</strong> Bank Reconciliation ensures your accounting records match your bank statements. Upload bank statements in CSV or PDF format for automatic matching with your transactions.
        </p>
      </div>
    </div>
  );
}

