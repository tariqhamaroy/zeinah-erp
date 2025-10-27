import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Download, Printer, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import "@/styles/print.css";

export default function IncomeStatement() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: incomeStatement, isLoading: incomeStatementLoading, error: incomeStatementError } = trpc.reports.incomeStatement.useQuery({ startDate, endDate });
  const { data: company, isLoading: companyLoading, error: companyError } = trpc.company.getMy.useQuery();
  
  if (incomeStatementError || companyError) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 font-bold">Error Loading Report</h2>
          <p className="text-red-600 mt-2">{incomeStatementError?.message || companyError?.message}</p>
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

  const grossProfit = (incomeStatement?.totalRevenue || 0) - (incomeStatement?.totalCostOfSales || 0);
  const netProfit = grossProfit - (incomeStatement?.totalExpenses || 0);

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
      <Card className="mb-6 border-blue-200 no-print">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Income Statement */}
      <div className="bg-white p-8 rounded-lg shadow-sm">
        {/* Report Header */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-4 px-6 rounded-t-lg">
            <h1 className="text-2xl font-bold">{company?.name || "Company Name"}</h1>
            <h2 className="text-xl mt-1">Income Statement</h2>
            <p className="text-sm mt-1">
              For the Period {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Income Statement Body */}
        <div className="space-y-1 text-sm font-mono">
          {/* Revenues Section */}
          <div className="font-bold bg-gray-100 px-2 py-1">Revenues</div>
          {incomeStatement?.revenue?.map((account: any) => (
            <div key={account.accountId} className="grid grid-cols-12 px-2">
              <div className="col-span-8 pl-4">{account.accountName}</div>
              <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          ))}
          <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
            <div className="col-span-8 pl-4">Total Revenue</div>
            <div className="col-span-4 text-right border-b border-gray-400 pb-1">
              {(incomeStatement?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Cost of Goods Sold Section */}
          <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Cost of Goods Sold</div>
          {incomeStatement?.costOfSales?.map((account: any) => (
            <div key={account.accountId} className="grid grid-cols-12 px-2">
              <div className="col-span-8 pl-4">{account.accountName}</div>
              <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          ))}
          <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
            <div className="col-span-8 pl-4">Total Cost of Goods Sold</div>
            <div className="col-span-4 text-right border-b border-gray-400 pb-1">
              {(incomeStatement?.totalCostOfSales || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Gross Profit */}
          <div className="grid grid-cols-12 px-2 font-bold bg-green-50 py-2 mt-2">
            <div className="col-span-8">Gross Profit</div>
            <div className="col-span-4 text-right text-green-700 border-b-2 border-green-600 pb-1">
              {grossProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Operating Expenses Section */}
          {incomeStatement?.operatingExpenses && incomeStatement.operatingExpenses.length > 0 && (
            <>
              <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Operating Expenses</div>
              {incomeStatement.operatingExpenses.map((account: any) => (
                <div key={account.accountId} className="grid grid-cols-12 px-2">
                  <div className="col-span-8 pl-4">{account.accountName}</div>
                  <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
              <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                <div className="col-span-8 pl-4">Total Operating Expenses</div>
                <div className="col-span-4 text-right">
                  {(incomeStatement?.totalOperatingExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </>
          )}

          {/* Administrative Expenses Section */}
          {incomeStatement?.administrativeExpenses && incomeStatement.administrativeExpenses.length > 0 && (
            <>
              <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Administrative Expenses</div>
              {incomeStatement.administrativeExpenses.map((account: any) => (
                <div key={account.accountId} className="grid grid-cols-12 px-2">
                  <div className="col-span-8 pl-4">{account.accountName}</div>
                  <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
              <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                <div className="col-span-8 pl-4">Total Administrative Expenses</div>
                <div className="col-span-4 text-right">
                  {(incomeStatement?.totalAdministrativeExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </>
          )}

          {/* Selling Expenses Section */}
          {incomeStatement?.sellingExpenses && incomeStatement.sellingExpenses.length > 0 && (
            <>
              <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Selling Expenses</div>
              {incomeStatement.sellingExpenses.map((account: any) => (
                <div key={account.accountId} className="grid grid-cols-12 px-2">
                  <div className="col-span-8 pl-4">{account.accountName}</div>
                  <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
              <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                <div className="col-span-8 pl-4">Total Selling Expenses</div>
                <div className="col-span-4 text-right">
                  {(incomeStatement?.totalSellingExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </>
          )}

          {/* Financial Expenses Section */}
          {incomeStatement?.financialExpenses && incomeStatement.financialExpenses.length > 0 && (
            <>
              <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Financial Expenses</div>
              {incomeStatement.financialExpenses.map((account: any) => (
                <div key={account.accountId} className="grid grid-cols-12 px-2">
                  <div className="col-span-8 pl-4">{account.accountName}</div>
                  <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
              <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                <div className="col-span-8 pl-4">Total Financial Expenses</div>
                <div className="col-span-4 text-right">
                  {(incomeStatement?.totalFinancialExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </>
          )}

          {/* Other Expenses Section */}
          {incomeStatement?.otherExpenses && incomeStatement.otherExpenses.length > 0 && (
            <>
              <div className="font-bold bg-gray-100 px-2 py-1 mt-4">Other Expenses</div>
              {incomeStatement.otherExpenses.map((account: any) => (
                <div key={account.accountId} className="grid grid-cols-12 px-2">
                  <div className="col-span-8 pl-4">{account.accountName}</div>
                  <div className="col-span-4 text-right">{account.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
              <div className="grid grid-cols-12 px-2 font-semibold border-t border-gray-300 pt-1">
                <div className="col-span-8 pl-4">Total Other Expenses</div>
                <div className="col-span-4 text-right">
                  {(incomeStatement?.totalOtherExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </>
          )}

          {/* Total Expenses */}
          <div className="grid grid-cols-12 px-2 font-bold bg-gray-200 py-2 mt-2">
            <div className="col-span-8">Total Expenses</div>
            <div className="col-span-4 text-right border-b-2 border-gray-600 pb-1">
              {(incomeStatement?.totalExpenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Net Profit/Loss */}
          <div className="grid grid-cols-12 px-2 font-bold bg-gradient-to-r from-blue-50 to-green-50 py-3 mt-4 rounded">
            <div className="col-span-8 text-lg">Net Profit / (Loss)</div>
            <div className={`col-span-4 text-right text-lg border-b-4 pb-1 ${netProfit >= 0 ? 'text-green-700 border-green-600' : 'text-red-700 border-red-600'}`}>
              {netProfit >= 0 ? '' : '('}{Math.abs(netProfit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{netProfit >= 0 ? '' : ')'}
            </div>
          </div>

          {!incomeStatement?.revenue?.length && !incomeStatement?.expenses?.length && (
            <p className="text-center text-muted-foreground py-8">No data for selected period</p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t text-xs text-gray-500 text-center">
          <p>All amounts in AED (United Arab Emirates Dirham)</p>
          <p className="mt-1">Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
}

