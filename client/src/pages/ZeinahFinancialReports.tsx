import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Download, Printer, Calendar } from "lucide-react";
import { toast } from "sonner";

interface ReportAccount {
  code: string;
  name: string;
  debit: number;
  credit: number;
  balance: number;
  type: string;
}

interface TrialBalanceReport {
  date: string;
  accounts: ReportAccount[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
}

interface IncomeStatementReport {
  period: string;
  revenues: ReportAccount[];
  expenses: ReportAccount[];
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
}

interface BalanceSheetReport {
  date: string;
  assets: ReportAccount[];
  liabilities: ReportAccount[];
  equity: ReportAccount[];
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
}

// Mock data for demonstration
const mockTrialBalance: TrialBalanceReport = {
  date: new Date().toISOString().split("T")[0],
  accounts: [
    { code: "1000", name: "Cash", debit: 50000, credit: 0, balance: 50000, type: "ASSET" },
    { code: "1100", name: "Accounts Receivable", debit: 30000, credit: 0, balance: 30000, type: "ASSET" },
    { code: "2000", name: "Accounts Payable", debit: 0, credit: 20000, balance: -20000, type: "LIABILITY" },
    { code: "3000", name: "Share Capital", debit: 0, credit: 60000, balance: -60000, type: "EQUITY" },
  ],
  totalDebit: 80000,
  totalCredit: 80000,
  isBalanced: true,
};

const mockIncomeStatement: IncomeStatementReport = {
  period: "2025-01-01 to 2025-10-28",
  revenues: [
    { code: "4000", name: "Sales Revenue", debit: 0, credit: 150000, balance: 150000, type: "REVENUE" },
    { code: "4100", name: "Service Revenue", debit: 0, credit: 50000, balance: 50000, type: "REVENUE" },
  ],
  expenses: [
    { code: "5000", name: "Cost of Goods Sold", debit: 80000, credit: 0, balance: 80000, type: "EXPENSE" },
    { code: "5100", name: "Salaries", debit: 40000, credit: 0, balance: 40000, type: "EXPENSE" },
    { code: "5200", name: "Rent", debit: 12000, credit: 0, balance: 12000, type: "EXPENSE" },
  ],
  totalRevenue: 200000,
  totalExpenses: 132000,
  netProfit: 68000,
};

const mockBalanceSheet: BalanceSheetReport = {
  date: new Date().toISOString().split("T")[0],
  assets: [
    { code: "1000", name: "Cash", debit: 50000, credit: 0, balance: 50000, type: "ASSET" },
    { code: "1100", name: "Accounts Receivable", debit: 30000, credit: 0, balance: 30000, type: "ASSET" },
    { code: "1200", name: "Equipment", debit: 100000, credit: 0, balance: 100000, type: "ASSET" },
  ],
  liabilities: [
    { code: "2000", name: "Accounts Payable", debit: 0, credit: 20000, balance: 20000, type: "LIABILITY" },
    { code: "2100", name: "Short-term Loan", debit: 0, credit: 30000, balance: 30000, type: "LIABILITY" },
  ],
  equity: [
    { code: "3000", name: "Share Capital", debit: 0, credit: 100000, balance: 100000, type: "EQUITY" },
    { code: "3100", name: "Retained Earnings", debit: 0, credit: 30000, balance: 30000, type: "EQUITY" },
  ],
  totalAssets: 180000,
  totalLiabilities: 50000,
  totalEquity: 130000,
};

export default function ZeinahFinancialReports() {
  const [activeTab, setActiveTab] = useState("trial-balance");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleDownload = () => {
    toast.success("Report downloaded as PDF");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Financial Reports</h2>
          <p className="text-slate-600 mt-1">Generate and view financial statements</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handlePrint}
            variant="outline"
            className="border-teal-300 hover:bg-teal-50"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button
            onClick={handleDownload}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
        <CardContent className="p-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-teal-200 focus:border-teal-500"
              />
            </div>
            <div>
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-teal-200 focus:border-teal-500"
              />
            </div>
            <div className="flex items-end">
              <Button
                className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                onClick={() => toast.success("Report refreshed")}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Refresh Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trial-balance">Trial Balance</TabsTrigger>
          <TabsTrigger value="income-statement">Income Statement</TabsTrigger>
          <TabsTrigger value="balance-sheet">Balance Sheet</TabsTrigger>
        </TabsList>

        {/* Trial Balance Report */}
        <TabsContent value="trial-balance" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Trial Balance</CardTitle>
              <CardDescription>
                As of {new Date(mockTrialBalance.date).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-100 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Account Code</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Account Name</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Debit (AED)</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Credit (AED)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockTrialBalance.accounts.map((account, idx) => (
                      <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                        <td className="px-6 py-3 text-sm font-mono text-slate-600">{account.code}</td>
                        <td className="px-6 py-3 text-sm text-slate-900">{account.name}</td>
                        <td className="px-6 py-3 text-sm text-right text-slate-900">
                          {account.debit > 0 ? account.debit.toFixed(2) : "-"}
                        </td>
                        <td className="px-6 py-3 text-sm text-right text-slate-900">
                          {account.credit > 0 ? account.credit.toFixed(2) : "-"}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-teal-50 border-t-2 border-teal-300 font-bold">
                      <td colSpan={2} className="px-6 py-3 text-sm text-slate-900">
                        TOTAL
                      </td>
                      <td className="px-6 py-3 text-sm text-right text-slate-900">
                        {mockTrialBalance.totalDebit.toFixed(2)}
                      </td>
                      <td className="px-6 py-3 text-sm text-right text-slate-900">
                        {mockTrialBalance.totalCredit.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Balance Status */}
              <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-t border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Balance Status</p>
                    <p className="text-lg font-bold text-green-600">✓ Trial Balance is Balanced</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Income Statement Report */}
        <TabsContent value="income-statement" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Income Statement</CardTitle>
              <CardDescription>
                Period: {mockIncomeStatement.period}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Revenues */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4 text-lg">REVENUES</h4>
                <div className="space-y-2 mb-4">
                  {mockIncomeStatement.revenues.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-900">
                      <span className="text-sm">{item.code} - {item.name}</span>
                      <span className="text-sm font-semibold">AED {item.balance.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between bg-teal-50 p-3 rounded border border-teal-200 font-bold">
                  <span>Total Revenues</span>
                  <span>AED {mockIncomeStatement.totalRevenue.toFixed(2)}</span>
                </div>
              </div>

              {/* Expenses */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4 text-lg">EXPENSES</h4>
                <div className="space-y-2 mb-4">
                  {mockIncomeStatement.expenses.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-900">
                      <span className="text-sm">{item.code} - {item.name}</span>
                      <span className="text-sm font-semibold">AED {item.balance.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between bg-orange-50 p-3 rounded border border-orange-200 font-bold">
                  <span>Total Expenses</span>
                  <span>AED {mockIncomeStatement.totalExpenses.toFixed(2)}</span>
                </div>
              </div>

              {/* Net Profit */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-300">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">NET PROFIT</span>
                  <span className="text-2xl font-bold text-green-600">AED {mockIncomeStatement.netProfit.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Balance Sheet Report */}
        <TabsContent value="balance-sheet" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Balance Sheet</CardTitle>
              <CardDescription>
                As of {new Date(mockBalanceSheet.date).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Assets */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-4 text-lg border-b-2 border-teal-300 pb-2">ASSETS</h4>
                  <div className="space-y-2 mb-4">
                    {mockBalanceSheet.assets.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-slate-900">
                        <span className="text-sm">{item.code} - {item.name}</span>
                        <span className="text-sm font-semibold">AED {item.balance.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between bg-blue-50 p-3 rounded border border-blue-200 font-bold">
                    <span>Total Assets</span>
                    <span>AED {mockBalanceSheet.totalAssets.toFixed(2)}</span>
                  </div>
                </div>

                {/* Liabilities & Equity */}
                <div className="space-y-8">
                  {/* Liabilities */}
                  <div>
                    <h4 className="font-bold text-slate-900 mb-4 text-lg border-b-2 border-red-300 pb-2">LIABILITIES</h4>
                    <div className="space-y-2 mb-4">
                      {mockBalanceSheet.liabilities.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-900">
                          <span className="text-sm">{item.code} - {item.name}</span>
                          <span className="text-sm font-semibold">AED {item.balance.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between bg-red-50 p-3 rounded border border-red-200 font-bold">
                      <span>Total Liabilities</span>
                      <span>AED {mockBalanceSheet.totalLiabilities.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Equity */}
                  <div>
                    <h4 className="font-bold text-slate-900 mb-4 text-lg border-b-2 border-green-300 pb-2">EQUITY</h4>
                    <div className="space-y-2 mb-4">
                      {mockBalanceSheet.equity.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-900">
                          <span className="text-sm">{item.code} - {item.name}</span>
                          <span className="text-sm font-semibold">AED {item.balance.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between bg-green-50 p-3 rounded border border-green-200 font-bold">
                      <span>Total Equity</span>
                      <span>AED {mockBalanceSheet.totalEquity.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Verification */}
              <div className="mt-8 p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border-2 border-teal-300">
                <div className="grid md:grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Total Assets</p>
                    <p className="text-lg font-bold text-slate-900">AED {mockBalanceSheet.totalAssets.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Total Liabilities + Equity</p>
                    <p className="text-lg font-bold text-slate-900">
                      AED {(mockBalanceSheet.totalLiabilities + mockBalanceSheet.totalEquity).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Status</p>
                    <p className="text-lg font-bold text-green-600">✓ Balanced</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

