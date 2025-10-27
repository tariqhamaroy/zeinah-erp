import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PieChart, Download, Printer, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import "@/styles/print.css";

export default function BalanceSheet() {
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split("T")[0]);
  const { data: balanceSheet, isLoading: balanceSheetLoading, error: balanceSheetError } = trpc.reports.balanceSheet.useQuery({ asOfDate });
  const { data: company, isLoading: companyLoading, error: companyError } = trpc.company.getMy.useQuery();
  
  if (balanceSheetError || companyError) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 font-bold">Error Loading Report</h2>
          <p className="text-red-600 mt-2">{balanceSheetError?.message || companyError?.message}</p>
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

      {/* Date Selector - No Print */}
      <Card className="mb-6 border-purple-200 no-print">
        <CardContent className="pt-6">
          <div className="w-1/2">
            <Label>As of Date</Label>
            <Input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="border-purple-200 focus:border-purple-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Professional Balance Sheet */}
      <div className="bg-white p-8 rounded-lg shadow-sm">
        {/* Report Header */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 px-6 rounded-t-lg">
            <h1 className="text-2xl font-bold">{company?.name || "Company Name"}</h1>
            <h2 className="text-xl mt-1">Balance Sheet</h2>
            <p className="text-sm mt-1">As of {new Date(asOfDate).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Balance Sheet Body */}
        <div className="grid grid-cols-2 gap-8">
          {/* ASSETS Column */}
          <div className="space-y-1 text-sm font-mono">
            <div className="font-bold bg-purple-100 px-2 py-1 text-lg">ASSETS</div>
            
            {/* Current Assets */}
            <div className="font-semibold bg-gray-50 px-2 py-1 mt-2">Current Assets</div>
            {balanceSheet?.currentAssets?.map((account: any) => (
              <div key={account.accountId} className="grid grid-cols-12 px-2">
                <div className="col-span-8 pl-2">{account.accountName}</div>
                <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            ))}
            <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
              <div className="col-span-8 pl-2">Total Current Assets</div>
              <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                {(balanceSheet?.totalCurrentAssets || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Fixed Assets */}
            <div className="font-semibold bg-gray-50 px-2 py-1 mt-3">Fixed Assets</div>
            {balanceSheet?.fixedAssets?.map((account: any) => (
              <div key={account.accountId} className="grid grid-cols-12 px-2">
                <div className="col-span-8 pl-2">{account.accountName}</div>
                <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            ))}
            <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
              <div className="col-span-8 pl-2">Total Fixed Assets</div>
              <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                {(balanceSheet?.totalFixedAssets || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Other Assets */}
            {balanceSheet?.otherAssets && balanceSheet.otherAssets.length > 0 && (
              <>
                <div className="font-semibold bg-gray-50 px-2 py-1 mt-3">Other Assets</div>
                {balanceSheet.otherAssets.map((account: any) => (
                  <div key={account.accountId} className="grid grid-cols-12 px-2">
                    <div className="col-span-8 pl-2">{account.accountName}</div>
                    <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                ))}
                <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                  <div className="col-span-8 pl-2">Total Other Assets</div>
                  <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                    {(balanceSheet?.totalOtherAssets || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </>
            )}
            
            <div className="grid grid-cols-12 px-2 font-bold bg-purple-50 py-2 mt-2 border-t-2 border-purple-300">
              <div className="col-span-8">Total Assets</div>
              <div className="col-span-4 text-right text-purple-700 border-b-4 border-purple-600 pb-1">
                {(balanceSheet?.totalAssets || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* LIABILITIES & EQUITY Column */}
          <div className="space-y-1 text-sm font-mono">
            <div className="font-bold bg-indigo-100 px-2 py-1 text-lg">LIABILITIES & EQUITY</div>
            
            {/* Current Liabilities */}
            <div className="font-semibold bg-gray-50 px-2 py-1 mt-2">Current Liabilities</div>
            {balanceSheet?.currentLiabilities?.map((account: any) => (
              <div key={account.accountId} className="grid grid-cols-12 px-2">
                <div className="col-span-8 pl-2">{account.accountName}</div>
                <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            ))}
            <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
              <div className="col-span-8 pl-2">Total Current Liabilities</div>
              <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                {(balanceSheet?.totalCurrentLiabilities || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Long-term Liabilities */}
            {balanceSheet?.longTermLiabilities && balanceSheet.longTermLiabilities.length > 0 && (
              <>
                <div className="font-semibold bg-gray-50 px-2 py-1 mt-3">Long-term Liabilities</div>
                {balanceSheet.longTermLiabilities.map((account: any) => (
                  <div key={account.accountId} className="grid grid-cols-12 px-2">
                    <div className="col-span-8 pl-2">{account.accountName}</div>
                    <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                ))}
                <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                  <div className="col-span-8 pl-2">Total Long-term Liabilities</div>
                  <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                    {(balanceSheet?.totalLongTermLiabilities || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-12 px-2 font-semibold border-t-2 border-gray-400 pt-1 mt-2">
              <div className="col-span-8 pl-2">Total Liabilities</div>
              <div className="col-span-4 text-right border-b-2 border-gray-500 pb-1">
                {(balanceSheet?.totalLiabilities || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Equity Section */}
            <div className="font-semibold bg-gray-50 px-2 py-1 mt-3">Equity</div>
            {balanceSheet?.equity?.map((account: any) => (
              <div key={account.accountId} className="grid grid-cols-12 px-2">
                <div className="col-span-8 pl-2">{account.accountName}</div>
                <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            ))}
            <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
              <div className="col-span-8 pl-2">Total Equity</div>
              <div className="col-span-4 text-right border-b border-gray-400 pb-1">
                {(balanceSheet?.totalEquity || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Total Liabilities & Equity */}
            <div className="grid grid-cols-12 px-2 font-bold bg-indigo-50 py-2 mt-2 border-t-2 border-indigo-300">
              <div className="col-span-8">Total Liabilities & Equity</div>
              <div className="col-span-4 text-right text-indigo-700 border-b-4 border-indigo-600 pb-1">
                {(balanceSheet?.totalLiabilitiesAndEquity || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>

        {!balanceSheet?.assets?.length && !balanceSheet?.liabilities?.length && (
          <p className="text-center text-muted-foreground py-8">No data for selected date</p>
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

