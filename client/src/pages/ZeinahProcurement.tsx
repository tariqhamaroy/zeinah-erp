import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, FileText, DollarSign, Package } from "lucide-react";
import { toast } from "sonner";

interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  paymentTerms: string;
  totalPurchases: number;
  status: "active" | "inactive";
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  dueDate: string;
  items: { description: string; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number;
  vat: number;
  total: number;
  status: "draft" | "submitted" | "received" | "invoiced";
}

interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  invoiceDate: string;
  dueDate: string;
  poNumber: string;
  items: { description: string; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number;
  vat: number;
  total: number;
  status: "pending" | "approved" | "paid";
  paymentDate?: string;
}

const mockSuppliers: Supplier[] = [
  {
    id: "SUP001",
    name: "Al Fardan Trading LLC",
    email: "info@alfardan.ae",
    phone: "+971 4 123 4567",
    address: "Dubai, UAE",
    taxId: "100123456789",
    paymentTerms: "Net 30",
    totalPurchases: 250000,
    status: "active",
  },
  {
    id: "SUP002",
    name: "Emirates Supply Co",
    email: "sales@emiratessupply.ae",
    phone: "+971 4 987 6543",
    address: "Abu Dhabi, UAE",
    taxId: "100987654321",
    paymentTerms: "Net 45",
    totalPurchases: 180000,
    status: "active",
  },
];

const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: "PO001",
    poNumber: "PO-2025-001",
    supplierId: "SUP001",
    supplierName: "Al Fardan Trading LLC",
    orderDate: "2025-10-01",
    dueDate: "2025-10-15",
    items: [
      { description: "Office Supplies", quantity: 100, unitPrice: 50, amount: 5000 },
      { description: "Stationery", quantity: 50, unitPrice: 30, amount: 1500 },
    ],
    subtotal: 6500,
    vat: 650,
    total: 7150,
    status: "submitted",
  },
];

const mockPurchaseInvoices: PurchaseInvoice[] = [
  {
    id: "INV001",
    invoiceNumber: "INV-2025-001",
    supplierId: "SUP001",
    supplierName: "Al Fardan Trading LLC",
    invoiceDate: "2025-10-05",
    dueDate: "2025-11-04",
    poNumber: "PO-2025-001",
    items: [
      { description: "Office Supplies", quantity: 100, unitPrice: 50, amount: 5000 },
      { description: "Stationery", quantity: 50, unitPrice: 30, amount: 1500 },
    ],
    subtotal: 6500,
    vat: 650,
    total: 7150,
    status: "approved",
  },
];

export default function ZeinahProcurement() {
  const [activeTab, setActiveTab] = useState("suppliers");
  const [suppliers, setSuppliers] = useState(mockSuppliers);
  const [purchaseOrders, setPurchaseOrders] = useState(mockPurchaseOrders);
  const [purchaseInvoices, setPurchaseInvoices] = useState(mockPurchaseInvoices);
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [showNewPO, setShowNewPO] = useState(false);
  const [showNewInvoice, setShowNewInvoice] = useState(false);

  const handleAddSupplier = () => {
    toast.success("Supplier added successfully");
    setShowNewSupplier(false);
  };

  const handleAddPO = () => {
    toast.success("Purchase Order created successfully");
    setShowNewPO(false);
  };

  const handleAddInvoice = () => {
    toast.success("Purchase Invoice created successfully");
    setShowNewInvoice(false);
  };

  const handleApproveInvoice = (invoiceId: string) => {
    toast.success("Invoice approved");
  };

  const handlePayInvoice = (invoiceId: string) => {
    toast.success("Payment recorded successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Procurement</h2>
          <p className="text-slate-600 mt-1">Manage suppliers, purchase orders, and invoices</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Active Suppliers</p>
            <p className="text-3xl font-bold text-teal-600">{suppliers.filter(s => s.status === "active").length}</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Pending POs</p>
            <p className="text-3xl font-bold text-blue-600">{purchaseOrders.filter(po => po.status === "submitted").length}</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Pending Invoices</p>
            <p className="text-3xl font-bold text-orange-600">{purchaseInvoices.filter(inv => inv.status === "pending").length}</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Total Purchases</p>
            <p className="text-3xl font-bold text-green-600">AED {suppliers.reduce((sum, s) => sum + s.totalPurchases, 0).toFixed(0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Procurement Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="purchase-orders">Purchase Orders</TabsTrigger>
          <TabsTrigger value="invoices">Purchase Invoices</TabsTrigger>
        </TabsList>

        {/* Suppliers Tab */}
        <TabsContent value="suppliers" className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowNewSupplier(true)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Supplier
            </Button>
          </div>

          <div className="space-y-4">
            {suppliers.map((supplier) => (
              <Card key={supplier.id} className="border-slate-200">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{supplier.name}</h3>
                      <p className="text-sm text-slate-600">Tax ID: {supplier.taxId}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      supplier.status === "active" 
                        ? "bg-green-100 text-green-800" 
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-slate-600">Email</p>
                      <p className="font-semibold text-slate-900">{supplier.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Phone</p>
                      <p className="font-semibold text-slate-900">{supplier.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Total Purchases</p>
                      <p className="font-semibold text-slate-900">AED {supplier.totalPurchases.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="border-teal-300 hover:bg-teal-50">
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="border-red-300 hover:bg-red-50">
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Purchase Orders Tab */}
        <TabsContent value="purchase-orders" className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowNewPO(true)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create PO
            </Button>
          </div>

          <div className="space-y-4">
            {purchaseOrders.map((po) => (
              <Card key={po.id} className="border-slate-200">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{po.poNumber}</h3>
                      <p className="text-sm text-slate-600">{po.supplierName}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      po.status === "submitted" ? "bg-blue-100 text-blue-800" :
                      po.status === "received" ? "bg-green-100 text-green-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded p-4 mb-4">
                    <div className="grid md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-sm text-slate-600">Order Date</p>
                        <p className="font-semibold text-slate-900">{po.orderDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Due Date</p>
                        <p className="font-semibold text-slate-900">{po.dueDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Subtotal</p>
                        <p className="font-semibold text-slate-900">AED {po.subtotal.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Total</p>
                        <p className="font-bold text-teal-600 text-lg">AED {po.total.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="border-teal-300 hover:bg-teal-50">
                      <FileText className="w-4 h-4 mr-1" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" className="border-teal-300 hover:bg-teal-50">
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Purchase Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowNewInvoice(true)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Invoice
            </Button>
          </div>

          <div className="space-y-4">
            {purchaseInvoices.map((invoice) => (
              <Card key={invoice.id} className="border-slate-200">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{invoice.invoiceNumber}</h3>
                      <p className="text-sm text-slate-600">{invoice.supplierName} • PO: {invoice.poNumber}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      invoice.status === "pending" ? "bg-orange-100 text-orange-800" :
                      invoice.status === "approved" ? "bg-blue-100 text-blue-800" :
                      "bg-green-100 text-green-800"
                    }`}>
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded p-4 mb-4">
                    <div className="grid md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-sm text-slate-600">Invoice Date</p>
                        <p className="font-semibold text-slate-900">{invoice.invoiceDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Due Date</p>
                        <p className="font-semibold text-slate-900">{invoice.dueDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Subtotal</p>
                        <p className="font-semibold text-slate-900">AED {invoice.subtotal.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Total</p>
                        <p className="font-bold text-teal-600 text-lg">AED {invoice.total.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApproveInvoice(invoice.id)}
                      variant="outline"
                      size="sm"
                      className="border-green-300 hover:bg-green-50"
                      disabled={invoice.status !== "pending"}
                    >
                      Approve
                    </Button>
                    <Button
                      onClick={() => handlePayInvoice(invoice.id)}
                      size="sm"
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                      disabled={invoice.status !== "approved"}
                    >
                      <DollarSign className="w-4 h-4 mr-1" />
                      Record Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

