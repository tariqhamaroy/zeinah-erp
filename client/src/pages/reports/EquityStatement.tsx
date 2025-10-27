import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart3, Download, Printer, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import "@/styles/print.css";

export default function EquityStatement() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: equityStatement, isLoading: equityStatementLoading, error: equityStatementError } = trpc.reports.equityStatement.useQuery({ startDate, endDate });
  const { data: company, isLoading: companyLoading, error: companyError } = trpc.company.getMy.useQuery();
  
  if (equityStatementError || companyError) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 font-bold">Error Loading Report</h2>
          <p className="text-red-600 mt-2">{equityStatementError?.message || companyError?.message}</p>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon");
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header - No Print */}
      <div className="flex justify-between items-center mb-6 no-print">
        <div>
          <Link href="/reports">
            <Button variant="ghost" size="sm" className="mb-2">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Reports
            </Button>
          </Link>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Date Range Selector - No Print */}
      <Card className="mb-6 border-amber-200 no-print">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-amber-200 focus:border-amber-500"
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-amber-200 focus:border-amber-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Equity Statement */}
      <div className="bg-white p-8 rounded-lg shadow-sm">
        {/* Report Header */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white py-4 px-6 rounded-t-lg">
            <h1 className="text-2xl font-bold">{company?.name || "Company Name"}</h1>
            <h2 className="text-xl mt-1">Statement of Changes in Equity</h2>
            <p className="text-sm mt-1">
              For the Period {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Equity Statement Table */}
        <div className="space-y-1 text-sm font-mono">
          {/* Table Header */}
          <div className="grid grid-cols-12 bg-amber-100 px-2 py-2 font-bold border-b-2 border-amber-300">
            <div className="col-span-4">Account</div>
            <div className="col-span-3 text-right">Opening Balance</div>
            <div className="col-span-2 text-right">Changes</div>
            <div className="col-span-3 text-right">Closing Balance</div>
          </div>

          {/* Table Body */}
          {equityStatement?.equityAccounts?.map((item: any) => (
            <div key={item.accountId} className="grid grid-cols-12 px-2 py-1 border-b hover:bg-gray-50">
              <div className="col-span-4">{item.accountName}</div>
              <div className="col-span-3 text-right">{item.opening.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div className={`col-span-2 text-right ${item.changes >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {item.changes >= 0 ? '+' : ''}{item.changes.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="col-span-3 text-right">{item.closing.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          ))}

          {/* Table Footer - Totals */}
          <div className="grid grid-cols-12 px-2 py-3 font-bold bg-amber-50 border-t-2 border-amber-300 mt-2">
            <div className="col-span-4">Total Equity</div>
            <div className="col-span-3 text-right border-b-4 border-amber-600 pb-1">
              {(equityStatement?.totalOpening || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`col-span-2 text-right border-b-4 border-amber-600 pb-1 ${(equityStatement?.totalChanges || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {(equityStatement?.totalChanges || 0) >= 0 ? '+' : ''}{(equityStatement?.totalChanges || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="col-span-3 text-right text-amber-700 border-b-4 border-amber-600 pb-1">
              {(equityStatement?.totalClosing || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {!equityStatement?.equityAccounts?.length && (
          <p className="text-center text-muted-foreground py-8">No data for selected period</p>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t text-xs text-gray-500 text-center">
          <p>All amounts in AED (United Arab Emirates Dirham)</p>
          <p className="mt-1">Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
}

