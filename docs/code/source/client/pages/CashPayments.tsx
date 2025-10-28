import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CreditCard } from "lucide-react";
import { toast } from "sonner";

export default function CashPayments() {
  const [showForm, setShowForm] = useState(false);
  const { data: payments, refetch } = trpc.cashPayment.list.useQuery();
  const { data: accounts } = trpc.chartOfAccounts.list.useQuery();
  const createPayment = trpc.cashPayment.create.useMutation();

  const [formData, setFormData] = useState({
    paymentDate: new Date().toISOString().split("T")[0],
    paidTo: "",
    amount: 0,
    paymentMethod: "cash" as "cash" | "cheque" | "bank_transfer" | "card",
    referenceNumber: "",
    accountId: 0,
    expenseAccountId: 0,
    description: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.accountId === 0 || formData.expenseAccountId === 0) {
      toast.error("Please select both cash and expense accounts");
      return;
    }
    createPayment.mutate(formData, {
      onSuccess: () => {
        toast.success("Cash payment created successfully!");
        setShowForm(false);
        refetch();
        setFormData({
          paymentDate: new Date().toISOString().split("T")[0],
          paidTo: "",
          amount: 0,
          paymentMethod: "cash",
          referenceNumber: "",
          accountId: 0,
          expenseAccountId: 0,
          description: "",
          notes: "",
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    });
  };

  const cashAccounts = accounts?.filter((a: any) => a.category === "asset") || [];
  const expenseAccounts = accounts?.filter((a: any) => a.category === "expense") || [];

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Cash Payments</h1>
          <p className="text-muted-foreground">Record cash paid to suppliers and expenses</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          New Payment
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create Cash Payment</CardTitle>
            <CardDescription>Record cash payment and automatically generate journal entry</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Payment Date *</Label>
                  <Input
                    type="date"
                    value={formData.paymentDate}
                    onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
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
                <Label>Paid To *</Label>
                <Input
                  value={formData.paidTo}
                  onChange={(e) => setFormData({ ...formData, paidTo: e.target.value })}
                  placeholder="Supplier/Vendor name"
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
                  <Label>Expense Account (Debit) *</Label>
                  <Select
                    value={String(formData.expenseAccountId)}
                    onValueChange={(value) => setFormData({ ...formData, expenseAccountId: Number(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseAccounts.map((acc: any) => (
                        <SelectItem key={acc.id} value={String(acc.id)}>
                          {acc.code} - {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Cash/Bank Account (Credit) *</Label>
                  <Select
                    value={String(formData.accountId)}
                    onValueChange={(value) => setFormData({ ...formData, accountId: Number(value) })}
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
                <Button type="submit" disabled={createPayment.isPending}>
                  {createPayment.isPending ? "Creating..." : "Create Payment"}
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
        {payments?.map((payment: any) => (
          <Card key={payment.id}>
            <CardHeader>
              <div className="flex justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-red-600" />
                    {payment.paymentNumber}
                  </CardTitle>
                  <CardDescription>{payment.paidTo}</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-600">{(payment.amount / 100).toFixed(2)} AED</div>
                  <div className="text-sm text-muted-foreground">{payment.paymentMethod}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Date:</span> {new Date(payment.paymentDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Reference:</span> {payment.paymentNumber || "N/A"}
                </div>
              </div>
              {payment.description && (
                <p className="text-sm text-muted-foreground mt-2">{payment.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
