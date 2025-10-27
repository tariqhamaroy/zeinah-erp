import { invokeLLM } from "./_core/llm";

export interface DocumentAnalysis {
  documentType: "invoice" | "receipt" | "cheque" | "bank_statement" | "other";
  vendor?: string;
  customer?: string;
  amount: number;
  currency: string;
  date: string;
  description: string;
  lineItems?: Array<{
    description: string;
    quantity?: number;
    unitPrice?: number;
    amount: number;
  }>;
  taxAmount?: number;
  taxRate?: number;
}

export interface JournalEntryRecommendation {
  description: string;
  lines: Array<{
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
    description: string;
  }>;
  reasoning: string;
}

export async function analyzeDocument(
  extractedText: string
): Promise<DocumentAnalysis> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an expert accountant analyzing financial documents. Extract key information from the document text and return it in JSON format.`,
      },
      {
        role: "user",
        content: `Analyze this document and extract financial information:\n\n${extractedText}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "document_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            documentType: {
              type: "string",
              enum: ["invoice", "receipt", "cheque", "bank_statement", "other"],
            },
            vendor: { type: "string" },
            customer: { type: "string" },
            amount: { type: "number" },
            currency: { type: "string" },
            date: { type: "string" },
            description: { type: "string" },
            taxAmount: { type: "number" },
            taxRate: { type: "number" },
          },
          required: ["documentType", "amount", "currency", "date", "description"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
  return JSON.parse(contentStr || "{}");
}

export async function generateJournalEntry(
  documentAnalysis: DocumentAnalysis,
  chartOfAccounts: Array<{ code: string; name: string; category: string }>
): Promise<JournalEntryRecommendation> {
  const accountsList = chartOfAccounts
    .map((acc) => `${acc.code} - ${acc.name} (${acc.category})`)
    .join("\n");

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an expert accountant creating journal entries following IFRS standards and UAE accounting practices. 
        
Rules:
1. Total debits MUST equal total credits (balanced entry)
2. Use appropriate account codes from the provided chart of accounts
3. Follow double-entry bookkeeping principles
4. For invoices: Debit expense/asset, Credit accounts payable/cash
5. For receipts: Debit cash/bank, Credit revenue/income
6. Include VAT entries if tax is present (UAE VAT is typically 5%)
7. Amounts should be in fils (multiply AED by 100)`,
      },
      {
        role: "user",
        content: `Create a balanced journal entry for this document:

Document Type: ${documentAnalysis.documentType}
Amount: ${documentAnalysis.amount} ${documentAnalysis.currency}
Date: ${documentAnalysis.date}
Description: ${documentAnalysis.description}
Vendor: ${documentAnalysis.vendor || "N/A"}
Customer: ${documentAnalysis.customer || "N/A"}
Tax Amount: ${documentAnalysis.taxAmount || 0}

Available Chart of Accounts:
${accountsList}

Generate a balanced journal entry with appropriate debits and credits.`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "journal_entry",
        strict: true,
        schema: {
          type: "object",
          properties: {
            description: { type: "string" },
            reasoning: { type: "string" },
            lines: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  accountCode: { type: "string" },
                  accountName: { type: "string" },
                  debit: { type: "number" },
                  credit: { type: "number" },
                  description: { type: "string" },
                },
                required: ["accountCode", "accountName", "debit", "credit", "description"],
                additionalProperties: false,
              },
            },
          },
          required: ["description", "reasoning", "lines"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
  return JSON.parse(contentStr || "{}");
}
