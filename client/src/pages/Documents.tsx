import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowLeft, Upload } from "lucide-react";

export default function Documents() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Document Management</h1>
              <p className="text-sm text-slate-600">AI-powered OCR and auto journal entry generation</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Upload Documents</CardTitle>
            <CardDescription>Upload invoices, receipts, and other documents for automatic processing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Upload className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <p className="text-lg font-semibold text-slate-900 mb-2">Document Upload Feature</p>
              <p className="text-slate-600 mb-4">This feature will be implemented in Phase 4</p>
              <p className="text-sm text-slate-500">Will include: AWS Textract OCR, AI document classification, and automatic journal entry generation</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
