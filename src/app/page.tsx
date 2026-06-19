'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Brain, 
  ArrowRight, 
  Sparkles, 
  Target, 
  Activity, 
  TrendingUp, 
  Briefcase, 
  Smartphone, 
  Cpu, 
  CheckCircle,
  Database,
  Megaphone,
  BarChart3,
  Lightbulb
} from 'lucide-react';

// Counter component for animated stats (Priority 5)
function StatCounter({ target, suffix = '', duration = 1200 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [target, duration]);

  return <span>{count.toLocaleString()}{suffix}</span>;
}

export default function MarketingLandingPage() {
  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState(0);

  // Auto-cycle workflow highlight animation
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveWorkflowIndex((prev) => (prev + 1) % 7);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const workflowSteps = [
    { label: 'Customer Data', desc: 'Sync customer histories and databases', icon: Database, color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
    { label: 'AI Segmentation', desc: 'Auto-categorize matching audiences', icon: Brain, color: 'text-violet-400 border-violet-500/20 bg-violet-500/5' },
    { label: 'Campaign Generation', desc: 'Write hyper-personalized messages', icon: Sparkles, color: 'text-sky-400 border-sky-500/20 bg-sky-500/5' },
    { label: 'Campaign Launch', desc: 'Simulate multichannels webhook calls', icon: Megaphone, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
    { label: 'Lifecycle Tracking', desc: 'Live event updates (opens/clicks)', icon: Activity, color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    { label: 'Analytics', desc: 'Aggregate outcomes & conversions', icon: BarChart3, color: 'text-pink-400 border-pink-500/20 bg-pink-500/5' },
    { label: 'Growth Recommendations', desc: 'Detect high-yield opportunities', icon: Lightbulb, color: 'text-teal-400 border-teal-500/20 bg-teal-500/5' }
  ];

  const features = [
    {
      title: 'AI Campaign Studio',
      description: 'Generate campaigns from natural language goals.',
      icon: Sparkles,
      color: 'text-indigo-400 border-indigo-500/20 bg-indigo-950/10'
    },
    {
      title: 'AI Segmentation',
      description: 'Identify high-value customer audiences instantly.',
      icon: Target,
      color: 'text-violet-400 border-violet-500/20 bg-violet-950/10'
    },
    {
      title: 'Lifecycle Intelligence',
      description: 'Track every customer interaction in real time.',
      icon: Activity,
      color: 'text-sky-400 border-sky-500/20 bg-sky-950/10'
    },
    {
      title: 'Revenue Forecasting',
      description: 'Predict campaign performance before launch.',
      icon: TrendingUp,
      color: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/10'
    },
    {
      title: 'Executive Dashboard',
      description: 'Business intelligence for leadership teams.',
      icon: Briefcase,
      color: 'text-amber-400 border-amber-500/20 bg-amber-950/10'
    },
    {
      title: 'Multi-Channel Engagement',
      description: 'Email, SMS, WhatsApp and future channels.',
      icon: Smartphone,
      color: 'text-pink-400 border-pink-500/20 bg-pink-950/10'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden relative">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] bg-sky-650/5 rounded-full blur-[160px] pointer-events-none"></div>

      {/* Main Header Brand Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-900/60 z-10">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600/20 p-2 rounded-xl border border-indigo-500/30 flex items-center justify-center">
            <Brain className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <span className="font-extrabold text-slate-100 text-lg tracking-wide text-glow-indigo">AI Powered CRM</span>
            <span className="text-[10px] text-indigo-400 block font-bold tracking-wider uppercase -mt-0.5">Growth Intelligence</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link 
            href="/login" 
            className="text-sm text-slate-450 hover:text-slate-100 font-semibold transition-colors px-4 py-2"
          >
            Sign In
          </Link>
          <Link 
            href="/register" 
            className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-sm font-bold px-4.5 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-indigo-600/15"
          >
            Start Free
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 md:py-20 w-full space-y-28 z-10">
        
        {/* 1. Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-8 py-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 bg-indigo-950/20 border border-indigo-500/25 px-4.5 py-1.5 rounded-full text-indigo-300 text-xs font-bold shadow-inner"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            AI-Native CRM & Growth Engine
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-slate-100 tracking-tight leading-none"
          >
            Predict. <span className="text-indigo-400">Engage.</span><br />
            Convert. <span className="text-glow-indigo">Grow.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            An AI-Native Customer Growth Platform that automatically discovers opportunities, generates campaigns, predicts revenue, tracks customer journeys, and helps businesses scale faster through intelligent decision-making.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center gap-4 pt-4"
          >
            <Link 
              href="/register" 
              className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold px-7 py-4 rounded-xl transition-all duration-200 flex items-center gap-2 text-base shadow-xl shadow-indigo-650/20 hover:translate-y-[-1px]"
            >
              Start Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="/login" 
              className="bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-200 font-bold px-7 py-4 rounded-xl transition-all duration-200 text-base flex items-center gap-2"
            >
              Sign In
            </Link>
          </motion.div>
        </section>

        {/* 2. AI Workflow Visual (Priority 3) */}
        <section className="space-y-8">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest block">Operational Loop</span>
            <h2 className="text-3xl font-extrabold text-slate-200 tracking-tight">AI Growth Flywheel</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Watch how client actions automatically feedback into intelligence metrics.</p>
          </div>

          <div className="glass-card border border-slate-900 p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-40 blur-xl pointer-events-none"></div>

            {/* Glowing Pipeline Connector Line */}
            <div className="absolute inset-0 flex items-center px-16 pointer-events-none hidden lg:flex">
              <svg className="w-full h-2 overflow-visible">
                <line
                  x1="0%"
                  y1="50%"
                  x2="100%"
                  y2="50%"
                  stroke="url(#flow-gradient)"
                  strokeWidth="2"
                  strokeDasharray="8,6"
                  className="connector-flow-line"
                />
                <defs>
                  <linearGradient id="flow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div className="relative grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 z-10">
              {workflowSteps.map((step, idx) => {
                const Icon = step.icon;
                const isActive = activeWorkflowIndex === idx;

                return (
                  <motion.div
                    key={step.label}
                    animate={{
                      scale: isActive ? 1.05 : 1,
                      borderColor: isActive ? 'rgba(99, 102, 241, 0.45)' : 'rgba(255, 255, 255, 0.03)',
                      backgroundColor: isActive ? 'rgba(99, 102, 241, 0.08)' : 'rgba(15, 23, 42, 0.35)',
                      boxShadow: isActive ? '0 10px 25px -10px rgba(99, 102, 241, 0.25)' : 'none'
                    }}
                    transition={{ duration: 0.4 }}
                    className="border border-slate-900 bg-slate-950/40 p-4.5 rounded-2xl flex flex-col items-center justify-between text-center min-h-[140px] relative transition-all duration-300 cursor-pointer"
                    onClick={() => setActiveWorkflowIndex(idx)}
                  >
                    <div className={`${step.color} p-2 rounded-xl border mb-2 flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest">Step 0{idx+1}</span>
                    <h4 className="text-xs font-bold text-slate-200 mt-2 truncate w-full">{step.label}</h4>
                    <p className="text-[9px] text-slate-500 leading-relaxed mt-1 hidden md:block">{step.desc}</p>
                    
                    {/* Active pulse bubble */}
                    {isActive && (
                      <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-indigo-500 border-2 border-slate-950 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-100 animate-ping"></span>
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Feature Showcase */}
        <section className="space-y-12">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest block">Capabilities</span>
            <h2 className="text-3xl font-extrabold text-slate-200 tracking-tight">Engineered for Scale</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Everything you need to automate personalization and forecast metrics.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div 
                  key={feat.title}
                  className="glass-card border border-slate-900 p-6 rounded-2xl hover:border-slate-800/80 hover:bg-slate-900/10 transition-all duration-300 relative overflow-hidden group flex flex-col justify-between"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-650/5 rounded-full blur-xl pointer-events-none group-hover:bg-indigo-650/10 transition-all"></div>
                  
                  <div className="space-y-4">
                    <div className={`${feat.color} p-2.5 rounded-xl border w-fit flex items-center justify-center shadow-inner`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">{feat.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed mt-2">{feat.description}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-900/60 text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">
                    Enterprise Grade
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Animated Stats Section (Priority 4) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card border border-slate-900 p-6 rounded-2xl text-center relative overflow-hidden flex flex-col justify-center">
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-indigo-650/5 rounded-full blur-xl"></div>
            <h4 className="text-3xl md:text-4xl font-black text-indigo-400 text-glow-indigo">
              <StatCounter target={500} suffix="+" />
            </h4>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-2">Customers Analyzed</p>
          </div>

          <div className="glass-card border border-slate-900 p-6 rounded-2xl text-center relative overflow-hidden flex flex-col justify-center">
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-emerald-650/5 rounded-full blur-xl"></div>
            <h4 className="text-3xl md:text-4xl font-black text-emerald-400 text-glow-emerald">
              <StatCounter target={1634} suffix="+" />
            </h4>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-2">Transactions Logged</p>
          </div>

          <div className="glass-card border border-slate-900 p-6 rounded-2xl text-center relative overflow-hidden flex flex-col justify-center">
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-indigo-650/5 rounded-full blur-xl"></div>
            <h4 className="text-3xl md:text-4xl font-black text-slate-200">
              <StatCounter target={90} suffix="%" />
            </h4>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-2">Delivery Reliability</p>
          </div>

          <div className="glass-card border border-slate-900 p-6 rounded-2xl text-center relative overflow-hidden flex flex-col justify-center bg-indigo-600/5">
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl"></div>
            <h4 className="text-lg font-black text-indigo-300 flex items-center justify-center gap-1.5">
              <Cpu className="w-5 h-5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
              AI Powered
            </h4>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-2">Growth Decision Engine</p>
          </div>
        </section>

      </main>

      {/* Footer bar */}
      <footer className="w-full border-t border-slate-900/60 py-8 text-center text-xs text-slate-650 bg-slate-950 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold text-slate-400">AI Powered CRM &copy; 2026</span>
          </div>
          <p className="text-slate-500 font-medium">Built for High Growth SaaS Marketers. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
