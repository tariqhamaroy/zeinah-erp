import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, TrendingUp, BarChart3, PieChart, FileSpreadsheet, DollarSign, Building2, Calculator } from "lucide-react";

export default function Reports() {
  const financialReports = [
    {
      title: "Trial Balance",
      description: "Detailed list of all accounts with debit and credit balances",
      icon: FileText,
      href: "/reports/trial-balance",
      color: "teal"
    },
    {
      title: "Income Statement",
      description: "Profit & Loss statement showing revenue, expenses, and net income",
      icon: TrendingUp,
      href: "/reports/income-statement",
      color: "blue"
    },
    {
      title: "Balance Sheet",
      description: "Statement of financial position showing assets, liabilities, and equity",
      icon: PieChart,
      href: "/reports/balance-sheet",
      color: "purple"
    },
    {
      title: "Cash Flow Statement",
      description: "Analysis of cash inflows and outflows during the period",
      icon: DollarSign,
      href: "/reports/cash-flow",
      color: "green"
    },
    {
      title: "Statement of Changes in Equity",
      description: "Movements in equity accounts including retained earnings",
      icon: BarChart3,
      href: "/reports/equity-statement",
      color: "amber"
    }
  ];

  const taxReports = [
    {
      title: "VAT Report (UAE FTA Form 201)",
      description: "Value Added Tax reporting for Federal Tax Authority",
      icon: FileSpreadsheet,
      href: "/vat-report",
      color: "red"
    },
    {
      title: "Corporate Tax Report",
      description: "UAE Corporate Tax calculation (9% on profits above AED 375,000)",
      icon: Building2,
      href: "/corporate-tax",
      color: "orange"
    }
  ];

  const analysisReports = [
    {
      title: "Financial Ratios Analysis",
      description: "Liquidity, profitability, leverage, and efficiency metrics",
      icon: Calculator,
      href: "/financial-ratios",
      color: "cyan"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { border: string; icon: string; hover: string }> = {
      teal: { border: "border-teal-200", icon: "text-teal-600", hover: "hover:border-teal-400" },
      blue: { border: "border-blue-200", icon: "text-blue-600", hover: "hover:border-blue-400" },
      purple: { border: "border-purple-200", icon: "text-purple-600", hover: "hover:border-purple-400" },
      green: { border: "border-green-200", icon: "text-green-600", hover: "hover:border-green-400" },
      amber: { border: "border-amber-200", icon: "text-amber-600", hover: "hover:border-amber-400" },
      red: { border: "border-red-200", icon: "text-red-600", hover: "hover:border-red-400" },
      orange: { border: "border-orange-200", icon: "text-orange-600", hover: "hover:border-orange-400" },
      cyan: { border: "border-cyan-200", icon: "text-cyan-600", hover: "hover:border-cyan-400" }
    };
    return colors[color] || colors.teal;
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
          Financial Reports
        </h1>
        <p className="text-muted-foreground mt-2">
          IFRS-compliant financial statements, UAE tax reports, and financial analysis
        </p>
      </div>

      {/* Financial Statements Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <FileText className="h-6 w-6 text-teal-600" />
          Financial Statements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {financialReports.map((report) => {
            const Icon = report.icon;
            const colors = getColorClasses(report.color);
            return (
              <Link key={report.href} href={report.href}>
                <Card className={`cursor-pointer transition-all ${colors.border} ${colors.hover} hover:shadow-lg`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${colors.icon}`} />
                      {report.title}
                    </CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tax Reports Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-red-600" />
          UAE Tax Reports
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {taxReports.map((report) => {
            const Icon = report.icon;
            const colors = getColorClasses(report.color);
            return (
              <Link key={report.href} href={report.href}>
                <Card className={`cursor-pointer transition-all ${colors.border} ${colors.hover} hover:shadow-lg`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${colors.icon}`} />
                      {report.title}
                    </CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Analysis Reports Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-cyan-600" />
          Financial Analysis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analysisReports.map((report) => {
            const Icon = report.icon;
            const colors = getColorClasses(report.color);
            return (
              <Link key={report.href} href={report.href}>
                <Card className={`cursor-pointer transition-all ${colors.border} ${colors.hover} hover:shadow-lg`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${colors.icon}`} />
                      {report.title}
                    </CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

