import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

interface JournalLine {
  accountId: number;
  description: string;
  debit: number;
  credit: number;
}

export default function CreateJournalEntry() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");
  const [lines, setLines] = useState<JournalLine[]>([
    { accountId: 0, description: "", debit: 0, credit: 0 },
    { accountId: 0, description: "", debit: 0, credit: 0 },
  ]);

  const { data: accounts } = trpc.chartOfAccounts.list.useQuery();

  const createMutation = trpc.journalEntry.create.useMutation();

  const addLine = () => {
    setLines([...lines, { accountId: 0, description: "", debit: 0, credit: 0 }]);
  };

  const removeLine = (index: number) => {
    if (lines.length > 2) {
      setLines(lines.filter((_, i) => i !== index));
    }
  };

  const updateLine = (index: number, field: keyof JournalLine, value: any) => {
    const newLines = [...lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setLines(newLines);
  };

  const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) {
      toast.error("Entry is not balanced. Total debits must equal total credits.");
      return;
    }

    const validLines = lines.filter(line => line.accountId > 0 && (line.debit > 0 || line.credit > 0));
    if (validLines.length < 2) {
      toast.error("At least 2 lines with valid accounts are required.");
      return;
    }

    createMutation.mutate(
      {
        entryDate: new Date(entryDate),
        description,
        reference: reference || undefined,
        lines: validLines,
      },
      {
        onSuccess: (data) => {
          toast.success(`Journal entry ${data.entryNumber} created successfully`);
          setLocation("/journal-entries");
        },
        onError: (error) => {
          toast.error(error.message);
        },
      }
    );
  };

  const formatAmount = (amount: number) => {
    return (amount / 100).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/journal-entries")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Create Journal Entry</h1>
              <p className="text-sm text-slate-600">Manual journal entry with auto-validation</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Entry Details</CardTitle>
              <CardDescription>Basic information about this journal entry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="entryDate">Entry Date *</Label>
                  <Input id="entryDate" type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="reference">Reference</Label>
                  <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Invoice #, Cheque #, etc." />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={2} placeholder="Describe this transaction..." />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Journal Lines</CardTitle>
                  <CardDescription>Add debit and credit entries (Dr = Cr required)</CardDescription>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addLine}>
                  <Plus className="h-4 w-4 mr-2" />Add Line
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">Account</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[150px] text-right">Debit (AED)</TableHead>
                    <TableHead className="w-[150px] text-right">Credit (AED)</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((line, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Select value={line.accountId.toString()} onValueChange={(value) => updateLine(index, "accountId", parseInt(value))}>
                          <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                          <SelectContent>
                            {accounts?.map((account) => (
                              <SelectItem key={account.id} value={account.id.toString()}>
                                {account.code} - {account.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input value={line.description} onChange={(e) => updateLine(index, "description", e.target.value)} placeholder="Line description" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" step="0.01" min="0" value={line.debit / 100} onChange={(e) => updateLine(index, "debit", Math.round(parseFloat(e.target.value || "0") * 100))} className="text-right" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" step="0.01" min="0" value={line.credit / 100} onChange={(e) => updateLine(index, "credit", Math.round(parseFloat(e.target.value || "0") * 100))} className="text-right" />
                      </TableCell>
                      <TableCell>
                        {lines.length > 2 && (
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(index)}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold bg-slate-50">
                    <TableCell colSpan={2} className="text-right">Total:</TableCell>
                    <TableCell className="text-right">{formatAmount(totalDebit)}</TableCell>
                    <TableCell className="text-right">{formatAmount(totalCredit)}</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <div className="mt-4 p-4 rounded-lg bg-slate-100">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Balance Check:</span>
                  {isBalanced ? (
                    <span className="text-green-700 font-semibold">✓ Balanced (Dr = Cr)</span>
                  ) : totalDebit === 0 && totalCredit === 0 ? (
                    <span className="text-slate-600">Enter amounts to check balance</span>
                  ) : (
                    <span className="text-red-700 font-semibold">✗ Not Balanced (Difference: {formatAmount(Math.abs(totalDebit - totalCredit))})</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setLocation("/journal-entries")} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={!isBalanced || createMutation.isPending} className="flex-1">
              {createMutation.isPending ? "Creating..." : "Create Journal Entry"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
