import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Plus, ArrowLeft } from "lucide-react";

export default function ChartOfAccounts() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    category: "asset" as "asset" | "liability" | "equity" | "revenue" | "expense" | "cost_of_sales",
    accountType: "",
    openingDebit: 0,
    openingCredit: 0,
  });

  const { data: accounts, isLoading, refetch } = trpc.chartOfAccounts.list.useQuery();

  const createMutation = trpc.chartOfAccounts.create.useMutation({
    onSuccess: () => {
      toast.success("Account created successfully");
      setIsDialogOpen(false);
      refetch();
      setFormData({ code: "", name: "", category: "asset", accountType: "", openingDebit: 0, openingCredit: 0 });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const formatAmount = (amount: number) => {
    return (amount / 100).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Chart of Accounts</h1>
              <p className="text-sm text-slate-600">Manage your account structure</p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Account</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Account</DialogTitle>
                <DialogDescription>Add a new account to your chart of accounts</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="code">Account Code *</Label>
                  <Input id="code" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
                </div>
                <div>
                  <Label htmlFor="name">Account Name *</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asset">Asset</SelectItem>
                      <SelectItem value="liability">Liability</SelectItem>
                      <SelectItem value="equity">Equity</SelectItem>
                      <SelectItem value="revenue">Revenue</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="cost_of_sales">Cost of Sales</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="accountType">Account Type</Label>
                  <Input id="accountType" value={formData.accountType} onChange={(e) => setFormData({ ...formData, accountType: e.target.value })} placeholder="e.g., Current Asset, Fixed Asset" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="openingDebit">Opening Debit (AED)</Label>
                    <Input id="openingDebit" type="number" step="0.01" value={formData.openingDebit / 100} onChange={(e) => setFormData({ ...formData, openingDebit: Math.round(parseFloat(e.target.value || "0") * 100) })} />
                  </div>
                  <div>
                    <Label htmlFor="openingCredit">Opening Credit (AED)</Label>
                    <Input id="openingCredit" type="number" step="0.01" value={formData.openingCredit / 100} onChange={(e) => setFormData({ ...formData, openingCredit: Math.round(parseFloat(e.target.value || "0") * 100) })} />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} className="flex-1">{createMutation.isPending ? "Creating..." : "Create Account"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Accounts</CardTitle>
            <CardDescription>All accounts in your chart of accounts</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading accounts...</div>
            ) : accounts && accounts.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Opening Dr</TableHead>
                    <TableHead className="text-right">Opening Cr</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-mono">{account.code}</TableCell>
                      <TableCell className="font-semibold">{account.name}</TableCell>
                      <TableCell><span className="capitalize">{account.category}</span></TableCell>
                      <TableCell>{account.accountType}</TableCell>
                      <TableCell className="text-right font-mono">{formatAmount(account.openingDebit)}</TableCell>
                      <TableCell className="text-right font-mono">{formatAmount(account.openingCredit)}</TableCell>
                      <TableCell><span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${account.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>{account.isActive ? "Active" : "Inactive"}</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No accounts yet. Create your first account to get started.</p>
                <Button onClick={() => setIsDialogOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Account</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
