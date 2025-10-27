import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Search, Download, DollarSign, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function VendorReconciliation() {
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data
  const vendors = [
    {
      id: 1,
      name: "Office Supplies LLC",
      accountBalance: -5000,
      statementBalance: -5200,
      difference: 200,
      status: "mismatch",
      lastReconciled: "2025-01-15"
    },
    {
      id: 2,
      name: "Tech Equipment FZ",
      accountBalance: -12000,
      statementBalance: -12000,
      difference: 0,
      status: "matched",
      lastReconciled: "2025-01-20"
    },
    {
      id: 3,
      name: "Utilities Provider",
      accountBalance: -3500,
      statementBalance: -3800,
      difference: 300,
      status: "mismatch",
      lastReconciled: "2025-01-10"
    }
  ];

  const totalPayable = vendors.reduce((sum, v) => sum + Math.abs(v.accountBalance), 0);
  const mismatchCount = vendors.filter(v => v.status === "mismatch").length;
  const totalDifference = vendors.reduce((sum, v) => sum + Math.abs(v.difference), 0);

  const getStatusBadge = (status: string) => {
    if (status === "matched") {
      return <Badge variant="default" className="bg-green-600"><CheckCircle2 className="mr-1 h-3 w-3" />Matched</Badge>;
    }
    return <Badge variant="destructive"><AlertTriangle className="mr-1 h-3 w-3" />Mismatch</Badge>;
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
          <Users className="h-8 w-8 text-purple-600" />
          Vendor Reconciliation
        </h1>
        <p className="text-muted-foreground mt-2">
          Reconcile vendor accounts with supplier statements
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payable</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">
              AED {totalPayable.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {vendors.length} active vendors
            </p>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mismatches</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              {mismatchCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Vendors requiring attention
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Difference</CardTitle>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700">
              AED {totalDifference.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Unreconciled amount
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Vendor Reconciliation Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Vendor Accounts</CardTitle>
              <CardDescription>Compare account balances with vendor statements</CardDescription>
            </div>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="rounded-md border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-4 text-left font-medium">Vendor Name</th>
                  <th className="p-4 text-right font-medium">Our Records (AED)</th>
                  <th className="p-4 text-right font-medium">Vendor Statement (AED)</th>
                  <th className="p-4 text-right font-medium">Difference (AED)</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-left font-medium">Last Reconciled</th>
                  <th className="p-4 text-center font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => (
                  <tr key={vendor.id} className="border-b hover:bg-muted/30">
                    <td className="p-4 font-medium">{vendor.name}</td>
                    <td className="p-4 text-right font-mono">
                      {Math.abs(vendor.accountBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-right font-mono">
                      {Math.abs(vendor.statementBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className={`p-4 text-right font-mono ${vendor.difference !== 0 ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                      {vendor.difference.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4">{getStatusBadge(vendor.status)}</td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {new Date(vendor.lastReconciled).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <Button size="sm" variant="outline">View Details</Button>
                        {vendor.status === "mismatch" && (
                          <Button size="sm">Reconcile</Button>
                        )}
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
      <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
        <p className="text-sm text-purple-800">
          <strong>Enterprise Feature:</strong> Vendor Reconciliation helps you match your accounts payable records with vendor statements to identify discrepancies, prevent duplicate payments, and maintain accurate supplier relationships.
        </p>
      </div>
    </div>
  );
}

