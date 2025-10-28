import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Eye, Calendar, DollarSign } from "lucide-react";
import { toast } from "sonner";

interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

interface JournalEntry {
  id: string;
  date: string;
  referenceNo: string;
  description: string;
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
  status: "DRAFT" | "POSTED";
  createdAt: string;
}

export default function ZeinahJournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    referenceNo: "",
    description: "",
    lines: [
      { id: "1", accountCode: "", accountName: "", debit: 0, credit: 0 },
      { id: "2", accountCode: "", accountName: "", debit: 0, credit: 0 },
    ] as JournalLine[],
  });

  const calculateTotals = (lines: JournalLine[]) => {
    const totalDebit = lines.reduce((sum, line) => sum + (line.debit || 0), 0);
    const totalCredit = lines.reduce((sum, line) => sum + (line.credit || 0), 0);
    return { totalDebit, totalCredit, isBalanced: totalDebit === totalCredit };
  };

  const handleAddLine = () => {
    const newLine: JournalLine = {
      id: Date.now().toString(),
      accountCode: "",
      accountName: "",
      debit: 0,
      credit: 0,
    };
    setFormData({
      ...formData,
      lines: [...formData.lines, newLine],
    });
  };

  const handleRemoveLine = (id: string) => {
    setFormData({
      ...formData,
      lines: formData.lines.filter((line) => line.id !== id),
    });
  };

  const handleLineChange = (id: string, field: string, value: any) => {
    setFormData({
      ...formData,
      lines: formData.lines.map((line) =>
        line.id === id ? { ...line, [field]: value } : line
      ),
    });
  };

  const handleCreateEntry = () => {
    if (!formData.referenceNo || !formData.description) {
      toast.error("Please fill in reference number and description");
      return;
    }

    if (formData.lines.length < 2) {
      toast.error("Journal entry must have at least 2 lines");
      return;
    }

    const { totalDebit, totalCredit, isBalanced } = calculateTotals(formData.lines);

    if (!isBalanced) {
      toast.error(`Entry is not balanced. Debit: ${totalDebit}, Credit: ${totalCredit}`);
      return;
    }

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: formData.date,
      referenceNo: formData.referenceNo,
      description: formData.description,
      lines: formData.lines,
      totalDebit,
      totalCredit,
      isBalanced: true,
      status: "DRAFT",
      createdAt: new Date().toISOString(),
    };

    setEntries([...entries, newEntry]);
    toast.success("Journal entry created successfully");

    // Reset form
    setFormData({
      date: new Date().toISOString().split("T")[0],
      referenceNo: "",
      description: "",
      lines: [
        { id: "1", accountCode: "", accountName: "", debit: 0, credit: 0 },
        { id: "2", accountCode: "", accountName: "", debit: 0, credit: 0 },
      ],
    });
    setShowForm(false);
  };

  const handlePostEntry = (id: string) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, status: "POSTED" } : entry
      )
    );
    toast.success("Journal entry posted successfully");
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id));
    toast.success("Journal entry deleted");
  };

  const { totalDebit, totalCredit, isBalanced } = calculateTotals(formData.lines);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Journal Entries</h2>
          <p className="text-slate-600 mt-1">Record and manage financial transactions</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Entry
        </Button>
      </div>

      {/* Create Entry Form */}
      {showForm && (
        <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
          <CardHeader>
            <CardTitle>Create Journal Entry</CardTitle>
            <CardDescription>Enter transaction details and account lines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Entry Header */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date">Entry Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="border-teal-200 focus:border-teal-500"
                />
              </div>
              <div>
                <Label htmlFor="refNo">Reference No *</Label>
                <Input
                  id="refNo"
                  placeholder="e.g., JE-001"
                  value={formData.referenceNo}
                  onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
                  className="border-teal-200 focus:border-teal-500"
                />
              </div>
              <div>
                <Label htmlFor="desc">Description *</Label>
                <Input
                  id="desc"
                  placeholder="e.g., Opening balance"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-teal-200 focus:border-teal-500"
                />
              </div>
            </div>

            {/* Journal Lines */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-slate-900">Transaction Lines</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddLine}
                  className="border-teal-300 hover:bg-teal-50"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Line
                </Button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {formData.lines.map((line, idx) => (
                  <div key={line.id} className="flex gap-2 items-end bg-white p-3 rounded-lg border border-teal-200">
                    <div className="flex-1">
                      <Label className="text-xs text-slate-500">Account Code</Label>
                      <Input
                        placeholder="e.g., 1000"
                        value={line.accountCode}
                        onChange={(e) => handleLineChange(line.id, "accountCode", e.target.value)}
                        className="border-teal-200 focus:border-teal-500"
                      />
                    </div>
                    <div className="flex-1">
                      <Label className="text-xs text-slate-500">Account Name</Label>
                      <Input
                        placeholder="e.g., Cash"
                        value={line.accountName}
                        onChange={(e) => handleLineChange(line.id, "accountName", e.target.value)}
                        className="border-teal-200 focus:border-teal-500"
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-xs text-slate-500">Debit (AED)</Label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={line.debit || ""}
                        onChange={(e) => handleLineChange(line.id, "debit", parseFloat(e.target.value) || 0)}
                        className="border-teal-200 focus:border-teal-500"
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-xs text-slate-500">Credit (AED)</Label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={line.credit || ""}
                        onChange={(e) => handleLineChange(line.id, "credit", parseFloat(e.target.value) || 0)}
                        className="border-teal-200 focus:border-teal-500"
                      />
                    </div>
                    {formData.lines.length > 2 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveLine(line.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="bg-white p-4 rounded-lg border-2 border-teal-300">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Debit</p>
                  <p className="text-2xl font-bold text-slate-900">AED {totalDebit.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Credit</p>
                  <p className="text-2xl font-bold text-slate-900">AED {totalCredit.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 mb-1">Status</p>
                  <p className={`text-lg font-bold ${isBalanced ? "text-green-600" : "text-red-600"}`}>
                    {isBalanced ? "✓ Balanced" : "✗ Not Balanced"}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateEntry}
                disabled={!isBalanced}
                className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white disabled:opacity-50"
              >
                Create Entry
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Entries List */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">
            All ({entries.length})
          </TabsTrigger>
          <TabsTrigger value="draft">
            Draft ({entries.filter((e) => e.status === "DRAFT").length})
          </TabsTrigger>
          <TabsTrigger value="posted">
            Posted ({entries.filter((e) => e.status === "POSTED").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3">
          {entries.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                No journal entries yet. Create one to get started.
              </CardContent>
            </Card>
          ) : (
            entries.map((entry) => (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-slate-900">{entry.referenceNo}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          entry.status === "POSTED"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {entry.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{entry.description}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {new Date(entry.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600 mb-2">
                        <DollarSign className="w-4 h-4 inline mr-1" />
                        AED {entry.totalDebit.toFixed(2)}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedEntry(entry)}
                          className="text-teal-600 hover:bg-teal-50"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {entry.status === "DRAFT" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePostEntry(entry.id)}
                            className="text-green-600 hover:bg-green-50"
                          >
                            Post
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Preview Lines */}
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <div className="space-y-2 text-sm">
                      {entry.lines.map((line) => (
                        <div key={line.id} className="flex justify-between">
                          <span className="text-slate-600">{line.accountCode} - {line.accountName}</span>
                          <div className="flex gap-8">
                            {line.debit > 0 && <span className="text-slate-900 font-semibold">Dr {line.debit.toFixed(2)}</span>}
                            {line.credit > 0 && <span className="text-slate-900 font-semibold">Cr {line.credit.toFixed(2)}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="draft" className="space-y-3">
          {entries.filter((e) => e.status === "DRAFT").length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                No draft entries
              </CardContent>
            </Card>
          ) : (
            entries
              .filter((e) => e.status === "DRAFT")
              .map((entry) => (
                <Card key={entry.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-slate-900">{entry.referenceNo}</h4>
                        <p className="text-sm text-slate-600">{entry.description}</p>
                      </div>
                      <Button
                        onClick={() => handlePostEntry(entry.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Post Entry
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </TabsContent>

        <TabsContent value="posted" className="space-y-3">
          {entries.filter((e) => e.status === "POSTED").length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                No posted entries
              </CardContent>
            </Card>
          ) : (
            entries
              .filter((e) => e.status === "POSTED")
              .map((entry) => (
                <Card key={entry.id} className="bg-green-50 border-green-200">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-900">{entry.referenceNo}</h4>
                        <p className="text-sm text-slate-600">{entry.description}</p>
                        <p className="text-xs text-green-600 mt-1">✓ Posted</p>
                      </div>
                      <p className="font-semibold text-slate-900">AED {entry.totalDebit.toFixed(2)}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

