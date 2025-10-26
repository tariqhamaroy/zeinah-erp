import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowLeft, FileText, TrendingUp } from "lucide-react";

export default function Reports() {
  const [, setLocation] = useLocation();

  const reports = [
    { name: "Trial Balance", description: "Verify that total debits equal total credits", available: false },
    { name: "Income Statement", description: "Profit & Loss statement (IFRS compliant)", available: false },
    { name: "Balance Sheet", description: "Assets = Liabilities + Equity", available: false },
    { name: "Cash Flow Statement", description: "IFRS format cash flow analysis", available: false },
    { name: "Equity Statement", description: "Changes in equity over time", available: false },
    { name: "VAT Report", description: "UAE FTA compliant VAT return", available: false },
    { name: "Corporate Tax Report", description: "UAE Corporate Tax calculation", available: false },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Financial Reports</h1>
              <p className="text-sm text-slate-600">IFRS-compliant reports and UAE tax compliance</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => (
            <Card key={report.name} className={!report.available ? "opacity-60" : ""}>
              <CardHeader>
                <FileText className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle className="text-lg">{report.name}</CardTitle>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {report.available ? (
                  <Button className="w-full">Generate Report</Button>
                ) : (
                  <Button className="w-full" variant="outline" disabled>Coming in Phase 5</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
