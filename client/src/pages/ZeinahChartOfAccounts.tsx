import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Search, Filter } from "lucide-react";
import { toast } from "sonner";

interface Account {
  id: string;
  code: string;
  name: string;
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";
  subType: string;
  description: string;
  balance: number;
  isActive: boolean;
  createdAt: string;
}

const ACCOUNT_TYPES = [
  { value: "ASSET", label: "Asset", color: "bg-blue-100 text-blue-800" },
  { value: "LIABILITY", label: "Liability", color: "bg-red-100 text-red-800" },
  { value: "EQUITY", label: "Equity", color: "bg-green-100 text-green-800" },
  { value: "REVENUE", label: "Revenue", color: "bg-emerald-100 text-emerald-800" },
  { value: "EXPENSE", label: "Expense", color: "bg-orange-100 text-orange-800" },
];

const ASSET_SUBTYPES = ["Current Assets", "Fixed Assets", "Intangible Assets"];
const LIABILITY_SUBTYPES = ["Current Liabilities", "Long-term Liabilities"];
const EQUITY_SUBTYPES = ["Share Capital", "Retained Earnings", "Reserves"];
const REVENUE_SUBTYPES = ["Operating Revenue", "Non-Operating Revenue"];
const EXPENSE_SUBTYPES = ["Operating Expenses", "Administrative Expenses", "Financial Expenses"];

export default function ZeinahChartOfAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([
    {
      id: "1",
      code: "1000",
      name: "Cash",
      type: "ASSET",
      subType: "Current Assets",
      description: "Cash on hand and in bank",
      balance: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      code: "2000",
      name: "Accounts Payable",
      type: "LIABILITY",
      subType: "Current Liabilities",
      description: "Amounts owed to suppliers",
      balance: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    type: "ASSET" as const,
    subType: "Current Assets",
    description: "",
  });

  const getSubtypes = (type: string) => {
    switch (type) {
      case "ASSET":
        return ASSET_SUBTYPES;
      case "LIABILITY":
        return LIABILITY_SUBTYPES;
      case "EQUITY":
        return EQUITY_SUBTYPES;
      case "REVENUE":
        return REVENUE_SUBTYPES;
      case "EXPENSE":
        return EXPENSE_SUBTYPES;
      default:
        return [];
    }
  };

  const handleAddAccount = () => {
    if (!formData.code || !formData.name) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (editingId) {
      setAccounts(
        accounts.map((acc) =>
          acc.id === editingId
            ? { ...acc, ...formData, id: editingId }
            : acc
        )
      );
      toast.success("Account updated successfully");
      setEditingId(null);
    } else {
      const newAccount: Account = {
        id: Date.now().toString(),
        ...formData,
        balance: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      setAccounts([...accounts, newAccount]);
      toast.success("Account created successfully");
    }

    setFormData({
      code: "",
      name: "",
      type: "ASSET",
      subType: "Current Assets",
      description: "",
    });
    setShowForm(false);
  };

  const handleEdit = (account: Account) => {
    setFormData({
      code: account.code,
      name: account.name,
      type: account.type,
      subType: account.subType,
      description: account.description,
    });
    setEditingId(account.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setAccounts(accounts.filter((acc) => acc.id !== id));
    toast.success("Account deleted successfully");
  };

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "ALL" || acc.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const accountsByType = ACCOUNT_TYPES.reduce(
    (acc, type) => {
      acc[type.value] = filteredAccounts.filter((a) => a.type === type.value);
      return acc;
    },
    {} as Record<string, Account[]>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Chart of Accounts</h2>
          <p className="text-slate-600 mt-1">Manage your account structure and hierarchy</p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setFormData({
              code: "",
              name: "",
              type: "ASSET",
              subType: "Current Assets",
              description: "",
            });
            setShowForm(!showForm);
          }}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Account
        </Button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
          <CardHeader>
            <CardTitle>{editingId ? "Edit Account" : "Create New Account"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="code">Account Code *</Label>
                <Input
                  id="code"
                  placeholder="e.g., 1000"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="border-teal-200 focus:border-teal-500"
                />
              </div>
              <div>
                <Label htmlFor="name">Account Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Cash"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="border-teal-200 focus:border-teal-500"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Account Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => {
                    setFormData({
                      ...formData,
                      type: value as Account["type"],
                      subType: getSubtypes(value)[0],
                    });
                  }}
                >
                  <SelectTrigger id="type" className="border-teal-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="subType">Sub Type *</Label>
                <Select value={formData.subType} onValueChange={(value) => setFormData({ ...formData, subType: value })}>
                  <SelectTrigger id="subType" className="border-teal-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getSubtypes(formData.type).map((subType) => (
                      <SelectItem key={subType} value={subType}>
                        {subType}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Account description (optional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="border-teal-200 focus:border-teal-500"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddAccount}
                className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
              >
                {editingId ? "Update Account" : "Create Account"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-slate-300"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48 border-slate-300">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            {ACCOUNT_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Accounts by Type */}
      <Tabs defaultValue="ASSET" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {ACCOUNT_TYPES.map((type) => (
            <TabsTrigger key={type.value} value={type.value}>
              {type.label}
              <span className="ml-2 text-xs bg-slate-200 px-2 py-1 rounded">
                {accountsByType[type.value]?.length || 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {ACCOUNT_TYPES.map((type) => (
          <TabsContent key={type.value} value={type.value}>
            {accountsByType[type.value]?.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-slate-500">
                  No {type.label.toLowerCase()} accounts found
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {accountsByType[type.value]?.map((account) => (
                  <Card key={account.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${type.color}`}>
                              {account.type}
                            </span>
                            <span className="text-sm text-slate-500">{account.subType}</span>
                          </div>
                          <h4 className="font-bold text-slate-900">{account.code} - {account.name}</h4>
                          {account.description && (
                            <p className="text-sm text-slate-600 mt-1">{account.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(account)}
                            className="text-teal-600 hover:bg-teal-50"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(account.id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
        <CardHeader>
          <CardTitle className="text-lg">Account Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            {ACCOUNT_TYPES.map((type) => (
              <div key={type.value} className="text-center">
                <p className="text-sm text-slate-600 mb-1">{type.label}</p>
                <p className="text-2xl font-bold text-slate-900">
                  {accountsByType[type.value]?.length || 0}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

