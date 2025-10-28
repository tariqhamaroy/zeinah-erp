import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { useLocation } from "wouter";
import { 
  Sparkles, 
  FileCheck, 
  BarChart3, 
  TrendingUp, 
  Shield, 
  Clock, 
  CheckCircle 
} from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Automation",
      description: "Upload invoices and receipts. Our AI automatically generates balanced journal entries with zero errors.",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      icon: FileCheck,
      title: "UAE Tax Compliance",
      description: "VAT and Corporate Tax reporting built specifically for UAE Federal Tax Authority compliance.",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      icon: BarChart3,
      title: "Real-Time Reporting",
      description: "IFRS-compliant financial statements generated instantly with opening balances and transactions.",
      gradient: "from-green-500 to-teal-500",
    },
    {
      icon: TrendingUp,
      title: "Financial Analytics",
      description: "Track ROI, ROE, ROA, and other key metrics with real-time dashboards and trend analysis.",
      gradient: "from-orange-500 to-red-500",
    },
    {
      icon: Shield,
      title: "Bank-Level Security",
      description: "Your financial data is encrypted and stored securely on AWS with automatic backups.",
      gradient: "from-indigo-500 to-purple-500",
    },
    {
      icon: Clock,
      title: "24/7 Support",
      description: "Our team of accounting experts is always available to help you succeed.",
      gradient: "from-teal-500 to-cyan-500",
    },
  ];

  const plans = [
    {
      name: "Basic",
      features: [
        "Accounting & Bookkeeping",
        "Journal Entries",
        "Trial Balance",
        "Income Statement",
        "Balance Sheet",
      ],
    },
    {
      name: "Primary",
      popular: true,
      features: [
        "All Basic Features",
        "Equity Statement",
        "Cash Flow Statement",
        "VAT Report (UAE FTA)",
        "Corporate Tax Report",
      ],
    },
    {
      name: "Premium",
      features: [
        "All Primary Features",
        "Financial Ratio Analysis",
        "Payroll Services",
        "Employee Management",
        "Advanced Analytics",
      ],
    },
    {
      name: "Enterprise",
      features: [
        "All Premium Features",
        "Procurement Management",
        "Bank Reconciliation",
        "Vendor Reconciliation",
        "Accounts Receivable",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src={APP_LOGO} alt="AFAQ Al Ain Logo" className="h-12 w-auto" />
            <span className="text-xl font-bold text-slate-900">{APP_TITLE}</span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setLocation("/login")}>
              Login
            </Button>
            <Button onClick={() => setLocation("/register")} className="bg-teal-600 hover:bg-teal-700">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-cyan-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">AFAQ Al Ain AI Accounting System</h1>
          <p className="text-xl mb-8 text-teal-50 max-w-3xl mx-auto">
            Complete Enterprise Resource Planning solution powered by AI. Streamline your financial operations with intelligent automation, IFRS compliance, and UAE tax reporting.
          </p>
          <Button size="lg" variant="secondary" onClick={() => setLocation("/register")} className="bg-white text-teal-600 hover:bg-slate-100">
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-900">
            Why Choose AFAQ Al Ain AI Accounting System?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card 
                key={feature.title} 
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <CardHeader>
                  <div className={`h-14 w-14 rounded-lg bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                  <CardDescription className="text-base text-slate-600">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Plans */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4 text-slate-900">Subscription Plans</h2>
          <p className="text-center text-slate-600 mb-12">Choose the plan that fits your business needs</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <Card 
                key={plan.name} 
                className={`relative border-2 hover:shadow-xl transition-all duration-300 ${
                  plan.popular ? "border-teal-500 shadow-lg scale-105" : "border-slate-200"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-teal-500 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-md">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl font-bold text-slate-900">{plan.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6 min-h-[200px]">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-teal-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${
                      plan.popular 
                        ? "bg-teal-600 hover:bg-teal-700 text-white" 
                        : "bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-50"
                    }`}
                    onClick={() => window.location.href = "mailto:info@afaqalain.ae?subject=Subscription Inquiry - " + plan.name}
                  >
                    Contact Us
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-cyan-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Business?</h2>
          <p className="text-xl mb-8 text-teal-50 max-w-2xl mx-auto">
            Join thousands of UAE businesses that trust AFAQ Al Ain for their complete financial management.
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={() => setLocation("/register")}
            className="bg-white text-teal-600 hover:bg-slate-100"
          >
            Start Free Trial Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <img src={APP_LOGO} alt="AFAQ Al Ain Logo" className="h-10 w-auto" />
            <span className="text-lg font-semibold text-slate-300">AFAQ Al Ain AI Accounting System</span>
          </div>
          <p className="text-slate-400">© 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.</p>
          <p className="text-sm text-slate-500 mt-2">
            Contact: info@afaqalain.ae | Powered by AFAQ Al Ain
          </p>
        </div>
      </footer>
    </div>
  );
}

