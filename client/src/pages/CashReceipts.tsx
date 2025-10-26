import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function CashReceipts() {
  const [showForm, setShowForm] = useState(false);
  const { data: receipts, refetch } = trpc.cashReceipt.list.useQuery();
  const { data: accounts } = trpc.company.list.useQuery();
  const createReceipt = trpc.cashReceipt.create.useMutation({
    onSuccess: () => {
      toast.success("Cash receipt created successfully!");
      setShowForm(false);
      refetch();
      setFormData({
        receiptDate: new Date().toISOString().split("T")[0],
        receivedFrom: "",
        amount: 0,
        paymentMethod: "cash",
        referenceNumber: "",
        cashAccountId: 0,
        revenueAccountId: 0,
        description: "",
        notes: "",
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const [formData, setFormData] = useState({
    receiptDate: new Date().toISOString().split("T")[0],
    receivedFrom: "",
    amount: 0,
    paymentMethod: "cash" as "cash" | "cheque" | "bank_transfer" | "card" | "other",
    referenceNumber: "",
    cashAccountId: 0,
    revenueAccountId: 0,
    description: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.cashAccountId === 0 || formData.revenueAccountId === 0) {
      toast.error("Please select both cash and revenue accounts");
      return;
    }
    createReceipt.mutate(formData);
  };

  const cashAccounts = accounts?.filter((a: any) => a.category === "asset") || [];
  const revenueAccounts = accounts?.filter((a: any) => a.category === "revenue") || [];

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Cash Receipts</h1>
          <p className="text-muted-foreground">Record cash received from customers</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          New Receipt
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create Cash Receipt</CardTitle>
            <CardDescription>Record cash received and automatically generate journal entry</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Receipt Date *</Label>
                  <Input
                    type="date"
                    value={formData.receiptDate}
                    onChange={(e) => setFormData({ ...formData, receiptDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Amount (AED) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label>Received From *</Label>
                <Input
                  value={formData.receivedFrom}
                  onChange={(e) => setFormData({ ...formData, receivedFrom: e.target.value })}
                  placeholder="Customer name"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Payment Method *</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Reference Number</Label>
                  <Input
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    placeholder="Cheque/Transfer number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Cash/Bank Account (Debit) *</Label>
                  <Select
                    value={String(formData.cashAccountId)}
                    onValueChange={(value) => setFormData({ ...formData, cashAccountId: Number(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {cashAccounts.map((acc: any) => (
                        <SelectItem key={acc.id} value={String(acc.id)}>
                          {acc.code} - {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Revenue Account (Credit) *</Label>
                  <Select
                    value={String(formData.revenueAccountId)}
                    onValueChange={(value) => setFormData({ ...formData, revenueAccountId: Number(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {revenueAccounts.map((acc: any) => (
                        <SelectItem key={acc.id} value={String(acc.id)}>
                          {acc.code} - {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description"
                />
              </div>

              <div>
                <Label>Notes</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={createReceipt.isPending}>
                  {createReceipt.isPending ? "Creating..." : "Create Receipt"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {receipts?.map((receipt) => (
          <Card key={receipt.id}>
            <CardHeader>
              <div className="flex justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    {receipt.receiptNumber}
                  </CardTitle>
                  <CardDescription>{receipt.receivedFrom}</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">{(receipt.amount / 100).toFixed(2)} AED</div>
                  <div className="text-sm text-muted-foreground">{receipt.paymentMethod}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Date:</span> {new Date(receipt.receiptDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Reference:</span> {receipt.receiptNumber || "N/A"}
                </div>
              </div>
              {receipt.description && (
                <p className="text-sm text-muted-foreground mt-2">{receipt.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
