import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Package, TrendingDown, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitCost: number;
  totalValue: number;
  lastUpdated: string;
}

interface StockMovement {
  id: string;
  date: string;
  itemId: string;
  itemName: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  reason: string;
  reference: string;
}

const mockInventoryItems: InventoryItem[] = [
  {
    id: "INV001",
    sku: "SKU-001",
    name: "Office Chair",
    category: "Furniture",
    quantity: 45,
    reorderLevel: 10,
    unitCost: 250,
    totalValue: 11250,
    lastUpdated: "2025-10-28",
  },
  {
    id: "INV002",
    sku: "SKU-002",
    name: "Desk Lamp",
    category: "Lighting",
    quantity: 8,
    reorderLevel: 15,
    unitCost: 75,
    totalValue: 600,
    lastUpdated: "2025-10-27",
  },
  {
    id: "INV003",
    sku: "SKU-003",
    name: "Printer Paper (Ream)",
    category: "Supplies",
    quantity: 120,
    reorderLevel: 50,
    unitCost: 5,
    totalValue: 600,
    lastUpdated: "2025-10-28",
  },
];

const mockStockMovements: StockMovement[] = [
  {
    id: "MOV001",
    date: "2025-10-28",
    itemId: "INV001",
    itemName: "Office Chair",
    type: "in",
    quantity: 20,
    reason: "Purchase Order",
    reference: "PO-2025-001",
  },
  {
    id: "MOV002",
    date: "2025-10-27",
    itemId: "INV002",
    itemName: "Desk Lamp",
    type: "out",
    quantity: 5,
    reason: "Sales Order",
    reference: "SO-2025-045",
  },
];

export default function ZeinahInventory() {
  const [activeTab, setActiveTab] = useState("items");
  const [items, setItems] = useState(mockInventoryItems);
  const [movements, setMovements] = useState(mockStockMovements);
  const [showNewItem, setShowNewItem] = useState(false);
  const [showNewMovement, setShowNewMovement] = useState(false);

  const totalInventoryValue = items.reduce((sum, item) => sum + item.totalValue, 0);
  const lowStockItems = items.filter(item => item.quantity <= item.reorderLevel);

  const handleAddItem = () => {
    toast.success("Inventory item added successfully");
    setShowNewItem(false);
  };

  const handleAddMovement = () => {
    toast.success("Stock movement recorded successfully");
    setShowNewMovement(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Inventory Management</h2>
          <p className="text-slate-600 mt-1">Track stock levels and movements</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Total Items</p>
            <p className="text-3xl font-bold text-teal-600">{items.length}</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Total Value</p>
            <p className="text-3xl font-bold text-blue-600">AED {totalInventoryValue.toFixed(0)}</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Low Stock Items</p>
            <p className="text-3xl font-bold text-orange-600">{lowStockItems.length}</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <p className="text-sm text-slate-600 mb-1">Recent Movements</p>
            <p className="text-3xl font-bold text-green-600">{movements.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900">{lowStockItems.length} items below reorder level</p>
              <p className="text-sm text-red-700">Please reorder: {lowStockItems.map(i => i.name).join(", ")}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="items">Inventory Items</TabsTrigger>
          <TabsTrigger value="movements">Stock Movements</TabsTrigger>
        </TabsList>

        {/* Inventory Items Tab */}
        <TabsContent value="items" className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowNewItem(true)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">SKU</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Item Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Category</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-slate-900">Quantity</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-slate-900">Reorder Level</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Unit Cost</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Total Value</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-slate-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-mono text-slate-900">{item.sku}</td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-semibold">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.category}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold">
                      <span className={item.quantity <= item.reorderLevel ? "text-red-600" : "text-green-600"}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-slate-600">{item.reorderLevel}</td>
                    <td className="px-4 py-3 text-right text-sm font-semibold">AED {item.unitCost.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-teal-600">AED {item.totalValue.toFixed(2)}</td>
                    <td className="px-4 py-3 text-center text-sm">
                      <div className="flex gap-2 justify-center">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Stock Movements Tab */}
        <TabsContent value="movements" className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowNewMovement(true)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Record Movement
            </Button>
          </div>

          <div className="space-y-4">
            {movements.map((movement) => (
              <Card key={movement.id} className="border-slate-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${
                        movement.type === "in" ? "bg-green-100" :
                        movement.type === "out" ? "bg-red-100" :
                        "bg-blue-100"
                      }`}>
                        <TrendingDown className={`w-5 h-5 ${
                          movement.type === "in" ? "text-green-600 rotate-180" :
                          movement.type === "out" ? "text-red-600" :
                          "text-blue-600"
                        }`} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{movement.itemName}</p>
                        <p className="text-sm text-slate-600">{movement.reason}</p>
                        <p className="text-xs text-slate-500 mt-1">Ref: {movement.reference}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        movement.type === "in" ? "text-green-600" :
                        movement.type === "out" ? "text-red-600" :
                        "text-blue-600"
                      }`}>
                        {movement.type === "in" ? "+" : "-"}{movement.quantity}
                      </p>
                      <p className="text-xs text-slate-500">{movement.date}</p>
                    </div>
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

