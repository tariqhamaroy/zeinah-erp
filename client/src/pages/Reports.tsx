import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Download, Printer } from "lucide-react";
import { toast } from "sonner";

type ReportType = "trial_balance" | "income_statement" | "balance_sheet" | "cash_flow";

export default function Reports() {
  const [reportType, setReportType] = useState<ReportType>("trial_balance");
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: trialBalance } = trpc.reports.trialBalance.useQuery({ startDate, endDate });
  const { data: incomeStatement } = trpc.reports.incomeStatement.useQuery({ startDate, endDate });
  const { data: balanceSheet } = trpc.reports.balanceSheet.useQuery({ asOfDate: endDate });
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Financial Reports</h1>
          <p className="text-muted-foreground">IFRS-compliant financial statements</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Report Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={(value: ReportType) => setReportType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trial_balance">Trial Balance</SelectItem>
                  <SelectItem value="income_statement">Income Statement</SelectItem>
                  <SelectItem value="balance_sheet">Balance Sheet</SelectItem>
                  <SelectItem value="cash_flow">Cash Flow Statement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={reportType} onValueChange={(value) => setReportType(value as ReportType)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trial_balance">Trial Balance</TabsTrigger>
          <TabsTrigger value="income_statement">Income Statement</TabsTrigger>
          <TabsTrigger value="balance_sheet">Balance Sheet</TabsTrigger>
          <TabsTrigger value="cash_flow">Cash Flow</TabsTrigger>
        </TabsList>

        <TabsContent value="trial_balance">
          <Card>
            <CardHeader>
              <CardTitle>Trial Balance</CardTitle>
              <CardDescription>
                Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b-2 border-gray-300">
                    <tr className="text-left">
                      <th className="pb-2">Account Code</th>
                      <th className="pb-2">Account Name</th>
                      <th className="pb-2 text-right">Debit (AED)</th>
                      <th className="pb-2 text-right">Credit (AED)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trialBalance?.accounts?.map((account: any) => (
                      <tr key={account.id} className="border-b">
                        <td className="py-2">{account.code}</td>
                        <td className="py-2">{account.name}</td>
                        <td className="py-2 text-right">
                          {account.debit > 0 ? account.debit.toFixed(2) : "-"}
                        </td>
                        <td className="py-2 text-right">
                          {account.credit > 0 ? account.credit.toFixed(2) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-gray-300 font-bold">
                    <tr>
                      <td colSpan={2} className="pt-2">Total</td>
                      <td className="pt-2 text-right">{trialBalance?.totalDebit?.toFixed(2) || "0.00"}</td>
                      <td className="pt-2 text-right">{trialBalance?.totalCredit?.toFixed(2) || "0.00"}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              {!trialBalance?.accounts?.length && (
                <p className="text-center text-muted-foreground py-8">No data for selected period</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income_statement">
          <Card>
            <CardHeader>
              <CardTitle>Income Statement (Profit & Loss)</CardTitle>
              <CardDescription>
                Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Revenue Section */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Revenue</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {incomeStatement?.revenue?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Total Revenue</td>
                        <td className="py-2 text-right">{incomeStatement?.totalRevenue?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Cost of Sales */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Cost of Sales</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {incomeStatement?.costOfSales?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">({item.amount.toFixed(2)})</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Gross Profit</td>
                        <td className="py-2 text-right">{incomeStatement?.grossProfit?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Expenses */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Operating Expenses</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {incomeStatement?.expenses?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">({item.amount.toFixed(2)})</td>
                        </tr>
                      ))}
                      <tr className="font-semibold border-t-2 border-gray-300">
                        <td className="py-2">Net Profit / (Loss)</td>
                        <td className={`py-2 text-right ${(incomeStatement?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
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
        </TabsContent>

        <TabsContent value="balance_sheet">
          <Card>
            <CardHeader>
              <CardTitle>Balance Sheet (Statement of Financial Position)</CardTitle>
              <CardDescription>As of {new Date(endDate).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Assets */}
                <div>
                  <h3 className="font-semibold text-lg mb-2 bg-muted p-2 rounded">ASSETS</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {balanceSheet?.assets?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-bold border-t-2 border-gray-300">
                        <td className="py-2">Total Assets</td>
                        <td className="py-2 text-right">{balanceSheet?.totalAssets?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Liabilities & Equity */}
                <div>
                  <h3 className="font-semibold text-lg mb-2 bg-muted p-2 rounded">LIABILITIES & EQUITY</h3>
                  
                  <h4 className="font-semibold mt-4 mb-2">Liabilities</h4>
                  <table className="w-full text-sm">
                    <tbody>
                      {balanceSheet?.liabilities?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Total Liabilities</td>
                        <td className="py-2 text-right">{balanceSheet?.totalLiabilities?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>

                  <h4 className="font-semibold mt-4 mb-2">Equity</h4>
                  <table className="w-full text-sm">
                    <tbody>
                      {balanceSheet?.equity?.map((item: any) => (
                        <tr key={item.accountId} className="border-b">
                          <td className="py-2">{item.accountName}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Total Equity</td>
                        <td className="py-2 text-right">{balanceSheet?.totalEquity?.toFixed(2) || "0.00"}</td>
                      </tr>
                      <tr className="font-bold border-t-2 border-gray-300">
                        <td className="py-2">Total Liabilities & Equity</td>
                        <td className="py-2 text-right">{balanceSheet?.totalLiabilitiesAndEquity?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              {!balanceSheet && (
                <p className="text-center text-muted-foreground py-8">No data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cash_flow">
          <Card>
            <CardHeader>
              <CardTitle>Cash Flow Statement</CardTitle>
              <CardDescription>
                Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Operating Activities */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Cash Flow from Operating Activities</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {cashFlow?.operating?.map((item: any, idx: number) => (
                        <tr key={idx} className="border-b">
                          <td className="py-2">{item.description}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Net Cash from Operating Activities</td>
                        <td className="py-2 text-right">{cashFlow?.totalOperating?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Investing Activities */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Cash Flow from Investing Activities</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {cashFlow?.investing?.map((item: any, idx: number) => (
                        <tr key={idx} className="border-b">
                          <td className="py-2">{item.description}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Net Cash from Investing Activities</td>
                        <td className="py-2 text-right">{cashFlow?.totalInvesting?.toFixed(2) || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Financing Activities */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">Cash Flow from Financing Activities</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {cashFlow?.financing?.map((item: any, idx: number) => (
                        <tr key={idx} className="border-b">
                          <td className="py-2">{item.description}</td>
                          <td className="py-2 text-right">{item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-2">Net Cash from Financing Activities</td>
                        <td className="py-2 text-right">{cashFlow?.totalFinancing?.toFixed(2) || "0.00"}</td>
                      </tr>
                      <tr className="font-bold border-t-2 border-gray-300">
                        <td className="py-2">Net Increase / (Decrease) in Cash</td>
                        <td className={`py-2 text-right ${(cashFlow?.netCashChange || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {cashFlow?.netCashChange?.toFixed(2) || "0.00"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              {!cashFlow && (
                <p className="text-center text-muted-foreground py-8">No data for selected period</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
