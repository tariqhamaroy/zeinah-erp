import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, AlertCircle, CheckCircle, Calendar } from "lucide-react";
import { toast } from "sonner";

interface VATReturn {
  period: string;
  standardRatedSales: number;
  zeroRatedSales: number;
  exemptSales: number;
  totalSales: number;
  standardRatedPurchases: number;
  zeroRatedPurchases: number;
  exemptPurchases: number;
  totalPurchases: number;
  outputVAT: number;
  inputVAT: number;
  vatPayable: number;
  reverseChargeAmount: number;
}

interface CorporateTaxReturn {
  taxYear: string;
  grossProfit: number;
  operatingExpenses: number;
  ebitda: number;
  depreciation: number;
  interestExpense: number;
  taxableIncome: number;
  taxableIncomeThreshold: number;
  taxRate: number;
  corporateTaxPayable: number;
  exemptionAmount: number;
}

interface TaxCompliance {
  vatReturns: VATReturn[];
  corporateTaxReturns: CorporateTaxReturn[];
  filingStatus: { [key: string]: "pending" | "submitted" | "approved" };
}

const mockVATReturn: VATReturn = {
  period: "Q4 2025 (Oct-Dec)",
  standardRatedSales: 500000,
  zeroRatedSales: 200000,
  exemptSales: 50000,
  totalSales: 750000,
  standardRatedPurchases: 300000,
  zeroRatedPurchases: 100000,
  exemptPurchases: 25000,
  totalPurchases: 425000,
  outputVAT: 50000, // 10% of standard rated sales
  inputVAT: 30000, // 10% of standard rated purchases
  vatPayable: 20000, // Output VAT - Input VAT
  reverseChargeAmount: 0,
};

const mockCorporateTax: CorporateTaxReturn = {
  taxYear: "2025",
  grossProfit: 750000,
  operatingExpenses: 300000,
  ebitda: 450000,
  depreciation: 50000,
  interestExpense: 20000,
  taxableIncome: 380000,
  taxableIncomeThreshold: 375000,
  taxRate: 9,
  corporateTaxPayable: 34200, // (380000 - 375000) * 9% + (375000 * 0%)
  exemptionAmount: 375000,
};

export default function ZeinahTaxCompliance() {
  const [activeTab, setActiveTab] = useState("vat-return");
  const [selectedPeriod, setSelectedPeriod] = useState("Q4 2025");
  const [selectedYear, setSelectedYear] = useState("2025");

  const handleGenerateReturn = () => {
    toast.success("Tax return generated successfully");
  };

  const handleSubmitReturn = () => {
    toast.success("Tax return submitted to FTA");
  };

  const handleDownloadReturn = () => {
    toast.success("Tax return downloaded as PDF");
  };

  const calculateVATCompliance = () => {
    const totalTaxableTransactions = mockVATReturn.standardRatedSales + mockVATReturn.standardRatedPurchases;
    const compliance = ((mockVATReturn.outputVAT + mockVATReturn.inputVAT) / (totalTaxableTransactions * 0.1)) * 100;
    return Math.min(compliance, 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Tax Compliance</h2>
          <p className="text-slate-600 mt-1">UAE VAT & Corporate Tax management</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleGenerateReturn}
            variant="outline"
            className="border-teal-300 hover:bg-teal-50"
          >
            <FileText className="w-4 h-4 mr-2" />
            Generate Return
          </Button>
          <Button
            onClick={handleDownloadReturn}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      {/* Compliance Status Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">VAT Compliance</p>
                <p className="text-3xl font-bold text-green-600">{calculateVATCompliance().toFixed(1)}%</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Next VAT Filing</p>
                <p className="text-3xl font-bold text-blue-600">31 Jan 2026</p>
              </div>
              <Calendar className="w-12 h-12 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Tax Liability</p>
                <p className="text-3xl font-bold text-orange-600">AED {(mockVATReturn.vatPayable + mockCorporateTax.corporateTaxPayable).toFixed(0)}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tax Compliance Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="vat-return">VAT Return (Form 201)</TabsTrigger>
          <TabsTrigger value="corporate-tax">Corporate Tax Return</TabsTrigger>
        </TabsList>

        {/* VAT Return */}
        <TabsContent value="vat-return" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>VAT Return - Form 201</CardTitle>
              <CardDescription>FTA-Compliant VAT Return for {selectedPeriod}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Period Selection */}
              <div>
                <Label htmlFor="vat-period">VAT Period</Label>
                <select
                  id="vat-period"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="w-full mt-2 px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:border-teal-500"
                >
                  <option>Q1 2025 (Jan-Mar)</option>
                  <option>Q2 2025 (Apr-Jun)</option>
                  <option>Q3 2025 (Jul-Sep)</option>
                  <option selected>Q4 2025 (Oct-Dec)</option>
                </select>
              </div>

              {/* Sales Section */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">SALES (SUPPLIES)</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Standard Rated Sales (5% or 10%)</span>
                    <span className="font-semibold">AED {mockVATReturn.standardRatedSales.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Zero Rated Sales</span>
                    <span className="font-semibold">AED {mockVATReturn.zeroRatedSales.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Exempt Supplies</span>
                    <span className="font-semibold">AED {mockVATReturn.exemptSales.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-blue-50 rounded border-2 border-blue-200 font-bold">
                    <span>Total Sales</span>
                    <span>AED {mockVATReturn.totalSales.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Purchases Section */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">PURCHASES (ACQUISITIONS)</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Standard Rated Purchases</span>
                    <span className="font-semibold">AED {mockVATReturn.standardRatedPurchases.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Zero Rated Purchases</span>
                    <span className="font-semibold">AED {mockVATReturn.zeroRatedPurchases.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Exempt Purchases</span>
                    <span className="font-semibold">AED {mockVATReturn.exemptPurchases.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-orange-50 rounded border-2 border-orange-200 font-bold">
                    <span>Total Purchases</span>
                    <span>AED {mockVATReturn.totalPurchases.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* VAT Calculation */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">VAT CALCULATION</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-green-50 rounded border border-green-200">
                    <span className="text-slate-900">Output VAT (10% of standard rated sales)</span>
                    <span className="font-semibold text-green-600">AED {mockVATReturn.outputVAT.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-red-50 rounded border border-red-200">
                    <span className="text-slate-900">Input VAT (10% of standard rated purchases)</span>
                    <span className="font-semibold text-red-600">AED {mockVATReturn.inputVAT.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gradient-to-r from-teal-50 to-cyan-50 rounded border-2 border-teal-300 font-bold text-lg">
                    <span>VAT Payable / (Refundable)</span>
                    <span className={mockVATReturn.vatPayable >= 0 ? "text-teal-600" : "text-green-600"}>
                      AED {mockVATReturn.vatPayable.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 border-t">
                <Button
                  onClick={handleGenerateReturn}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                >
                  Generate Form 201
                </Button>
                <Button
                  onClick={handleSubmitReturn}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                >
                  Submit to FTA
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Corporate Tax Return */}
        <TabsContent value="corporate-tax" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-teal-200">
              <CardTitle>Corporate Tax Return</CardTitle>
              <CardDescription>UAE Corporate Tax Calculation for {selectedYear}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Year Selection */}
              <div>
                <Label htmlFor="tax-year">Tax Year</Label>
                <select
                  id="tax-year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full mt-2 px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:border-teal-500"
                >
                  <option>2023</option>
                  <option>2024</option>
                  <option selected>2025</option>
                </select>
              </div>

              {/* Income Calculation */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">INCOME CALCULATION</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Gross Profit</span>
                    <span className="font-semibold">AED {mockCorporateTax.grossProfit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Less: Operating Expenses</span>
                    <span className="font-semibold">AED {mockCorporateTax.operatingExpenses.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-blue-50 rounded border-2 border-blue-200 font-bold">
                    <span>EBITDA</span>
                    <span>AED {mockCorporateTax.ebitda.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Adjustments */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">ADJUSTMENTS</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Less: Depreciation</span>
                    <span className="font-semibold">AED {mockCorporateTax.depreciation.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Less: Interest Expense</span>
                    <span className="font-semibold">AED {mockCorporateTax.interestExpense.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-orange-50 rounded border-2 border-orange-200 font-bold">
                    <span>Taxable Income</span>
                    <span>AED {mockCorporateTax.taxableIncome.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Tax Calculation */}
              <div className="border-t pt-6">
                <h4 className="font-bold text-slate-900 mb-4 text-lg">TAX CALCULATION</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Taxable Income Threshold (Exempt)</span>
                    <span className="font-semibold">AED {mockCorporateTax.exemptionAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Taxable Amount Above Threshold</span>
                    <span className="font-semibold">AED {(mockCorporateTax.taxableIncome - mockCorporateTax.exemptionAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="text-slate-900">Tax Rate</span>
                    <span className="font-semibold">{mockCorporateTax.taxRate}%</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded border-2 border-red-300 font-bold text-lg">
                    <span>Corporate Tax Payable</span>
                    <span className="text-red-600">AED {mockCorporateTax.corporateTaxPayable.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Tax Compliance Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> UAE Corporate Tax applies to taxable income above AED 375,000 at a rate of 9%. The first AED 375,000 of taxable income is exempt from corporate tax.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 border-t">
                <Button
                  onClick={handleGenerateReturn}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                >
                  Generate Return
                </Button>
                <Button
                  onClick={handleSubmitReturn}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                >
                  Submit to FTA
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

