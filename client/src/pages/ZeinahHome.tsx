import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { 
  BarChart3, 
  Shield, 
  Clock, 
  TrendingUp, 
  FileText, 
  Zap,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function ZeinahHome() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "AI-Powered Automation",
      description: "Intelligent document processing and automatic journal entry generation",
      color: "from-teal-500 to-cyan-500"
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "IFRS Compliant",
      description: "All financial statements follow International Financial Reporting Standards",
      color: "from-cyan-500 to-blue-500"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "UAE Tax Ready",
      description: "VAT and Corporate Tax reporting built for UAE Federal Tax Authority",
      color: "from-emerald-500 to-teal-500"
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Real-Time Analytics",
      description: "Comprehensive financial dashboards with live metrics and KPIs",
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Bank-Level Security",
      description: "Enterprise-grade encryption and AWS-backed data protection",
      color: "from-indigo-500 to-purple-500"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "24/7 Support",
      description: "Round-the-clock expert support from accounting professionals",
      color: "from-purple-500 to-pink-500"
    }
  ];

  const plans = [
    {
      name: "Basic",
      price: "Contact",
      features: [
        "Chart of Accounts",
        "Journal Entries",
        "Trial Balance",
        "Income Statement",
        "Balance Sheet",
        "IFRS Reports"
      ],
      highlighted: false
    },
    {
      name: "Professional",
      price: "Contact",
      features: [
        "All Basic Features",
        "Cash Flow Statement",
        "Equity Statement",
        "VAT Report (FTA)",
        "Corporate Tax Report",
        "Financial Ratios",
        "Tax Compliance Tools"
      ],
      highlighted: true,
      badge: "Most Popular"
    },
    {
      name: "Premium",
      price: "Contact",
      features: [
        "All Professional Features",
        "Procurement Management",
        "Inventory Management",
        "Bank Reconciliation",
        "Vendor Reconciliation",
        "Accounts Receivable",
        "Advanced Analytics"
      ],
      highlighted: false
    },
    {
      name: "Enterprise",
      price: "Contact",
      features: [
        "All Premium Features",
        "Payroll Processing",
        "Employee Management",
        "Advanced Reporting",
        "Custom Integrations",
        "Dedicated Account Manager",
        "24/7 Priority Support"
      ],
      highlighted: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">Z</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Zeinah ERP</h1>
              <p className="text-xs text-slate-500">by AFAQ Al Ain</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/login")}
              className="border-slate-300 hover:bg-slate-50"
            >
              Sign In
            </Button>
            <Button 
              onClick={() => setLocation("/register")}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Zeinah ERP
            <span className="block bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
              AI-Powered Accounting for UAE Businesses
            </span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-8">
            Complete Enterprise Resource Planning solution by AFAQ Al Ain. Streamline your financial operations with intelligent automation, IFRS compliance, and UAE tax reporting.
          </p>
          <Button 
            size="lg"
            onClick={() => setLocation("/register")}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white text-lg px-8 py-6"
          >
            Start Your Free Trial
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-b from-transparent to-slate-50 rounded-3xl">
        <h3 className="text-4xl font-bold text-center text-slate-900 mb-16">
          Why Choose Zeinah ERP?
        </h3>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-xl p-8 border border-slate-200 hover:border-teal-300 hover:shadow-lg transition-all duration-300 group"
            >
              <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                {feature.icon}
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h4>
              <p className="text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Subscription Plans */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h3 className="text-4xl font-bold text-center text-slate-900 mb-4">
          Subscription Plans
        </h3>
        <p className="text-center text-slate-600 text-lg mb-16">
          Choose the plan that fits your business needs
        </p>
        
        <div className="grid md:grid-cols-4 gap-6">
          {plans.map((plan, idx) => (
            <div 
              key={idx}
              className={`rounded-2xl border-2 transition-all duration-300 ${
                plan.highlighted 
                  ? "border-teal-600 bg-gradient-to-br from-teal-50 to-cyan-50 shadow-xl md:scale-105" 
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              {plan.badge && (
                <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white text-sm font-bold px-4 py-2 text-center">
                  {plan.badge}
                </div>
              )}
              <div className="p-8">
                <h4 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h4>
                <p className="text-3xl font-bold text-teal-600 mb-6">{plan.price}</p>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  onClick={() => setLocation("/register")}
                  className={`w-full ${
                    plan.highlighted
                      ? "bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                  }`}
                >
                  Get Started
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-teal-600 to-cyan-600 py-16 mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Accounting?
          </h3>
          <p className="text-xl text-teal-50 mb-8">
            Join thousands of UAE businesses that trust Zeinah ERP for their complete financial management.
          </p>
          <Button 
            size="lg"
            onClick={() => setLocation("/register")}
            className="bg-white hover:bg-slate-100 text-teal-600 font-bold px-8 py-6"
          >
            Start Free Trial Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">Z</span>
              </div>
              <span className="text-white font-bold">Zeinah ERP</span>
            </div>
            <p className="text-sm">© 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.</p>
          </div>
          <div className="border-t border-slate-700 pt-8 text-center text-sm">
            <p>Powered by AFAQ Al Ain - Your trusted partner in financial management</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

