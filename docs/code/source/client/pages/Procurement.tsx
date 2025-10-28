import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Package, FileText, CreditCard, Users } from "lucide-react";

export default function Procurement() {
  const [activeTab, setActiveTab] = useState("suppliers");
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Procurement Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage suppliers, purchase orders, invoices, and payments
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="suppliers">
            <Users className="h-4 w-4 mr-2" />
            Suppliers
          </TabsTrigger>
          <TabsTrigger value="purchase-orders">
            <Package className="h-4 w-4 mr-2" />
            Purchase Orders
          </TabsTrigger>
          <TabsTrigger value="purchase-invoices">
            <FileText className="h-4 w-4 mr-2" />
            Purchase Invoices
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="h-4 w-4 mr-2" />
            Supplier Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suppliers">
          <SuppliersTab />
        </TabsContent>

        <TabsContent value="purchase-orders">
          <PurchaseOrdersTab />
        </TabsContent>

        <TabsContent value="purchase-invoices">
          <PurchaseInvoicesTab />
        </TabsContent>

        <TabsContent value="payments">
          <SupplierPaymentsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SuppliersTab() {
  const { data: suppliers, isLoading, refetch } = trpc.procurement.listSuppliers.useQuery();
  const createSupplier = trpc.procurement.createSupplier.useMutation();
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createSupplier.mutateAsync({
        supplierName: formData.get("supplierName") as string,
        supplierCode: formData.get("supplierCode") as string || undefined,
        contactPerson: formData.get("contactPerson") as string || undefined,
        email: formData.get("email") as string || undefined,
        phone: formData.get("phone") as string || undefined,
        address: formData.get("address") as string || undefined,
        trn: formData.get("trn") as string || undefined,
        paymentTerms: Number(formData.get("paymentTerms")) || 30,
        creditLimit: Number(formData.get("creditLimit")) || 0,
      });
      
      toast.success("Supplier created successfully");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to create supplier");
    }
  };

  if (isLoading) return <div>Loading suppliers...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Suppliers</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Supplier
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Supplier</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplierName">Supplier Name *</Label>
                  <Input id="supplierName" name="supplierName" required />
                </div>
                <div>
                  <Label htmlFor="supplierCode">Supplier Code</Label>
                  <Input id="supplierCode" name="supplierCode" />
                </div>
                <div>
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input id="contactPerson" name="contactPerson" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" />
                </div>
                <div>
                  <Label htmlFor="trn">TRN</Label>
                  <Input id="trn" name="trn" placeholder="Tax Registration Number" />
                </div>
                <div>
                  <Label htmlFor="paymentTerms">Payment Terms (Days)</Label>
                  <Input id="paymentTerms" name="paymentTerms" type="number" defaultValue="30" />
                </div>
                <div>
                  <Label htmlFor="creditLimit">Credit Limit (AED)</Label>
                  <Input id="creditLimit" name="creditLimit" type="number" step="0.01" defaultValue="0" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" name="address" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Supplier</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {suppliers?.map((supplier) => (
          <Card key={supplier.id}>
            <CardHeader>
              <CardTitle>{supplier.supplierName}</CardTitle>
              <CardDescription>
                {supplier.supplierCode && `Code: ${supplier.supplierCode} • `}
                TRN: {supplier.trn || "N/A"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Contact:</span> {supplier.contactPerson || "N/A"}
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span> {supplier.email || "N/A"}
                </div>
                <div>
                  <span className="text-muted-foreground">Phone:</span> {supplier.phone || "N/A"}
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Terms:</span> {supplier.paymentTerms} days
                </div>
                <div>
                  <span className="text-muted-foreground">Credit Limit:</span> {supplier.creditLimit.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <span className={supplier.status === "active" ? "text-green-600" : "text-gray-600"}>
                    {supplier.status}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PurchaseOrdersTab() {
  const { data: pos, isLoading } = trpc.procurement.listPurchaseOrders.useQuery();

  if (isLoading) return <div>Loading purchase orders...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Purchase Orders</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create PO
        </Button>
      </div>

      <div className="grid gap-4">
        {pos?.map((po) => (
          <Card key={po.id}>
            <CardHeader>
              <CardTitle>PO #{po.poNumber}</CardTitle>
              <CardDescription>
                Date: {new Date(po.poDate).toLocaleDateString()} • Status: {po.status}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Subtotal:</span> {po.subtotal.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">VAT:</span> {po.vatAmount.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Total:</span> {po.total.toFixed(2)} AED
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PurchaseInvoicesTab() {
  const { data: invoices, isLoading } = trpc.procurement.listPurchaseInvoices.useQuery();

  if (isLoading) return <div>Loading purchase invoices...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Purchase Invoices</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      <div className="grid gap-4">
        {invoices?.map((invoice) => (
          <Card key={invoice.id}>
            <CardHeader>
              <CardTitle>Invoice #{invoice.invoiceNumber}</CardTitle>
              <CardDescription>
                Date: {new Date(invoice.invoiceDate).toLocaleDateString()} • Status: {invoice.status}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Subtotal:</span> {invoice.subtotal.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">VAT:</span> {invoice.vatAmount.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Total:</span> {invoice.total.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Paid:</span> {invoice.paidAmount.toFixed(2)} AED
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SupplierPaymentsTab() {
  const { data: payments, isLoading } = trpc.procurement.listSupplierPayments.useQuery();

  if (isLoading) return <div>Loading supplier payments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Supplier Payments</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4">
        {payments?.map((payment) => (
          <Card key={payment.id}>
            <CardHeader>
              <CardTitle>Payment #{payment.paymentNumber}</CardTitle>
              <CardDescription>
                Date: {new Date(payment.paymentDate).toLocaleDateString()} • Method: {payment.paymentMethod}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Amount:</span> {payment.amount.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Reference:</span> {payment.reference || "N/A"}
                </div>
                <div>
                  <span className="text-muted-foreground">JE ID:</span> {payment.journalEntryId || "N/A"}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
