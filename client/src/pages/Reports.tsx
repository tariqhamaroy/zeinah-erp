import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, TrendingUp, BarChart3, PieChart, DollarSign } from "lucide-react";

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

  const getColorClasses = (color: string) => {
    const colors: Record<string, { border: string; icon: string; hover: string }> = {
      teal: { border: "border-teal-200", icon: "text-teal-600", hover: "hover:border-teal-400" },
      blue: { border: "border-blue-200", icon: "text-blue-600", hover: "hover:border-blue-400" },
      purple: { border: "border-purple-200", icon: "text-purple-600", hover: "hover:border-purple-400" },
      green: { border: "border-green-200", icon: "text-green-600", hover: "hover:border-green-400" },
      amber: { border: "border-amber-200", icon: "text-amber-600", hover: "hover:border-amber-400" }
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
          IFRS-compliant financial statements for your business
        </p>
      </div>

      {/* Financial Statements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {financialReports.map((report) => {
          const Icon = report.icon;
          const colors = getColorClasses(report.color);
          return (
            <Link key={report.href} href={report.href}>
              <Card className={`cursor-pointer transition-all ${colors.border} ${colors.hover} hover:shadow-lg h-full`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className={`h-6 w-6 ${colors.icon}`} />
                    {report.title}
                  </CardTitle>
                  <CardDescription className="mt-2">{report.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Info Note */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> VAT Reports, Corporate Tax Reports, and Financial Ratios Analysis are available from their respective menu items in the sidebar.
        </p>
      </div>
    </div>
  );
}

