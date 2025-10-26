import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Download, Printer } from "lucide-react";
import { toast } from "sonner";

export default function CorporateTaxReport() {
  const [taxYear, setTaxYear] = useState(new Date().getFullYear().toString());
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date(new Date().getFullYear(), 11, 31).toISOString().split("T")[0]);

  const handleGenerate = () => {
    toast.success("Corporate Tax Report generated");
  };

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon");
  };

  const handleSubmitToFTA = () => {
    toast.info("FTA submission functionality coming soon");
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Corporate Tax Report (UAE)</h1>
          <p className="text-muted-foreground">Corporate tax compliance for UAE Federal Tax Authority</p>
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
          <Button onClick={handleSubmitToFTA}>
            <FileText className="mr-2 h-4 w-4" />
            Submit to FTA
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Tax Period</CardTitle>
          <CardDescription>Select the financial year for corporate tax reporting</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="tax-year">Tax Year</Label>
              <Input
                id="tax-year"
                type="text"
                value={taxYear}
                onChange={(e) => setTaxYear(e.target.value)}
                placeholder="2024"
              />
            </div>
            <div>
              <Label htmlFor="start-date">Financial Year Start</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="end-date">Financial Year End</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleGenerate} className="mt-4">
            Generate Report
          </Button>
        </CardContent>
      </Card>

      {/* Taxable Income Calculation */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Taxable Income Calculation</CardTitle>
          <CardDescription>Computation of taxable income for corporate tax purposes</CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-3">Accounting Profit Before Tax</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b bg-muted/50">
                <td className="py-3 pl-4 font-semibold">Add: Non-Deductible Expenses</td>
                <td className="py-3 text-right"></td>
              </tr>
              <tr className="border-b">
                <td className="py-3 pl-8">Entertainment expenses</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 pl-8">Fines and penalties</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 pl-8">Donations (non-qualifying)</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b bg-muted/50">
                <td className="py-3 pl-4 font-semibold">Less: Tax Exempt Income</td>
                <td className="py-3 text-right"></td>
              </tr>
              <tr className="border-b">
                <td className="py-3 pl-8">Dividend income</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 pl-8">Capital gains (qualifying)</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-t-2 font-bold text-lg">
                <td className="py-3">Taxable Income</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Tax Computation */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Corporate Tax Computation</CardTitle>
          <CardDescription>UAE Corporate Tax @ 9% (for taxable income above AED 375,000)</CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-3">Taxable Income</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">Tax-free threshold (first AED 375,000)</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">Taxable amount above threshold</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">Corporate Tax @ 9%</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">Less: Tax credits and reliefs</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-t-2 font-bold text-lg">
                <td className="py-3">Net Corporate Tax Payable</td>
                <td className="py-3 text-right text-green-600">0.00 AED</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> UAE Corporate Tax applies at 9% on taxable profits exceeding AED 375,000. 
              Small business relief may be available for businesses with revenue below AED 3 million. 
              Tax returns must be filed within 9 months of the financial year end.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Payment Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Tax Payment Schedule</CardTitle>
          <CardDescription>Corporate tax payment deadlines</CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead className="border-b-2">
              <tr className="text-left">
                <th className="pb-2">Payment Type</th>
                <th className="pb-2">Due Date</th>
                <th className="pb-2 text-right">Amount (AED)</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">Advance payment (if applicable)</td>
                <td className="py-2">Within 6 months of year end</td>
                <td className="py-2 text-right">0.00</td>
                <td className="py-2"><span className="text-yellow-600">Pending</span></td>
              </tr>
              <tr className="border-b">
                <td className="py-2">Final tax payment</td>
                <td className="py-2">Within 9 months of year end</td>
                <td className="py-2 text-right">0.00</td>
                <td className="py-2"><span className="text-yellow-600">Pending</span></td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

