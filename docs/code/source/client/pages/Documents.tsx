import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Documents() {
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentText, setDocumentText] = useState("");
  const [documentType, setDocumentType] = useState<"invoice" | "receipt" | "cheque" | "grn" | "payment_voucher" | "other">("invoice");
  const [aiResult, setAiResult] = useState<any>(null);

  const { data: documents, refetch } = trpc.document.list.useQuery({ limit: 50 });
  const saveDocument = trpc.document.save.useMutation();
  const analyzeDocument = trpc.document.analyzeAndGenerateJV.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // For demo purposes, we'll use manual text input
      // In production, you'd use OCR service here
      toast.info("File selected. Please enter document text for AI analysis.");
    }
  };

  const handleAnalyze = () => {
    if (!documentText.trim()) {
      toast.error("Please enter document text to analyze");
      return;
    }

    setAnalyzing(true);
    analyzeDocument.mutate(
      {
        documentText,
        documentUrl: selectedFile?.name,
      },
      {
        onSuccess: (data) => {
          setAiResult(data);
          setAnalyzing(false);
          toast.success("Document analyzed successfully!");
        },
        onError: (error) => {
          setAnalyzing(false);
          toast.error(error.message);
        },
      }
    );
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setUploading(true);
    try {
      // In production, upload to S3 using storagePut
      // For now, we'll simulate the upload
      const fileUrl = `https://storage.example.com/${selectedFile.name}`;
      const fileKey = `documents/${Date.now()}-${selectedFile.name}`;

      await saveDocument.mutateAsync(
        {
          fileName: selectedFile.name,
          fileUrl,
          fileKey,
          fileSize: selectedFile.size,
          mimeType: selectedFile.type,
          documentType,
          ocrResult: documentText,
          journalEntryId: aiResult?.recommendation?.entryId,
        },
        {
          onSuccess: () => {
            toast.success("Document saved successfully!");
            refetch();
            setSelectedFile(null);
            setDocumentText("");
            setAiResult(null);
            setUploading(false);
          },
        }
      );
    } catch (error) {
      setUploading(false);
      toast.error("Upload failed");
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Document Management</h1>
        <p className="text-muted-foreground">Upload and process documents with AI-powered OCR</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>Upload invoices, receipts, and other financial documents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Document Type</Label>
              <Select value={documentType} onValueChange={(value: any) => setDocumentType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice">Invoice</SelectItem>
                  <SelectItem value="receipt">Receipt</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="grn">Goods Received Note (GRN)</SelectItem>
                  <SelectItem value="payment_voucher">Payment Voucher</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Select File</Label>
              <Input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileSelect}
                disabled={uploading}
              />
              {selectedFile && (
                <p className="text-sm text-muted-foreground mt-2">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>

            <div>
              <Label>Document Text (for AI Analysis)</Label>
              <Textarea
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value)}
                placeholder="Paste or type document text here for AI analysis..."
                rows={6}
                disabled={analyzing}
              />
              <p className="text-xs text-muted-foreground mt-1">
                In production, OCR will extract text automatically from uploaded images/PDFs
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleAnalyze}
                disabled={analyzing || !documentText.trim()}
                variant="outline"
                className="flex-1"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Analyze with AI
                  </>
                )}
              </Button>
              <Button
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
                className="flex-1"
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Document
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis Results */}
        <Card>
          <CardHeader>
            <CardTitle>AI Analysis Results</CardTitle>
            <CardDescription>Automatic document classification and journal entry generation</CardDescription>
          </CardHeader>
          <CardContent>
            {!aiResult ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>Upload a document and click "Analyze with AI" to see results</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Document Analysis */}
                <div className="border rounded-lg p-4 bg-muted/50">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Document Classification
                  </h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Type:</span> {aiResult.analysis?.documentType || "Unknown"}</p>
                    <p><span className="font-medium">Amount:</span> {aiResult.analysis?.amount ? `${aiResult.analysis.amount} AED` : "N/A"}</p>
                    <p><span className="font-medium">Date:</span> {aiResult.analysis?.date || "N/A"}</p>
                    <p><span className="font-medium">Vendor:</span> {aiResult.analysis?.vendor || "N/A"}</p>
                  </div>
                </div>

                {/* Journal Entry Recommendation */}
                {aiResult.recommendation && (
                  <div className="border rounded-lg p-4 bg-blue-50 dark:bg-blue-950">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      Recommended Journal Entry
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="font-medium">{aiResult.recommendation.description}</p>
                      <div className="bg-white dark:bg-gray-900 rounded p-3 space-y-1">
                        {aiResult.recommendation.lines?.map((line: any, idx: number) => (
                          <div key={idx} className="flex justify-between">
                            <span>{line.accountName}</span>
                            <span>
                              {line.debit > 0 ? `Dr ${line.debit.toFixed(2)}` : `Cr ${line.credit.toFixed(2)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Review this entry and create it manually in Journal Entries if correct
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Documents List */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Uploaded Documents</CardTitle>
          <CardDescription>View all uploaded financial documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {documents && documents.length > 0 ? (
              documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.documentType} • {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {doc.fileSize ? `${(doc.fileSize / 1024).toFixed(2)} KB` : ""}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No documents uploaded yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
