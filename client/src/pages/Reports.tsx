import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Download, Printer, TrendingUp, BarChart3, PieChart, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import "@/styles/print.css";

type ReportCategory = "financial" | "tax" | "analysis";

export default function Reports() {
  const [category, setCategory] = useState<ReportCategory>("financial");
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  // Fetch all reports
  const { data: trialBalance } = trpc.reports.trialBalance.useQuery({ startDate, endDate });
  const { data: incomeStatement } = trpc.reports.incomeStatement.useQuery({ startDate, endDate });
  const { data: balanceSheet } = trpc.reports.balanceSheet.useQuery({ asOfDate: endDate });
  const { data: equityStatement } = trpc.reports.equityStatement.useQuery({ startDate, endDate });
  const { data: cashFlow } = trpc.reports.cashFlow.useQuery({ startDate, endDate });

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon");
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
            Financial Reports
          </h1>
          <p className="text-muted-foreground">IFRS-compliant financial statements and analysis</p>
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

      {/* Date Range Selector */}
      <Card className="mb-6 border-teal-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-teal-600" />
            Report Parameters
          </CardTitle>
          <CardDescription>Select date range for report generation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-teal-200 focus:border-teal-500"
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-teal-200 focus:border-teal-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Categories */}
      <Tabs value={category} onValueChange={(value) => setCategory(value as ReportCategory)}>
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Financial Statements
          </TabsTrigger>
          <TabsTrigger value="tax" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Tax Reports
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Analysis & Ratios
          </TabsTrigger>
        </TabsList>

        {/* FINANCIAL STATEMENTS TAB */}
        <TabsContent value="financial" className="space-y-6">
          <div className="grid gap-6">
            {/* Trial Balance */}
            <Card className="border-l-4 border-l-teal-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-teal-600" />
                  Trial Balance
                </CardTitle>
                <CardDescription>
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-teal-50 border-b-2 border-teal-300">
                      <tr className="text-left">
                        <th className="p-3">Account Code</th>
                        <th className="p-3">Account Name</th>
                        <th className="p-3 text-right">Debit (AED)</th>
                        <th className="p-3 text-right">Credit (AED)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trialBalance?.accounts?.map((account: any) => (
                        <tr key={account.id} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-mono">{account.code}</td>
                          <td className="p-3">{account.name}</td>
                          <td className="p-3 text-right font-mono">
                            {account.debit > 0 ? account.debit.toFixed(2) : "-"}
                          </td>
                          <td className="p-3 text-right font-mono">
                            {account.credit > 0 ? account.credit.toFixed(2) : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-teal-50 border-t-2 border-teal-300 font-bold">
                      <tr>
                        <td colSpan={2} className="p-3">Total</td>
                        <td className="p-3 text-right font-mono">{trialBalance?.totalDebit?.toFixed(2) || "0.00"}</td>
                        <td className="p-3 text-right font-mono">{trialBalance?.totalCredit?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                {!trialBalance?.accounts?.length && (
                  <p className="text-center text-muted-foreground py-8">No data for selected period</p>
                )}
              </CardContent>
            </Card>

            {/* Income Statement */}
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Income Statement (Profit & Loss)
                </CardTitle>
                <CardDescription>
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Revenue Section */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 bg-blue-50 p-2 rounded">Revenue</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        {incomeStatement?.revenue?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-4">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="font-semibold bg-blue-50">
                          <td className="py-2 pl-4">Total Revenue</td>
                          <td className="py-2 text-right font-mono">{incomeStatement?.totalRevenue?.toFixed(2) || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Cost of Sales */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 bg-orange-50 p-2 rounded">Cost of Sales</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        {incomeStatement?.costOfSales?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-4">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">({item.amount.toFixed(2)})</td>
                          </tr>
                        ))}
                        <tr className="font-semibold bg-green-50">
                          <td className="py-2 pl-4">Gross Profit</td>
                          <td className="py-2 text-right font-mono text-green-600">{incomeStatement?.grossProfit?.toFixed(2) || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Expenses */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 bg-red-50 p-2 rounded">Operating Expenses</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        {incomeStatement?.expenses?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-4">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="font-semibold bg-red-50 border-t">
                          <td className="py-2 pl-4">Total Expenses</td>
                          <td className="py-2 text-right font-mono">{incomeStatement?.totalExpenses?.toFixed(2) || "0.00"}</td>
                        </tr>
                        <tr className="font-bold border-t-2 border-gray-400 text-lg bg-gradient-to-r from-blue-50 to-green-50">
                          <td className="py-3 pl-4">Net Profit / (Loss)</td>
                          <td className={`py-3 text-right font-mono text-xl ${(incomeStatement?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {incomeStatement?.netProfit?.toFixed(2) || "0.00"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                {!incomeStatement && (
                  <p className="text-center text-muted-foreground py-8">No data for selected period</p>
                )}
              </CardContent>
            </Card>

            {/* Balance Sheet */}
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-purple-600" />
                  Balance Sheet (Statement of Financial Position)
                </CardTitle>
                <CardDescription>As of {new Date(endDate).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Assets */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 bg-purple-50 p-3 rounded">ASSETS</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        {balanceSheet?.assets?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-2">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="font-bold bg-purple-50 border-t-2 border-purple-300">
                          <td className="py-3 pl-2">Total Assets</td>
                          <td className="py-3 text-right font-mono text-purple-600">{balanceSheet?.totalAssets?.toFixed(2) || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Liabilities & Equity */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 bg-indigo-50 p-3 rounded">LIABILITIES & EQUITY</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        {/* Liabilities */}
                        <tr className="bg-gray-50">
                          <td colSpan={2} className="py-2 pl-2 font-semibold">Liabilities</td>
                        </tr>
                        {balanceSheet?.liabilities?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-4">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="font-semibold bg-gray-50">
                          <td className="py-2 pl-4">Total Liabilities</td>
                          <td className="py-2 text-right font-mono">{balanceSheet?.totalLiabilities?.toFixed(2) || "0.00"}</td>
                        </tr>

                        {/* Equity */}
                        <tr className="bg-gray-50 border-t">
                          <td colSpan={2} className="py-2 pl-2 font-semibold">Equity</td>
                        </tr>
                        {balanceSheet?.equity?.map((item: any) => (
                          <tr key={item.accountId} className="border-b">
                            <td className="py-2 pl-4">{item.accountName}</td>
                            <td className="py-2 text-right font-mono">{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="font-semibold bg-gray-50">
                          <td className="py-2 pl-4">Total Equity</td>
                          <td className="py-2 text-right font-mono">{balanceSheet?.totalEquity?.toFixed(2) || "0.00"}</td>
                        </tr>

                        <tr className="font-bold bg-indigo-50 border-t-2 border-indigo-300">
                          <td className="py-3 pl-2">Total Liabilities & Equity</td>
                          <td className="py-3 text-right font-mono text-indigo-600">{balanceSheet?.totalLiabilitiesAndEquity?.toFixed(2) || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                {!balanceSheet && (
                  <p className="text-center text-muted-foreground py-8">No data for selected period</p>
                )}
              </CardContent>
            </Card>

            {/* Cash Flow Statement */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Cash Flow Statement
                </CardTitle>
                <CardDescription>
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="bg-green-50">
                        <td className="py-2 pl-2 font-semibold">Opening Cash Balance</td>
                        <td className="py-2 text-right font-mono">{cashFlow?.totalOpening?.toFixed(2) || "0.00"}</td>
                      </tr>
                      {cashFlow?.cashAccounts?.map((item: any, index: number) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 pl-4">{item.accountName}</td>
                          <td className={`py-2 text-right font-mono ${item.closing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {item.closing >= 0 ? '+' : ''}{item.closing.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="font-bold bg-green-50 border-t-2 border-green-300">
                        <td className="py-3 pl-2">Closing Cash Balance</td>
                        <td className="py-3 text-right font-mono text-green-600">{cashFlow?.totalClosing?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                {!cashFlow && (
                  <p className="text-center text-muted-foreground py-8">No data for selected period</p>
                )}
              </CardContent>
            </Card>

            {/* Equity Statement */}
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-amber-600" />
                  Statement of Changes in Equity
                </CardTitle>
                <CardDescription>
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-amber-50 border-b-2 border-amber-300">
                      <tr className="text-left">
                        <th className="p-3">Account</th>
                        <th className="p-3 text-right">Opening Balance</th>
                        <th className="p-3 text-right">Changes</th>
                        <th className="p-3 text-right">Closing Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {equityStatement?.equityAccounts?.map((item: any) => (
                        <tr key={item.accountId} className="border-b hover:bg-gray-50">
                          <td className="p-3">{item.accountName}</td>
                          <td className="p-3 text-right font-mono">{item.opening.toFixed(2)}</td>
                          <td className={`p-3 text-right font-mono ${item.changes >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {item.changes >= 0 ? '+' : ''}{item.changes.toFixed(2)}
                          </td>
                          <td className="p-3 text-right font-mono">{item.closing.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-amber-50 border-t-2 border-amber-300 font-bold">
                      <tr>
                        <td className="p-3">Total Equity</td>
                        <td className="p-3 text-right font-mono">{equityStatement?.totalOpening?.toFixed(2) || "0.00"}</td>
                        <td className={`p-3 text-right font-mono ${(equityStatement?.totalChanges || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {(equityStatement?.totalChanges || 0) >= 0 ? '+' : ''}{equityStatement?.totalChanges?.toFixed(2) || "0.00"}
                        </td>
                        <td className="p-3 text-right font-mono text-amber-600">{equityStatement?.totalClosing?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                {!equityStatement?.equityAccounts?.length && (
                  <p className="text-center text-muted-foreground py-8">No data for selected period</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAX REPORTS TAB */}
        <TabsContent value="tax" className="space-y-6">
          <div className="grid gap-6">
            <Card className="border-l-4 border-l-red-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-red-600" />
                  VAT Report (UAE FTA Form 201)
                </CardTitle>
                <CardDescription>
                  Value Added Tax reporting for Federal Tax Authority
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 text-red-300 mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">VAT Report Available</p>
                  <p className="text-muted-foreground mb-4">
                    Access detailed VAT calculations and FTA-compliant reports
                  </p>
                  <Button 
                    onClick={() => window.location.href = '/vat-report'}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Open VAT Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-orange-600" />
                  Corporate Tax Report
                </CardTitle>
                <CardDescription>
                  UAE Corporate Tax calculation (9% on profits above AED 375,000)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 text-orange-300 mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">Corporate Tax Report Available</p>
                  <p className="text-muted-foreground mb-4">
                    Calculate corporate tax liability with automatic threshold application
                  </p>
                  <Button 
                    onClick={() => window.location.href = '/corporate-tax-report'}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    Open Corporate Tax Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ANALYSIS & RATIOS TAB */}
        <TabsContent value="analysis" className="space-y-6">
          <div className="grid gap-6">
            <Card className="border-l-4 border-l-cyan-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-cyan-600" />
                  Financial Ratios Analysis
                </CardTitle>
                <CardDescription>
                  Liquidity, profitability, leverage, and efficiency metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <TrendingUp className="h-16 w-16 text-cyan-300 mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">Financial Ratios Available</p>
                  <p className="text-muted-foreground mb-4">
                    Analyze your company's financial health with 15+ key metrics
                  </p>
                  <Button 
                    onClick={() => window.location.href = '/financial-ratios'}
                    className="bg-cyan-600 hover:bg-cyan-700"
                  >
                    Open Financial Ratios
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-indigo-600" />
                  Trend Analysis
                </CardTitle>
                <CardDescription>
                  Period-over-period comparison and growth trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <PieChart className="h-16 w-16 text-indigo-300 mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">Coming Soon</p>
                  <p className="text-muted-foreground">
                    Trend analysis and comparative reporting will be available in the next update
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

