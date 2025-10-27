import { useState } from 'react';
import { useLocation } from 'wouter';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Loader2, Upload, FileText, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function AIDocumentUpload() {
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [documentId, setDocumentId] = useState<number | null>(null);
  const [extracted, setExtracted] = useState<any>(null);
  const [suggested, setSuggested] = useState<any>(null);

  const saveDocumentMutation = trpc.documents.save.useMutation();
  const processDocumentMutation = trpc.documentAI.processDocument.useMutation();
  const createJournalEntryMutation = trpc.journalEntry.create.useMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setExtracted(null);
      setSuggested(null);
      setDocumentId(null);
    }
  };

  const handleUploadAndProcess = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Upload file to S3
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      const { url: fileUrl } = await uploadResponse.json();

      // Step 2: Save document record
      const savedDoc = await saveDocumentMutation.mutateAsync({
        fileName: file.name,
        fileUrl,
        fileType: file.type,
        fileSize: file.size,
        documentType: 'invoice',
        description: `AI Upload: ${file.name}`,
      });

      setDocumentId(savedDoc.id);
      toast.success('Document uploaded successfully!');

      // Step 3: Process with AI
      setIsUploading(false);
      setIsProcessing(true);

      const result = await processDocumentMutation.mutateAsync({
        documentId: savedDoc.id,
      });

      setExtracted(result.extracted);
      setSuggested(result.suggested);
      setIsProcessing(false);

      toast.success('Document processed with AI!');
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error.message || 'Failed to process document');
      setIsUploading(false);
      setIsProcessing(false);
    }
  };

  const handleApproveAndPost = async () => {
    if (!suggested || !documentId) {
      toast.error('No journal entry to post');
      return;
    }

    try {
      // Create journal entry from AI suggestion
      const result = await createJournalEntryMutation.mutateAsync({
        entryNumber: `AI-${Date.now()}`,
        entryDate: new Date(suggested.entryDate),
        description: suggested.description,
        documentId,
        lines: suggested.lines.map((line: any) => ({
          accountId: 0, // Will be looked up by code
          accountCode: line.accountCode,
          description: line.description,
          debit: line.debit,
          credit: line.credit,
        })),
      });

      toast.success('Journal entry posted successfully!');
      setLocation('/journal-entries');
    } catch (error: any) {
      console.error('Error posting journal entry:', error);
      toast.error(error.message || 'Failed to post journal entry');
    }
  };

  const formatAmount = (cents: number) => {
    return `AED ${(cents / 100).toFixed(2)}`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">AI Document Processing</h1>
          <p className="text-gray-600 mt-2">
            Upload invoices, receipts, or bank statements and let AI automatically generate journal entries
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Document
              </CardTitle>
              <CardDescription>
                Supported formats: PDF, JPG, PNG (invoices, receipts, bank statements)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="file">Select Document</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  disabled={isUploading || isProcessing}
                />
              </div>

              {file && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-teal-600" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUploadAndProcess}
                disabled={!file || isUploading || isProcessing}
                className="w-full bg-teal-600 hover:bg-teal-700"
              >
                {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isUploading ? 'Uploading...' : isProcessing ? 'Processing with AI...' : 'Upload & Process'}
              </Button>

              {isProcessing && (
                <div className="text-center text-sm text-gray-600">
                  <p>AI is analyzing your document...</p>
                  <p className="text-xs mt-1">This may take 10-30 seconds</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Extracted Data Section */}
          {extracted && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Extracted Data
                </CardTitle>
                <CardDescription>
                  AI extracted the following information from your document
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Document Type:</span>
                  <Badge variant="outline">{extracted.documentType.replace('_', ' ')}</Badge>
                </div>

                {extracted.vendor && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Vendor:</span>
                    <span className="text-sm">{extracted.vendor}</span>
                  </div>
                )}

                {extracted.customer && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Customer:</span>
                    <span className="text-sm">{extracted.customer}</span>
                  </div>
                )}

                {extracted.date && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Date:</span>
                    <span className="text-sm">{extracted.date}</span>
                  </div>
                )}

                {extracted.invoiceNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Invoice #:</span>
                    <span className="text-sm">{extracted.invoiceNumber}</span>
                  </div>
                )}

                <Separator />

                {extracted.subtotal && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Subtotal:</span>
                    <span className="text-sm font-mono">{formatAmount(extracted.subtotal)}</span>
                  </div>
                )}

                {extracted.vatAmount && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">VAT:</span>
                    <span className="text-sm font-mono">{formatAmount(extracted.vatAmount)}</span>
                  </div>
                )}

                {extracted.total && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-lg">Total:</span>
                    <span className="text-sm font-mono font-bold text-lg">{formatAmount(extracted.total)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-medium">AI Confidence:</span>
                  <Badge className={getConfidenceColor(extracted.confidence)}>
                    {(extracted.confidence * 100).toFixed(0)}%
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Suggested Journal Entry Section */}
        {suggested && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-teal-600" />
                Suggested Journal Entry
              </CardTitle>
              <CardDescription>
                Review and approve the AI-generated journal entry
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="font-medium">{suggested.description}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">{suggested.entryDate}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 text-sm font-medium">Account</th>
                      <th className="text-left py-2 px-2 text-sm font-medium">Description</th>
                      <th className="text-right py-2 px-2 text-sm font-medium">Debit</th>
                      <th className="text-right py-2 px-2 text-sm font-medium">Credit</th>
                      <th className="text-center py-2 px-2 text-sm font-medium">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suggested.lines.map((line: any, index: number) => (
                      <tr key={index} className="border-b">
                        <td className="py-2 px-2 text-sm">
                          <div>
                            <p className="font-medium">{line.accountCode}</p>
                            <p className="text-xs text-gray-600">{line.accountName}</p>
                          </div>
                        </td>
                        <td className="py-2 px-2 text-sm">{line.description}</td>
                        <td className="py-2 px-2 text-sm text-right font-mono">
                          {line.debit > 0 ? formatAmount(line.debit) : '-'}
                        </td>
                        <td className="py-2 px-2 text-sm text-right font-mono">
                          {line.credit > 0 ? formatAmount(line.credit) : '-'}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <Badge className={getConfidenceColor(line.confidence)} variant="outline">
                            {(line.confidence * 100).toFixed(0)}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td colSpan={2} className="py-2 px-2 text-sm">Total</td>
                      <td className="py-2 px-2 text-sm text-right font-mono">
                        {formatAmount(suggested.totalDebit)}
                      </td>
                      <td className="py-2 px-2 text-sm text-right font-mono">
                        {formatAmount(suggested.totalCredit)}
                      </td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {suggested.isBalanced ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium text-green-800">Entry is balanced</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-red-600" />
                      <span className="text-sm font-medium text-red-800">Entry is not balanced</span>
                    </>
                  )}
                </div>
                <Badge className={getConfidenceColor(suggested.overallConfidence)}>
                  Overall Confidence: {(suggested.overallConfidence * 100).toFixed(0)}%
                </Badge>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleApproveAndPost}
                  disabled={!suggested.isBalanced || createJournalEntryMutation.isPending}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {createJournalEntryMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Approve & Post Journal Entry
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setExtracted(null);
                    setSuggested(null);
                    setFile(null);
                    setDocumentId(null);
                  }}
                >
                  Start Over
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

