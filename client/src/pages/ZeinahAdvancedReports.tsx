import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Printer, TrendingUp, PieChart } from "lucide-react";
import { toast } from "sonner";

interface CashFlowReport {
  period: string;
  operatingActivities: { name: string; amount: number }[];
  investingActivities: { name: string; amount: number }[];
  financingActivities: { name: string; amount: number }[];
  netCashFlow: number;
  beginningCash: number;
  endingCash: number;
}

interface EquityStatementReport {
  period: string;
  openingBalance: number;
  netProfit: number;
  dividends: number;
  otherChanges: number;
  closingBalance: number;
}

interface FinancialRatios {
  liquidity: { name: string; value: number; benchmark: number }[];
  profitability: { name: string; value: number; benchmark: number }[];
  efficiency: { name: string; value: number; benchmark: number }[];
  leverage: { name: string; value: number; benchmark: number }[];
}

const mockCashFlow: CashFlowReport = {
  period: "2025-01-01 to 2025-10-28",
  operatingActivities: [
    { name: "Net Profit", amount: 68000 },
    { name: "Depreciation", amount: 5000 },
    { name: "Change in Receivables", amount: -10000 },
    { name: "Change in Payables", amount: 8000 },
  ],
  investingActivities: [
    { name: "Purchase of Equipment", amount: -20000 },
    { name: "Sale of Assets", amount: 5000 },
  ],
  financingActivities: [
    { name: "Loan Repayment", amount: -15000 },
    { name: "Dividend Payment", amount: -10000 },
  ],
  netCashFlow: 31000,
  beginningCash: 20000,
  endingCash: 51000,
};

const mockEquityStatement: EquityStatementReport = {
  period: "2025-01-01 to 2025-10-28",
  openingBalance: 100000,
  netProfit: 68000,
  dividends: -10000,
  otherChanges: 2000,
  closingBalance: 160000,
};

const mockRatios: FinancialRatios = {
  liquidity: [
    { name: "Current Ratio", value: 2.5, benchmark: 1.5 },
    { name: "Quick Ratio", value: 2.0, benchmark: 1.0 },
    { name: "Cash Ratio", value: 1.8, benchmark: 0.5 },
  ],
  profitability: [
    { name: "Gross Profit Margin", value: 46.7, benchmark: 40 },
    { name: "Net Profit Margin", value: 34, benchmark: 20 },
    { name: "Return on Assets (ROA)", value: 37.8, benchmark: 10 },
    { name: "Return on Equity (ROE)", value: 42.5, benchmark: 15 },
  ],
  efficiency: [
    { name: "Asset Turnover", value: 1.11, benchmark: 1.0 },
    { name: "Receivables Turnover", value: 6.67, benchmark: 5.0 },
    { name: "Inventory Turnover", value: 8.0, benchmark: 6.0 },
  ],
  leverage: [
    { name: "Debt-to-Equity Ratio", value: 0.38, benchmark: 0.5 },
    { name: "Debt-to-Assets Ratio", value: 0.28, benchmark: 0.4 },
    { name: "Interest Coverage", value: 8.5, benchmark: 3.0 },
  ],
};

export default function ZeinahAdvancedReports() {
  const [activeTab, setActiveTab] = useState("cash-flow");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleDownload = () => {
    toast.success("Report downloaded as PDF");
  };

  const calculateOperatingCash = () => {
    return mockCashFlow.operatingActivities.reduce((sum, item) => sum + item.amount, 0);
  };

  const calculateInvestingCash = () => {
    return mockCashFlow.investingActivities.reduce((sum, item) => sum + item.amount, 0);
  };

  const calculateFinancingCash = () => {
    return mockCashFlow.financingActivities.reduce((sum, item) => sum + item.amount, 0);
  };

  const getRatioStatus = (value: number, benchmark: number) => {
    if (value >= benchmark) return { color: "text-green-600", bg: "bg-green-50" };
    if (value >= benchmark * 0.8) return { color: "text-yellow-600", bg: "bg-yellow-50" };
    return { color: "text-red-600", bg: "bg-red-50" };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Advanced Reports</h2>
          <p className="text-slate-600 mt-1">Cash flow, equity analysis, and financial ratios</p>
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
                Refresh Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cash-flow">Cash Flow Statement</TabsTrigger>
          <TabsTrigger value="equity">Equity Statement</TabsTrigger>
          <TabsTrigger value="ratios">Financial Ratios</TabsTrigger>
        </TabsList>

        {/* Cash Flow Statement */}
        <TabsContent value="cash-flow" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Cash Flow Statement</CardTitle>
              <CardDescription>Period: {mockCashFlow.period}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Operating Activities */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4 text-lg">OPERATING ACTIVITIES</h4>
                <div className="space-y-2 mb-4">
                  {mockCashFlow.operatingActivities.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-900">
                      <span className="text-sm">{item.name}</span>
                      <span className={`text-sm font-semibold ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                        AED {item.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between bg-blue-50 p-3 rounded border border-blue-200 font-bold">
                  <span>Net Cash from Operating Activities</span>
                  <span className="text-blue-600">AED {calculateOperatingCash().toFixed(2)}</span>
                </div>
              </div>

              {/* Investing Activities */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4 text-lg">INVESTING ACTIVITIES</h4>
                <div className="space-y-2 mb-4">
                  {mockCashFlow.investingActivities.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-900">
                      <span className="text-sm">{item.name}</span>
                      <span className={`text-sm font-semibold ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                        AED {item.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between bg-orange-50 p-3 rounded border border-orange-200 font-bold">
                  <span>Net Cash from Investing Activities</span>
                  <span className="text-orange-600">AED {calculateInvestingCash().toFixed(2)}</span>
                </div>
              </div>

              {/* Financing Activities */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4 text-lg">FINANCING ACTIVITIES</h4>
                <div className="space-y-2 mb-4">
                  {mockCashFlow.financingActivities.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-900">
                      <span className="text-sm">{item.name}</span>
                      <span className={`text-sm font-semibold ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                        AED {item.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between bg-purple-50 p-3 rounded border border-purple-200 font-bold">
                  <span>Net Cash from Financing Activities</span>
                  <span className="text-purple-600">AED {calculateFinancingCash().toFixed(2)}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                  <p className="text-sm text-slate-600 mb-1">Beginning Cash Balance</p>
                  <p className="text-2xl font-bold text-slate-900">AED {mockCashFlow.beginningCash.toFixed(2)}</p>
                </div>
                <div className="bg-teal-50 p-4 rounded border border-teal-200">
                  <p className="text-sm text-slate-600 mb-1">Net Change in Cash</p>
                  <p className="text-2xl font-bold text-teal-600">AED {mockCashFlow.netCashFlow.toFixed(2)}</p>
                </div>
                <div className="bg-green-50 p-4 rounded border border-green-200">
                  <p className="text-sm text-slate-600 mb-1">Ending Cash Balance</p>
                  <p className="text-2xl font-bold text-green-600">AED {mockCashFlow.endingCash.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Equity Statement */}
        <TabsContent value="equity" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Statement of Changes in Equity</CardTitle>
              <CardDescription>Period: {mockEquityStatement.period}</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="font-semibold text-slate-900">Opening Balance</span>
                  <span className="font-bold text-slate-900">AED {mockEquityStatement.openingBalance.toFixed(2)}</span>
                </div>

                <div className="flex justify-between p-4 bg-green-50 rounded border border-green-200">
                  <span className="font-semibold text-slate-900">Add: Net Profit</span>
                  <span className="font-bold text-green-600">AED {mockEquityStatement.netProfit.toFixed(2)}</span>
                </div>

                <div className="flex justify-between p-4 bg-red-50 rounded border border-red-200">
                  <span className="font-semibold text-slate-900">Less: Dividends Paid</span>
                  <span className="font-bold text-red-600">AED {Math.abs(mockEquityStatement.dividends).toFixed(2)}</span>
                </div>

                <div className="flex justify-between p-4 bg-blue-50 rounded border border-blue-200">
                  <span className="font-semibold text-slate-900">Other Changes</span>
                  <span className="font-bold text-blue-600">AED {mockEquityStatement.otherChanges.toFixed(2)}</span>
                </div>

                <div className="flex justify-between p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded border-2 border-teal-300">
                  <span className="font-bold text-slate-900 text-lg">Closing Balance</span>
                  <span className="font-bold text-teal-600 text-lg">AED {mockEquityStatement.closingBalance.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Ratios */}
        <TabsContent value="ratios" className="space-y-6">
          {/* Liquidity Ratios */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-blue-200">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Liquidity Ratios
              </CardTitle>
              <CardDescription>Ability to meet short-term obligations</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-4">
                {mockRatios.liquidity.map((ratio, idx) => {
                  const status = getRatioStatus(ratio.value, ratio.benchmark);
                  return (
                    <div key={idx} className={`p-4 rounded border-2 ${status.bg} border-blue-200`}>
                      <p className="text-sm text-slate-600 mb-2">{ratio.name}</p>
                      <p className={`text-2xl font-bold ${status.color} mb-2`}>{ratio.value.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">Benchmark: {ratio.benchmark.toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Profitability Ratios */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200">
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-green-600" />
                Profitability Ratios
              </CardTitle>
              <CardDescription>Efficiency in generating profits</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-4">
                {mockRatios.profitability.map((ratio, idx) => {
                  const status = getRatioStatus(ratio.value, ratio.benchmark);
                  return (
                    <div key={idx} className={`p-4 rounded border-2 ${status.bg} border-green-200`}>
                      <p className="text-sm text-slate-600 mb-2">{ratio.name}</p>
                      <p className={`text-2xl font-bold ${status.color} mb-2`}>{ratio.value.toFixed(2)}%</p>
                      <p className="text-xs text-slate-500">Benchmark: {ratio.benchmark.toFixed(2)}%</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Efficiency Ratios */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-200">
              <CardTitle>Efficiency Ratios</CardTitle>
              <CardDescription>Effectiveness in using assets</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-4">
                {mockRatios.efficiency.map((ratio, idx) => {
                  const status = getRatioStatus(ratio.value, ratio.benchmark);
                  return (
                    <div key={idx} className={`p-4 rounded border-2 ${status.bg} border-orange-200`}>
                      <p className="text-sm text-slate-600 mb-2">{ratio.name}</p>
                      <p className={`text-2xl font-bold ${status.color} mb-2`}>{ratio.value.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">Benchmark: {ratio.benchmark.toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Leverage Ratios */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-red-50 to-pink-50 border-b border-red-200">
              <CardTitle>Leverage Ratios</CardTitle>
              <CardDescription>Financial stability and solvency</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-4">
                {mockRatios.leverage.map((ratio, idx) => {
                  const status = getRatioStatus(ratio.value, ratio.benchmark);
                  return (
                    <div key={idx} className={`p-4 rounded border-2 ${status.bg} border-red-200`}>
                      <p className="text-sm text-slate-600 mb-2">{ratio.name}</p>
                      <p className={`text-2xl font-bold ${status.color} mb-2`}>{ratio.value.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">Benchmark: {ratio.benchmark.toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

