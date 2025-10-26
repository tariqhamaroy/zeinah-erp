import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FileText, Send } from "lucide-react";
import { toast } from "sonner";

export default function TaxCompliance() {
  const [periodStart, setPeriodStart] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [periodEnd, setPeriodEnd] = useState(new Date().toISOString().split("T")[0]);
  const [returnPeriod, setReturnPeriod] = useState<"monthly" | "quarterly">("quarterly");

  const { data: vatReturns, refetch: refetchVatReturns } = trpc.vat.listVatReturns.useQuery();
  const { data: corporateTaxReturns } = trpc.vat.listCorporateTaxReturns.useQuery();

  const generateVatReturn = trpc.vat.generateVatReturn.useMutation({
    onSuccess: () => {
      toast.success("VAT Return generated successfully");
      refetchVatReturns();
    },
    onError: (error) => {
      toast.error(`Failed to generate VAT Return: ${error.message}`);
    },
  });

  const submitVatReturn = trpc.vat.submitVatReturn.useMutation({
    onSuccess: () => {
      toast.success("VAT Return submitted successfully");
      refetchVatReturns();
    },
  });

  const handleGenerateVatReturn = () => {
    generateVatReturn.mutate({
      periodStart,
      periodEnd,
      returnPeriod,
    });
  };

  const handleSubmitReturn = (returnId: number) => {
    if (confirm("Are you sure you want to submit this VAT Return to FTA?")) {
      submitVatReturn.mutate({ returnId });
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Tax Compliance</h1>
        <p className="text-muted-foreground">UAE VAT and Corporate Tax management</p>
      </div>

      <Tabs defaultValue="vat_returns">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="vat_returns">VAT Returns (Form 201)</TabsTrigger>
          <TabsTrigger value="corporate_tax">Corporate Tax</TabsTrigger>
        </TabsList>

        <TabsContent value="vat_returns">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Generate New VAT Return</CardTitle>
              <CardDescription>Create VAT return for submission to UAE FTA</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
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
                  <Select value={returnPeriod} onValueChange={(value: "monthly" | "quarterly") => setReturnPeriod(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={handleGenerateVatReturn} disabled={generateVatReturn.isPending}>
                    <FileText className="mr-2 h-4 w-4" />
                    Generate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {vatReturns?.map((ret: any) => (
              <Card key={ret.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {new Date(ret.periodStart).toLocaleDateString()} - {new Date(ret.periodEnd).toLocaleDateString()}
                      </CardTitle>
                      <CardDescription>{ret.returnPeriod} Return</CardDescription>
                    </div>
                    <Badge variant={ret.status === "submitted" ? "default" : "outline"}>
                      {ret.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3 text-teal-700">Output VAT (Sales)</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Box 1: Standard Supplies</span>
                          <span className="font-mono">{ret.box1StandardSupplies.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Box 2: Output VAT</span>
                          <span className="font-mono text-teal-700">{ret.box2StandardVat.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Box 4: Zero-Rated</span>
                          <span className="font-mono">{ret.box4ZeroRatedSupplies.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Box 5: Exempt</span>
                          <span className="font-mono">{ret.box5ExemptSupplies.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3 text-blue-700">Input VAT (Purchases)</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Box 6: Imports</span>
                          <span className="font-mono">{ret.box6GoodsImported.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Box 8: Standard Expenses</span>
                          <span className="font-mono">{ret.box8StandardExpenses.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Box 9: Recoverable VAT</span>
                          <span className="font-mono text-blue-700">{ret.box9RecoverableVat.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-lg">Box 11: Net VAT</span>
                      <span className={`font-bold text-xl font-mono ${ret.box11NetVat >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {ret.box11NetVat >= 0 ? '+' : ''}{ret.box11NetVat.toFixed(2)} AED
                      </span>
                    </div>
                    {ret.status === "draft" && (
                      <Button onClick={() => handleSubmitReturn(ret.id)} className="w-full">
                        <Send className="mr-2 h-4 w-4" />
                        Submit to FTA
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {!vatReturns?.length && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No VAT returns generated yet. Generate your first return above.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="corporate_tax">
          <Card>
            <CardHeader>
              <CardTitle>Corporate Tax Returns</CardTitle>
              <CardDescription>UAE Corporate Tax (9% on taxable income above 375,000 AED)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {corporateTaxReturns?.map((ret: any) => (
                  <Card key={ret.id}>
                    <CardHeader>
                      <div className="flex justify-between">
                        <CardTitle>Tax Year {ret.taxYear}</CardTitle>
                        <Badge>{ret.status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Accounting Profit</span>
                          <span className="font-mono">{ret.accountingProfit.toFixed(2)} AED</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax Adjustments</span>
                          <span className="font-mono">{ret.taxAdjustments.toFixed(2)} AED</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Taxable Income</span>
                          <span className="font-mono">{ret.taxableIncome.toFixed(2)} AED</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Tax-Free Threshold</span>
                          <span className="font-mono">{ret.taxFreeThreshold.toFixed(2)} AED</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Taxable Amount @ 9%</span>
                          <span className="font-mono">{ret.taxableAmount.toFixed(2)} AED</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                          <span>Tax Due</span>
                          <span className="font-mono text-red-600">{ret.taxDue.toFixed(2)} AED</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {!corporateTaxReturns?.length && (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="mb-2">No corporate tax returns calculated yet</p>
                    <p className="text-sm">Returns are generated from annual financial statements</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

