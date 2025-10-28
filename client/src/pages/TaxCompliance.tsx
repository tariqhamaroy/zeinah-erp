import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { FileText, Calculator, Send, Download } from "lucide-react";

export default function TaxCompliance() {
  const [activeTab, setActiveTab] = useState("vat-returns");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [returnPeriod, setReturnPeriod] = useState<"monthly" | "quarterly">("quarterly");

  const { data: vatReturns, refetch: refetchVatReturns } = trpc.vat.listVatReturns.useQuery();
  const { data: vatTransactions } = trpc.vat.listVatTransactions.useQuery({
    startDate: periodStart,
    endDate: periodEnd,
  });
  const { data: corporateTaxReturns } = trpc.vat.listCorporateTaxReturns.useQuery();

  const generateVatReturn = trpc.vat.generateVatReturn.useMutation();
  const submitVatReturn = trpc.vat.submitVatReturn.useMutation();

  const handleGenerateVatReturn = () => {
    if (!periodStart || !periodEnd) {
      toast.error("Please select period start and end dates");
      return;
    }

    generateVatReturn.mutate(
      {
        periodStart,
        periodEnd,
        returnPeriod,
      },
      {
        onSuccess: () => {
          toast.success("VAT Return generated successfully");
          refetchVatReturns();
        },
        onError: (error) => {
          toast.error(`Error: ${error.message}`);
        },
      }
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-AE");
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-teal-700">UAE Tax Compliance</h1>
        <p className="text-gray-600 mt-2">
          Manage VAT Returns (Form 201) and Corporate Tax filings for UAE Federal Tax Authority
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="vat-returns">VAT Returns</TabsTrigger>
          <TabsTrigger value="vat-transactions">VAT Transactions</TabsTrigger>
          <TabsTrigger value="corporate-tax">Corporate Tax</TabsTrigger>
          <TabsTrigger value="settings">Tax Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="vat-returns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Generate VAT Return (Form 201)
              </CardTitle>
              <CardDescription>
                Create a new VAT return for submission to UAE FTA
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Period Start</Label>
                  <Input
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Period End</Label>
                  <Input
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Return Period</Label>
                  <Select value={returnPeriod} onValueChange={(v: any) => setReturnPeriod(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={handleGenerateVatReturn}
                disabled={generateVatReturn.isPending}
                className="bg-teal-600 hover:bg-teal-700"
              >
                <Calculator className="h-4 w-4 mr-2" />
                Generate VAT Return
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>VAT Returns History</CardTitle>
              <CardDescription>All generated VAT returns</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Output VAT (Box 2)</TableHead>
                    <TableHead className="text-right">Input VAT (Box 9)</TableHead>
                    <TableHead className="text-right">Net VAT (Box 11)</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vatReturns?.map((ret) => (
                    <TableRow key={ret.id}>
                      <TableCell>
                        {formatDate(ret.periodStart)} - {formatDate(ret.periodEnd)}
                      </TableCell>
                      <TableCell className="capitalize">{ret.returnPeriod}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(ret.box2StandardVat)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(ret.box9RecoverableVat)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-teal-700">
                        {formatCurrency(ret.box11NetVat)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={ret.status === "submitted" ? "default" : "secondary"}>
                          {ret.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {ret.status === "draft" && (
                          <Button
                            size="sm"
                            onClick={() => submitVatReturn.mutate(
                              { returnId: ret.id },
                              {
                                onSuccess: () => {
                                  toast.success("VAT Return submitted successfully");
                                  refetchVatReturns();
                                },
                              }
                            )}
                            className="bg-teal-600 hover:bg-teal-700"
                          >
                            <Send className="h-3 w-3 mr-1" />
                            Submit
                          </Button>
                        )}
                        {ret.status === "submitted" && (
                          <Button size="sm" variant="outline">
                            <Download className="h-3 w-3 mr-1" />
                            Export
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!vatReturns || vatReturns.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-gray-500">
                        No VAT returns generated yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vat-transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>VAT Transactions</CardTitle>
              <CardDescription>
                All VAT transactions for the selected period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>VAT Type</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead className="text-right">Net Amount</TableHead>
                    <TableHead className="text-right">VAT Amount</TableHead>
                    <TableHead className="text-right">Gross Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vatTransactions?.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell>{formatDate(txn.transactionDate)}</TableCell>
                      <TableCell className="capitalize">{txn.transactionType}</TableCell>
                      <TableCell className="capitalize">{txn.vatType.replace("_", " ")}</TableCell>
                      <TableCell>{txn.invoiceNumber || "-"}</TableCell>
                      <TableCell className="text-right">{formatCurrency(txn.netAmount)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(txn.vatAmount)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(txn.grossAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!vatTransactions || vatTransactions.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-gray-500">
                        No VAT transactions found for the selected period
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="corporate-tax" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Corporate Tax Returns</CardTitle>
              <CardDescription>
                UAE Corporate Tax (9% on profits above AED 375,000)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tax Year</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Accounting Profit</TableHead>
                    <TableHead className="text-right">Taxable Income</TableHead>
                    <TableHead className="text-right">Tax Due (9%)</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {corporateTaxReturns?.map((ret) => (
                    <TableRow key={ret.id}>
                      <TableCell className="font-medium">{ret.taxYear}</TableCell>
                      <TableCell>
                        {formatDate(ret.periodStart)} - {formatDate(ret.periodEnd)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(ret.accountingProfit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(ret.taxableIncome)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-teal-700">
                        {formatCurrency(ret.taxDue)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={ret.status === "submitted" ? "default" : "secondary"}>
                          {ret.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!corporateTaxReturns || corporateTaxReturns.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500">
                        No corporate tax returns filed yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">UAE Corporate Tax Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-blue-800">
              <p>
                <strong>Tax Rate:</strong> 9% on taxable profits
              </p>
              <p>
                <strong>Tax-Free Threshold:</strong> AED 375,000 per year
              </p>
              <p>
                <strong>Applicability:</strong> All UAE businesses (except oil & gas and branches of foreign banks)
              </p>
              <p>
                <strong>Filing Deadline:</strong> Within 9 months of financial year-end
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Tax Settings</CardTitle>
              <CardDescription>Configure tax-related settings for your company</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tax Registration Number (TRN)</Label>
                  <Input placeholder="Enter TRN" />
                </div>
                <div>
                  <Label>VAT Filing Frequency</Label>
                  <Select defaultValue="quarterly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Financial Year End</Label>
                  <Input type="date" />
                </div>
                <div>
                  <Label>Default VAT Rate (%)</Label>
                  <Input type="number" defaultValue="5" />
                </div>
              </div>
              <Button className="bg-teal-600 hover:bg-teal-700">Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
