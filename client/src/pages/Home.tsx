import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Building2, FileText, TrendingUp, Calculator, Shield, Clock, CheckCircle } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Building2,
      title: "AI Document Processing",
      description: "Upload invoices, receipts, and cheques. Our AI automatically generates balanced journal entries with zero errors.",
    },
    {
      icon: FileText,
      title: "IFRS Compliant",
      description: "All financial statements follow International Financial Reporting Standards, ensuring global compliance.",
    },
    {
      icon: Calculator,
      title: "UAE Tax Ready",
      description: "VAT and Corporate Tax reporting built specifically for UAE Federal Tax Authority requirements.",
    },
    {
      icon: TrendingUp,
      title: "Financial Analytics",
      description: "Track ROI, ROE, ROA, and other key metrics with real-time dashboards and trend analysis.",
    },
    {
      icon: Shield,
      title: "Bank-Level Security",
      description: "Your financial data is encrypted and stored securely on AWS with automatic backups.",
    },
    {
      icon: Clock,
      title: "24/7 Support",
      description: "Our team of accounting experts is always available to help you succeed.",
    },
  ];

  const plans = [
    {
      name: "Basic",
      price: "Contact Us",
      features: [
        "Accounting & Bookkeeping",
        "Journal Entries Management",
        "Trial Balance",
        "Income Statement",
        "Balance Sheet",
        "IFRS Compliant Reports",
      ],
    },
    {
      name: "Primary",
      price: "Contact Us",
      popular: true,
      features: [
        "All Basic Features",
        "Equity Statement",
        "Cash Flow Statement",
        "VAT Report (UAE FTA)",
        "Corporate Tax Report",
        "Tax Compliance Tools",
      ],
    },
    {
      name: "Premium",
      price: "Contact Us",
      features: [
        "All Primary Features",
        "Financial Ratio Analysis",
        "ROI, ROE, ROA Metrics",
        "Payroll Services",
        "Employee Management",
        "Advanced Analytics",
      ],
    },
    {
      name: "Enterprise",
      price: "Contact Us",
      features: [
        "All Premium Features",
        "Procurement Management",
        "Bank Reconciliation",
        "Vendor Reconciliation",
        "Accounts Receivable",
        "Dedicated Support",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src={APP_LOGO} alt="AFAQ Al Ain Logo" className="h-12 w-auto" />
            <span className="text-xl font-bold text-slate-900">{APP_TITLE}</span>
          </div>
          <div className="flex gap-3">
            {isAuthenticated ? (
              <>
                <Button variant="outline" onClick={() => setLocation(user?.role === "admin" ? "/admin" : "/dashboard")}>
                  Dashboard
                </Button>
                <Button variant="ghost" onClick={async () => {
                  // Clear any local storage
                  localStorage.clear();
                  // Redirect to login
                  window.location.href = "/login";
                }}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setLocation("/login")}>
                  Login
                </Button>
                <Button onClick={() => setLocation("/register")}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-teal-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Zeinah ERP - AI-Powered Accounting for UAE Businesses</h1>
          <p className="text-xl mb-8 text-teal-50 max-w-3xl mx-auto">
            Complete Enterprise Resource Planning solution by AFAQ Al Ain. Streamline your financial operations with intelligent automation, IFRS compliance, and UAE tax reporting. 
            Built for modern businesses that demand accuracy and efficiency.
          </p>
          <Button size="lg" variant="secondary" onClick={() => setLocation("/register")}>
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-900">Why Choose Zeinah ERP by AFAQ Al Ain?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="border-2 hover:border-teal-600 transition-colors">
                <CardHeader>
                  <feature.icon className="h-12 w-12 text-teal-600 mb-3" />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Plans */}
      <section className="py-16 bg-slate-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4 text-slate-900">Subscription Plans</h2>
          <p className="text-center text-slate-600 mb-12">Choose the plan that fits your business needs</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <Card key={plan.name} className={`relative ${plan.popular ? "border-2 border-teal-600 shadow-xl" : ""}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-teal-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-3xl font-bold text-teal-600">{plan.price}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-teal-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full" 
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => setLocation("/register")}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-teal-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Business with Zeinah ERP?</h2>
          <p className="text-xl mb-8 text-teal-50 max-w-2xl mx-auto">
            Join thousands of UAE businesses that trust AFAQ Al Ain and Zeinah ERP for their complete financial management.
          </p>
          <Button size="lg" variant="secondary" onClick={() => setLocation("/register")}>
            Start Free Trial Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <img src={APP_LOGO} alt="AFAQ Al Ain Logo" className="h-10 w-auto" />
            <span className="text-lg font-semibold text-slate-300">Zeinah ERP</span>
          </div>
          <p className="text-slate-400">© 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.</p>
          <p className="text-sm text-slate-500 mt-2">Powered by AFAQ Al Ain - Your trusted partner in financial management</p>
        </div>
      </footer>
    </div>
  );
}
