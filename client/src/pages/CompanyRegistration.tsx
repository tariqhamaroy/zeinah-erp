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
  });

  const registerMutation = trpc.company.register.useMutation({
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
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
                />
              </div>

              <div>
                <Label htmlFor="tradeLicenseNo">Trade License Number *</Label>
                <Input
                  id="tradeLicenseNo"
                  value={formData.tradeLicenseNo}
                  onChange={(e) => handleChange("tradeLicenseNo", e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="taxRegistrationNo">Tax Registration Number</Label>
                <Input
                  id="taxRegistrationNo"
                  value={formData.taxRegistrationNo}
                  onChange={(e) => handleChange("taxRegistrationNo", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => handleChange("industry", e.target.value)}
                    placeholder="e.g., Retail, Manufacturing"
                  />
                </div>
                <div>
                  <Label htmlFor="legalStructure">Legal Structure</Label>
                  <Input
                    id="legalStructure"
                    value={formData.legalStructure}
                    onChange={(e) => handleChange("legalStructure", e.target.value)}
                    placeholder="e.g., LLC, Sole Proprietorship"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="vatPeriod">VAT Filing Period</Label>
                <Select
                  value={formData.vatPeriod}
                  onValueChange={(value) => handleChange("vatPeriod", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setLocation("/")} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={registerMutation.isPending} className="flex-1">
                  {registerMutation.isPending ? "Registering..." : "Register Company"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-600 mt-6">
          After registration, an admin will review and approve your account.
        </p>
      </div>
    </div>
  );
}
