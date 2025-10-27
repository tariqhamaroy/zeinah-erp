import { sdk } from './_core/sdk';

export interface ExtractedDocumentData {
  documentType: 'purchase_invoice' | 'sales_invoice' | 'receipt' | 'payment' | 'bank_statement' | 'other';
  vendor?: string;
  customer?: string;
  date?: string;
  invoiceNumber?: string;
  subtotal?: number; // in cents
  vatAmount?: number; // in cents
  total?: number; // in cents
  lineItems?: {
    description: string;
    quantity?: number;
    unitPrice?: number; // in cents
    amount: number; // in cents
  }[];
  confidence: number; // 0-1
  rawText?: string;
}

export interface SuggestedJournalEntry {
  description: string;
  entryDate: string;
  lines: {
    accountCode: string;
    accountName: string;
    description: string;
    debit: number; // in cents
    credit: number; // in cents
    confidence: number;
  }[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
  overallConfidence: number;
}

export class DocumentAIService {

  /**
   * Analyze document using AI and extract accounting data
   */
  async analyzeDocument(fileUrl: string): Promise<ExtractedDocumentData> {
    try {
      const prompt = `You are an expert accountant analyzing a financial document. 
      
Extract the following information from this document:
1. Document type (purchase_invoice, sales_invoice, receipt, payment, bank_statement, or other)
2. Vendor/Supplier name (if purchase document)
3. Customer name (if sales document)
4. Document date
5. Invoice/Receipt number
6. Line items with descriptions, quantities, unit prices, and amounts
7. Subtotal amount
8. VAT amount (if applicable)
9. Total amount

Return the data in this exact JSON format:
{
  "documentType": "purchase_invoice|sales_invoice|receipt|payment|bank_statement|other",
  "vendor": "vendor name",
  "customer": "customer name",
  "date": "YYYY-MM-DD",
  "invoiceNumber": "INV-123",
  "subtotal": 100000,
  "vatAmount": 5000,
  "total": 105000,
  "lineItems": [
    {
      "description": "item description",
      "quantity": 1,
      "unitPrice": 100000,
      "amount": 100000
    }
  ],
  "confidence": 0.95
}

Important:
- All amounts should be in cents (multiply by 100)
- Date should be in YYYY-MM-DD format
- Confidence should be 0-1 (0 = no confidence, 1 = very confident)
- If a field is not found, omit it from the response
- Only return valid JSON, no additional text`;

      const response = await sdk.llm.chat([
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: fileUrl } }
          ]
        }
      ], {
        model: 'gpt-4o',
        response_format: { type: 'json_object' }
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI');
      }

      const extracted = JSON.parse(content) as ExtractedDocumentData;
      return extracted;
    } catch (error) {
      console.error('Error analyzing document:', error);
      throw new Error('Failed to analyze document with AI');
    }
  }

  /**
   * Generate journal entry suggestions based on extracted data
   */
  async suggestJournalEntry(
    extracted: ExtractedDocumentData,
    chartOfAccounts: { code: string; name: string; type: string }[]
  ): Promise<SuggestedJournalEntry> {
    try {
      const accountsList = chartOfAccounts.map(acc => 
        `${acc.code} - ${acc.name} (${acc.type})`
      ).join('\n');

      const prompt = `You are an expert accountant. Based on the extracted document data and the company's chart of accounts, suggest a journal entry.

Document Data:
${JSON.stringify(extracted, null, 2)}

Chart of Accounts:
${accountsList}

Generate a journal entry with the following rules:
1. For PURCHASE INVOICE:
   - Debit: Expense account or Inventory account (based on line items)
   - Debit: VAT Input account (for VAT amount)
   - Credit: Accounts Payable or Cash

2. For SALES INVOICE:
   - Debit: Accounts Receivable or Cash
   - Credit: Revenue account (based on line items)
   - Credit: VAT Output account (for VAT amount)

3. For RECEIPT:
   - Debit: Cash or Bank account
   - Credit: Accounts Receivable or Revenue

4. For PAYMENT:
   - Debit: Expense or Accounts Payable
   - Credit: Cash or Bank account

Return the journal entry in this exact JSON format:
{
  "description": "Purchase from XYZ Company - Invoice INV-123",
  "entryDate": "2025-10-27",
  "lines": [
    {
      "accountCode": "5010",
      "accountName": "Office Expenses",
      "description": "Office supplies",
      "debit": 100000,
      "credit": 0,
      "confidence": 0.9
    },
    {
      "accountCode": "1030",
      "accountName": "VAT Input",
      "description": "VAT 5%",
      "debit": 5000,
      "credit": 0,
      "confidence": 0.95
    },
    {
      "accountCode": "2010",
      "accountName": "Accounts Payable",
      "description": "Amount due to XYZ Company",
      "debit": 0,
      "credit": 105000,
      "confidence": 0.85
    }
  ],
  "totalDebit": 105000,
  "totalCredit": 105000,
  "isBalanced": true,
  "overallConfidence": 0.9
}

Important:
- Amounts in cents
- Total debits must equal total credits
- Use actual account codes from the provided chart of accounts
- Provide confidence score (0-1) for each line based on how certain you are about the account mapping
- Overall confidence is the average of all line confidences`;

      const response = await sdk.llm.chat([
        {
          role: 'user',
          content: prompt
        }
      ], {
        model: 'gpt-4o',
        response_format: { type: 'json_object' }
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI');
      }

      const suggested = JSON.parse(content) as SuggestedJournalEntry;
      
      // Validate balance
      suggested.isBalanced = Math.abs(suggested.totalDebit - suggested.totalCredit) < 1;
      
      return suggested;
    } catch (error) {
      console.error('Error suggesting journal entry:', error);
      throw new Error('Failed to generate journal entry suggestion');
    }
  }

  /**
   * Complete workflow: analyze document and suggest journal entry
   */
  async processDocument(
    fileUrl: string,
    chartOfAccounts: { code: string; name: string; type: string }[]
  ): Promise<{
    extracted: ExtractedDocumentData;
    suggested: SuggestedJournalEntry;
  }> {
    // Step 1: Extract data from document
    const extracted = await this.analyzeDocument(fileUrl);

    // Step 2: Generate journal entry suggestion
    const suggested = await this.suggestJournalEntry(extracted, chartOfAccounts);

    return { extracted, suggested };
  }
}

