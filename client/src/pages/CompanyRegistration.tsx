import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { APP_TITLE } from "@/const";

// UAE Legal Entity Types
const LEGAL_TYPES = [
  { value: "llc", label: "Limited Liability Company (LLC)" },
  { value: "sole_proprietorship", label: "Sole Proprietorship" },
  { value: "partnership", label: "Partnership" },
  { value: "free_zone", label: "Free Zone Company" },
  { value: "branch", label: "Branch of Foreign Company" },
  { value: "public_joint_stock", label: "Public Joint Stock Company" },
  { value: "private_joint_stock", label: "Private Joint Stock Company" },
  { value: "civil_company", label: "Civil Company" },
  { value: "holding_company", label: "Holding Company" },
];

// Industry Classifications
const INDUSTRIES = [
  { value: "accounting", label: "Accounting & Bookkeeping" },
  { value: "agriculture", label: "Agriculture & Farming" },
  { value: "automotive", label: "Automotive & Transportation" },
  { value: "construction", label: "Construction & Real Estate" },
  { value: "consulting", label: "Consulting Services" },
  { value: "education", label: "Education & Training" },
  { value: "finance", label: "Finance & Banking" },
  { value: "healthcare", label: "Healthcare & Medical" },
  { value: "hospitality", label: "Hospitality & Tourism" },
  { value: "it", label: "Information Technology" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "retail", label: "Retail & Wholesale" },
  { value: "logistics", label: "Logistics & Supply Chain" },
  { value: "media", label: "Media & Entertainment" },
  { value: "oil_gas", label: "Oil & Gas" },
  { value: "professional_services", label: "Professional Services" },
  { value: "telecommunications", label: "Telecommunications" },
  { value: "trading", label: "Trading & Import/Export" },
  { value: "other", label: "Other" },
];

export default function CompanyRegistration() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    tradeLicenseNo: "",
    taxRegistrationNo: "",
    phone: "",
    email: "",
    address: "",
    industry: "",
    legalStructure: "",
    vatPeriod: "quarterly" as "monthly" | "quarterly",
    userName: "",
    userEmail: "",
    password: "",
    confirmPassword: "",
  });

   const registerMutation = trpc.company.register.useMutation();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.legalStructure) {
      toast.error("Please select a legal type");
      return;
    }
    if (!formData.industry) {
      toast.error("Please select an industry");
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    registerMutation.mutate(formData, {
      onSuccess: () => {
        toast.success("Registration Successful!", {
          description: "Your company has been registered. Please wait for admin approval.",
        });
        setTimeout(() => setLocation("/"), 2000);
      },
      onError: (error) => {
        toast.error("Registration Failed", {
          description: error.message,
        });
      },
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Company Registration</h1>
          <p className="text-slate-600">Register your company to access {APP_TITLE}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
            <CardDescription>
              Please provide accurate information. All fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                  placeholder="Enter your company name"
                />
              </div>

              <div>
                <Label htmlFor="tradeLicenseNo">Trade License Number *</Label>
                <Input
                  id="tradeLicenseNo"
                  value={formData.tradeLicenseNo}
                  onChange={(e) => handleChange("tradeLicenseNo", e.target.value)}
                  required
                  placeholder="e.g., 123456"
                />
              </div>

              <div>
                <Label htmlFor="taxRegistrationNo">Tax Registration Number (TRN)</Label>
                <Input
                  id="taxRegistrationNo"
                  value={formData.taxRegistrationNo}
                  onChange={(e) => handleChange("taxRegistrationNo", e.target.value)}
                  placeholder="15-digit TRN"
                />
              </div>

              <div>
                <Label htmlFor="legalStructure">Legal Type *</Label>
                <Select value={formData.legalStructure} onValueChange={(value) => handleChange("legalStructure", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select legal entity type" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEGAL_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="industry">Industry *</Label>
                <Select value={formData.industry} onValueChange={(value) => handleChange("industry", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((industry) => (
                      <SelectItem key={industry.value} value={industry.value}>
                        {industry.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    required
                    placeholder="+971 XX XXX XXXX"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    required
                    placeholder="company@example.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  required
                  placeholder="Full company address"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="vatPeriod">VAT Filing Period</Label>
                <Select value={formData.vatPeriod} onValueChange={(value) => handleChange("vatPeriod", value as "monthly" | "quarterly")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-4">User Account Information</h3>
                <p className="text-sm text-slate-600 mb-4">Create your login credentials to access the system</p>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="userName">Your Full Name *</Label>
                    <Input
                      id="userName"
                      value={formData.userName}
                      onChange={(e) => handleChange("userName", e.target.value)}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="userEmail">Your Email *</Label>
                    <Input
                      id="userEmail"
                      type="email"
                      value={formData.userEmail}
                      onChange={(e) => handleChange("userEmail", e.target.value)}
                      required
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => handleChange("password", e.target.value)}
                        required
                        placeholder="At least 6 characters"
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleChange("confirmPassword", e.target.value)}
                        required
                        placeholder="Re-enter password"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? "Registering..." : "Register Company"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/")}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-slate-600">
          <p>Already registered? <a href="/" className="text-teal-600 hover:underline">Go to Dashboard</a></p>
        </div>
      </div>
    </div>
  );
}
