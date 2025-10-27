import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Plus, ArrowLeft, Eye, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function JournalEntries() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: entries, isLoading, refetch } = trpc.journalEntry.list.useQuery({ limit: 100 });
  const postEntryMutation = trpc.journalEntry.post.useMutation();

  const handlePostEntry = async (entryId: number) => {
    try {
      await postEntryMutation.mutateAsync({ id: entryId });
      toast.success("Journal entry posted successfully");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to post journal entry");
    }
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
              <h1 className="text-2xl font-bold text-slate-900">Journal Entries</h1>
              <p className="text-sm text-slate-600">View and manage all journal entries</p>
            </div>
          </div>
          <Button onClick={() => setLocation("/journal-entries/new")}>
            <Plus className="h-4 w-4 mr-2" />Create Entry
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>All Journal Entries</CardTitle>
            <CardDescription>Complete list of accounting transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading entries...</div>
            ) : entries && entries.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entry #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Total Debit</TableHead>
                    <TableHead className="text-right">Total Credit</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id} className="cursor-pointer hover:bg-slate-50">
                      <TableCell className="font-mono font-semibold">{entry.entryNumber}</TableCell>
                      <TableCell>{new Date(entry.entryDate).toLocaleDateString()}</TableCell>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell>{entry.reference || "-"}</TableCell>
                      <TableCell className="text-right font-mono">{formatAmount(entry.totalDebit)}</TableCell>
                      <TableCell className="text-right font-mono">{formatAmount(entry.totalCredit)}</TableCell>
                      <TableCell>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${entry.status === "posted" ? "bg-green-100 text-green-800" : entry.status === "draft" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>
                          {entry.status}
                        </span>
                      </TableCell>
                      <TableCell><span className="capitalize">{entry.entrySource.replace("_", " ")}</span></TableCell>
                      <TableCell>
                        {entry.status === "draft" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePostEntry(entry.id)}
                            disabled={postEntryMutation.isPending}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Post
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No journal entries yet</p>
                <Button onClick={() => setLocation("/journal-entries/new")}>
                  <Plus className="h-4 w-4 mr-2" />Create Your First Entry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
