import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { CheckCircle2, Building2, FileText, Calculator, TrendingUp, Shield } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      if (user?.role === "admin") {
        setLocation("/admin");
      } else if (user?.companyId) {
        setLocation("/dashboard");
      } else {
        setLocation("/register");
      }
    } else {
      window.location.href = getLoginUrl();
    }
  };

  const tiers = [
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
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-10" />}
            <h1 className="text-2xl font-bold text-slate-900">{APP_TITLE}</h1>
          </div>
          <div className="flex gap-3">
            {isAuthenticated ? (
              <>
                <Button variant="outline" onClick={() => setLocation(user?.role === "admin" ? "/admin" : "/dashboard")}>
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => window.location.href = getLoginUrl()}>
                  Sign In
                </Button>
                <Button onClick={handleGetStarted}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-5xl font-bold text-slate-900 mb-6">
            AI-Powered Accounting for UAE Businesses
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Streamline your financial operations with intelligent automation, IFRS compliance, and UAE tax reporting. 
            Built for modern businesses that demand accuracy and efficiency.
          </p>
          <Button size="lg" onClick={handleGetStarted} className="text-lg px-8 py-6">
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-slate-100">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Why Choose AFAQ Al Ain?</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Building2 className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>AI Document Processing</CardTitle>
                <CardDescription>
                  Upload invoices, receipts, and documents. Our AI automatically generates balanced journal entries with zero errors.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <FileText className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle>IFRS Compliant</CardTitle>
                <CardDescription>
                  All financial statements follow International Financial Reporting Standards, ensuring global compliance.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Calculator className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>UAE Tax Ready</CardTitle>
                <CardDescription>
                  VAT and Corporate Tax reporting built specifically for UAE Federal Tax Authority requirements.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-orange-600 mb-4" />
                <CardTitle>Financial Analytics</CardTitle>
                <CardDescription>
                  Track ROI, ROE, ROA, and other key metrics with real-time dashboards and trend analysis.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-red-600 mb-4" />
                <CardTitle>Bank-Level Security</CardTitle>
                <CardDescription>
                  Your financial data is encrypted and stored securely on AWS with automatic backups.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CheckCircle2 className="h-12 w-12 text-teal-600 mb-4" />
                <CardTitle>24/7 Support</CardTitle>
                <CardDescription>
                  Our team of accounting experts is always available to help you succeed.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-4">Subscription Plans</h3>
          <p className="text-center text-slate-600 mb-12">Choose the plan that fits your business needs</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier) => (
              <Card key={tier.name} className={tier.popular ? "border-blue-600 border-2 shadow-lg" : ""}>
                <CardHeader>
                  {tier.popular && (
                    <div className="bg-blue-600 text-white text-sm font-semibold px-3 py-1 rounded-full w-fit mb-2">
                      Most Popular
                    </div>
                  )}
                  <CardTitle className="text-2xl">{tier.name}</CardTitle>
                  <div className="text-3xl font-bold text-blue-600 mt-2">{tier.price}</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tier.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full mt-6" variant={tier.popular ? "default" : "outline"} onClick={handleGetStarted}>
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-blue-600 text-white">
        <div className="container mx-auto text-center max-w-3xl">
          <h3 className="text-3xl font-bold mb-4">Ready to Transform Your Accounting?</h3>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of UAE businesses that trust AFAQ Al Ain for their financial management.
          </p>
          <Button size="lg" variant="secondary" onClick={handleGetStarted} className="text-lg px-8 py-6">
            Start Free Trial Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8 px-4">
        <div className="container mx-auto text-center">
          <p className="text-sm">© 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.</p>
          <p className="text-xs mt-2 text-slate-400">Built with AI-powered technology for UAE businesses</p>
        </div>
      </footer>
    </div>
  );
}

