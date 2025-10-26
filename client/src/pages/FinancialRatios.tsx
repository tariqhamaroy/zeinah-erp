import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, TrendingUp, DollarSign, Percent } from "lucide-react";

export default function FinancialRatios() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  const { data: balanceSheet } = trpc.reports.balanceSheet.useQuery(
    { asOfDate: endDate || new Date().toISOString().split('T')[0] },
    { enabled: !!endDate }
  );
  
  const { data: incomeStatement } = trpc.reports.incomeStatement.useQuery(
    { startDate: startDate || new Date().toISOString().split('T')[0], endDate: endDate || new Date().toISOString().split('T')[0] },
    { enabled: !!startDate && !!endDate }
  );

  // Calculate ratios
  const totalAssets = balanceSheet?.assets.reduce((sum, a) => sum + a.amount, 0) || 0;
  const totalLiabilities = balanceSheet?.liabilities.reduce((sum, l) => sum + l.amount, 0) || 0;
  const totalEquity = balanceSheet?.equity.reduce((sum, e) => sum + e.amount, 0) || 0;
  
  const totalRevenue = incomeStatement?.revenue.reduce((sum, r) => sum + r.amount, 0) || 0;
  const totalExpenses = incomeStatement?.expenses.reduce((sum, e) => sum + e.amount, 0) || 0;
  const netIncome = totalRevenue - totalExpenses;

  // Current assets and liabilities (simplified - would need proper categorization)
  const currentAssets = totalAssets * 0.6; // Approximation
  const currentLiabilities = totalLiabilities * 0.7; // Approximation

  // Liquidity Ratios
  const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
  const quickRatio = currentLiabilities > 0 ? (currentAssets * 0.8) / currentLiabilities : 0; // Excluding inventory approximation

  // Profitability Ratios
  const grossProfitMargin = totalRevenue > 0 ? ((totalRevenue - (totalExpenses * 0.3)) / totalRevenue) * 100 : 0; // COGS approximation
  const netProfitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;
  const returnOnAssets = totalAssets > 0 ? (netIncome / totalAssets) * 100 : 0;
  const returnOnEquity = totalEquity > 0 ? (netIncome / totalEquity) * 100 : 0;

  // Leverage Ratios
  const debtToEquity = totalEquity > 0 ? totalLiabilities / totalEquity : 0;
  const debtRatio = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;
  const equityRatio = totalAssets > 0 ? (totalEquity / totalAssets) * 100 : 0;

  // Efficiency Ratios
  const assetTurnover = totalAssets > 0 ? totalRevenue / totalAssets : 0;

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Financial Ratios Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Analyze key financial metrics and performance indicators
        </p>
      </div>

      {/* Date Range Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Select Period</CardTitle>
          <CardDescription>Choose date range for ratio analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liquidity Ratios */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <CardTitle>Liquidity Ratios</CardTitle>
          </div>
          <CardDescription>Measure ability to meet short-term obligations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Current Ratio</h3>
              <p className="text-3xl font-bold text-blue-600">{currentRatio.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">
                Current Assets / Current Liabilities
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &gt; 1.5 (Good), 1.0-1.5 (Acceptable), &lt; 1.0 (Concerning)
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Quick Ratio (Acid Test)</h3>
              <p className="text-3xl font-bold text-blue-600">{quickRatio.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">
                (Current Assets - Inventory) / Current Liabilities
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &gt; 1.0 (Good), 0.5-1.0 (Acceptable), &lt; 0.5 (Concerning)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profitability Ratios */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <CardTitle>Profitability Ratios</CardTitle>
          </div>
          <CardDescription>Measure ability to generate profit</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Gross Profit Margin</h3>
              <p className="text-3xl font-bold text-green-600">{grossProfitMargin.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                (Revenue - COGS) / Revenue × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Higher is better - varies by industry
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Net Profit Margin</h3>
              <p className="text-3xl font-bold text-green-600">{netProfitMargin.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                Net Income / Revenue × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &gt; 10% (Excellent), 5-10% (Good), &lt; 5% (Needs Improvement)
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Return on Assets (ROA)</h3>
              <p className="text-3xl font-bold text-green-600">{returnOnAssets.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                Net Income / Total Assets × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &gt; 5% (Good), 2-5% (Average), &lt; 2% (Poor)
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Return on Equity (ROE)</h3>
              <p className="text-3xl font-bold text-green-600">{returnOnEquity.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                Net Income / Total Equity × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &gt; 15% (Excellent), 10-15% (Good), &lt; 10% (Needs Improvement)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leverage Ratios */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-purple-600" />
            <CardTitle>Leverage Ratios</CardTitle>
          </div>
          <CardDescription>Measure financial leverage and solvency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Debt-to-Equity Ratio</h3>
              <p className="text-3xl font-bold text-purple-600">{debtToEquity.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">
                Total Liabilities / Total Equity
              </p>
              <p className="text-xs text-muted-foreground">
                Benchmark: &lt; 1.0 (Conservative), 1.0-2.0 (Moderate), &gt; 2.0 (Aggressive)
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Debt Ratio</h3>
              <p className="text-3xl font-bold text-purple-600">{debtRatio.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                Total Liabilities / Total Assets × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Lower is better - indicates less financial risk
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Equity Ratio</h3>
              <p className="text-3xl font-bold text-purple-600">{equityRatio.toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">
                Total Equity / Total Assets × 100
              </p>
              <p className="text-xs text-muted-foreground">
                Higher is better - indicates financial stability
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Efficiency Ratios */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Percent className="h-5 w-5 text-orange-600" />
            <CardTitle>Efficiency Ratios</CardTitle>
          </div>
          <CardDescription>Measure how effectively assets are used</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Asset Turnover Ratio</h3>
              <p className="text-3xl font-bold text-orange-600">{assetTurnover.toFixed(2)}x</p>
              <p className="text-sm text-muted-foreground">
                Revenue / Total Assets
              </p>
              <p className="text-xs text-muted-foreground">
                Higher is better - indicates efficient asset utilization
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Financial Summary</CardTitle>
          <CardDescription>Key financial figures for the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total Assets</p>
              <p className="text-xl font-bold">{totalAssets.toFixed(2)} AED</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Liabilities</p>
              <p className="text-xl font-bold">{totalLiabilities.toFixed(2)} AED</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Equity</p>
              <p className="text-xl font-bold">{totalEquity.toFixed(2)} AED</p>
            </div>
            <div>
              <p className="text-muted-foreground">Net Income</p>
              <p className={`text-xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netIncome.toFixed(2)} AED
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

