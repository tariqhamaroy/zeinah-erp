import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Package, TrendingUp, TrendingDown, DollarSign } from "lucide-react";

export default function Inventory() {
  const [activeTab, setActiveTab] = useState("items");
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage inventory items, stock movements, and valuation
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="items">
            <Package className="h-4 w-4 mr-2" />
            Items
          </TabsTrigger>
          <TabsTrigger value="movements">
            <TrendingUp className="h-4 w-4 mr-2" />
            Movements
          </TabsTrigger>
          <TabsTrigger value="adjustments">
            <TrendingDown className="h-4 w-4 mr-2" />
            Adjustments
          </TabsTrigger>
          <TabsTrigger value="valuation">
            <DollarSign className="h-4 w-4 mr-2" />
            Valuation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <ItemsTab />
        </TabsContent>

        <TabsContent value="movements">
          <MovementsTab />
        </TabsContent>

        <TabsContent value="adjustments">
          <AdjustmentsTab />
        </TabsContent>

        <TabsContent value="valuation">
          <ValuationTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ItemsTab() {
  const { data: items, isLoading, refetch } = trpc.inventory.listItems.useQuery();
  const createItem = trpc.inventory.createItem.useMutation();
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createItem.mutateAsync({
        itemCode: formData.get("itemCode") as string,
        itemName: formData.get("itemName") as string,
        description: formData.get("description") as string || undefined,
        category: formData.get("category") as string || undefined,
        unit: formData.get("unit") as string || "pcs",
        costPrice: Number(formData.get("costPrice")),
        sellingPrice: Number(formData.get("sellingPrice")),
        reorderLevel: Number(formData.get("reorderLevel")) || 0,
      });
      
      toast.success("Item created successfully");
      setShowForm(false);
      refetch();
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message || "Failed to create item");
    }
  };

  if (isLoading) return <div>Loading items...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Inventory Items</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Inventory Item</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="itemCode">Item Code *</Label>
                  <Input id="itemCode" name="itemCode" required />
                </div>
                <div>
                  <Label htmlFor="itemName">Item Name *</Label>
                  <Input id="itemName" name="itemName" required />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Input id="unit" name="unit" defaultValue="pcs" />
                </div>
                <div>
                  <Label htmlFor="costPrice">Cost Price (AED)</Label>
                  <Input id="costPrice" name="costPrice" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="sellingPrice">Selling Price (AED)</Label>
                  <Input id="sellingPrice" name="sellingPrice" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="reorderLevel">Reorder Level</Label>
                  <Input id="reorderLevel" name="reorderLevel" type="number" defaultValue="0" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Item</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {items?.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle>{item.itemName}</CardTitle>
              <CardDescription>
                Code: {item.itemCode} • Category: {item.category || "N/A"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Current Stock:</span>{" "}
                  <span className={item.currentStock <= item.reorderLevel ? "text-red-600 font-semibold" : ""}>
                    {item.currentStock} {item.unit}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Cost Price:</span> {item.costPrice.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Selling Price:</span> {item.sellingPrice.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Reorder Level:</span> {item.reorderLevel}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MovementsTab() {
  const { data: movements, isLoading } = trpc.inventory.listMovements.useQuery({});

  if (isLoading) return <div>Loading movements...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Stock Movements</h2>

      <div className="grid gap-4">
        {movements?.map((movement) => (
          <Card key={movement.id}>
            <CardHeader>
              <CardTitle className="text-base">
                {movement.movementType.toUpperCase()} - Item #{movement.itemId}
              </CardTitle>
              <CardDescription>
                Date: {new Date(movement.movementDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Quantity:</span>{" "}
                  <span className={movement.quantity > 0 ? "text-green-600" : "text-red-600"}>
                    {movement.quantity > 0 ? "+" : ""}{movement.quantity}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Unit Cost:</span> {movement.unitCost.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Total Cost:</span> {movement.totalCost.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Reference:</span> {movement.referenceType || "N/A"}
                </div>
              </div>
              {movement.notes && (
                <div className="mt-2 text-sm text-muted-foreground">
                  Notes: {movement.notes}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdjustmentsTab() {
  const { data: adjustments, isLoading } = trpc.inventory.listAdjustments.useQuery();

  if (isLoading) return <div>Loading adjustments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Stock Adjustments</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Adjustment
        </Button>
      </div>

      <div className="grid gap-4">
        {adjustments?.map((adjustment) => (
          <Card key={adjustment.id}>
            <CardHeader>
              <CardTitle>Adjustment #{adjustment.adjustmentNumber}</CardTitle>
              <CardDescription>
                Date: {new Date(adjustment.adjustmentDate).toLocaleDateString()} • Type: {adjustment.adjustmentType}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <span className={adjustment.status === "posted" ? "text-green-600" : "text-yellow-600"}>
                    {adjustment.status}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">JE ID:</span> {adjustment.journalEntryId || "N/A"}
                </div>
                <div>
                  <span className="text-muted-foreground">Reason:</span> {adjustment.reason || "N/A"}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ValuationTab() {
  const { data: valuation, isLoading } = trpc.inventory.getInventoryValuation.useQuery();

  if (isLoading) return <div>Loading valuation...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Inventory Valuation</h2>
        <Card className="w-auto">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">
              {valuation?.totalValue.toFixed(2)} AED
            </div>
            <div className="text-sm text-muted-foreground">Total Inventory Value</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        {valuation?.items.map((item) => (
          <Card key={item.itemId}>
            <CardHeader>
              <CardTitle className="text-base">{item.itemName}</CardTitle>
              <CardDescription>Code: {item.itemCode}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Stock:</span> {item.currentStock}
                </div>
                <div>
                  <span className="text-muted-foreground">Cost Price:</span> {item.costPrice.toFixed(2)} AED
                </div>
                <div>
                  <span className="text-muted-foreground">Total Value:</span>{" "}
                  <span className="font-semibold">{item.totalValue.toFixed(2)} AED</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
