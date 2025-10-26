import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Printer } from "lucide-react";
import { toast } from "sonner";

export default function VATReport() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);
  const [vatPeriod, setVatPeriod] = useState("monthly");

  const handleGenerate = () => {
    toast.success("VAT Report generated");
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
          <h1 className="text-3xl font-bold">VAT Report (UAE FTA)</h1>
          <p className="text-muted-foreground">Value Added Tax reporting for UAE Federal Tax Authority</p>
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
          <CardTitle>Report Parameters</CardTitle>
          <CardDescription>Select the VAT period and date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="vat-period">VAT Period</Label>
              <Select value={vatPeriod} onValueChange={setVatPeriod}>
                <SelectTrigger id="vat-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="end-date">End Date</Label>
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

      <div className="grid md:grid-cols-2 gap-6">
        {/* VAT on Sales */}
        <Card>
          <CardHeader>
            <CardTitle>VAT on Sales (Output VAT)</CardTitle>
            <CardDescription>Standard rated sales @ 5%</CardDescription>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="border-b-2">
                <tr className="text-left">
                  <th className="pb-2">Description</th>
                  <th className="pb-2 text-right">Amount (AED)</th>
                  <th className="pb-2 text-right">VAT (AED)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2">Standard rated sales</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">Zero rated sales</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">Exempt sales</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">-</td>
                </tr>
                <tr className="font-bold border-t-2">
                  <td className="py-2">Total Output VAT</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* VAT on Purchases */}
        <Card>
          <CardHeader>
            <CardTitle>VAT on Purchases (Input VAT)</CardTitle>
            <CardDescription>Recoverable VAT on expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="border-b-2">
                <tr className="text-left">
                  <th className="pb-2">Description</th>
                  <th className="pb-2 text-right">Amount (AED)</th>
                  <th className="pb-2 text-right">VAT (AED)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2">Standard rated purchases</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">Imports subject to VAT</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
                <tr className="font-bold border-t-2">
                  <td className="py-2">Total Input VAT</td>
                  <td className="py-2 text-right">0.00</td>
                  <td className="py-2 text-right">0.00</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* VAT Summary */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>VAT Return Summary</CardTitle>
          <CardDescription>Net VAT payable/refundable</CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-3 font-semibold">Total Output VAT (Box 1)</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 font-semibold">Total Input VAT (Box 2)</td>
                <td className="py-3 text-right">0.00 AED</td>
              </tr>
              <tr className="border-t-2 font-bold text-lg">
                <td className="py-3">Net VAT Payable/(Refundable)</td>
                <td className="py-3 text-right text-green-600">0.00 AED</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> This report is prepared in accordance with UAE Federal Tax Authority (FTA) 
              requirements. Please review carefully before submission. VAT returns must be submitted within 28 days 
              of the end of the tax period.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

