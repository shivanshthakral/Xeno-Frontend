'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Briefcase, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  Compass, 
  ShieldAlert,
  Users,
  Award,
  Smartphone,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import api from '../../services/api';

export default function ExecutivePage() {
  // Fetch dynamic executive report summary from backend
  const { data: report, isLoading, isError, refetch } = useQuery({
    queryKey: ['executiveReport'],
    queryFn: async () => {
      const response = await api.get('/analytics/executive-summary');
      return response.data.data;
    }
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="text-sm text-slate-400">Compiling executive briefing...</span>
        </div>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center p-8 bg-rose-950/20 border border-rose-800/30 text-rose-200 rounded-xl flex flex-col items-center gap-4 max-w-md">
          <p className="font-semibold text-rose-400 text-sm">Executive Briefing Unavailable</p>
          <p className="text-xs text-slate-400">Could not compile executive scorecard. Check your connection or retry.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-100 rounded-lg font-bold transition-all duration-200 cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-indigo-400" />
            Executive Intelligence Command
          </h2>
          <p className="text-sm text-slate-400">Leadership briefing of high-impact opportunities, health ratings, and forecast metrics.</p>
        </div>
        <div className="bg-slate-900 border border-slate-850 px-4 py-2.5 rounded-xl text-xs text-slate-400 font-mono">
          Report Generated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Primary KPI Grid (Upgrade 3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Growth Score Gauge */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">AI Growth Score</span>
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="56" cy="56" r="46" stroke="#1e293b" strokeWidth="8" fill="transparent" />
              <circle
                cx="56"
                cy="56"
                r="46"
                stroke="#6366f1"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="289"
                strokeDashoffset={289 - (289 * (report.growthScore || 87)) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-black text-slate-100">{report.growthScore || 87}</span>
              <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Score</span>
            </div>
          </div>
          <span className="text-[10px] text-emerald-400 font-extrabold uppercase mt-3 tracking-widest flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Optimal
          </span>
        </div>

        {/* Top Segment */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Top Segment Target</span>
            <h4 className="text-lg font-black text-slate-200">{report.topAudience}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Audience group yielding the highest customer lifetime value sum.</p>
          </div>
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-850 text-indigo-400">
            <Users className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Dynamic Index</span>
          </div>
        </div>

        {/* Top Channel */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Top Conversion Channel</span>
            <h4 className="text-lg font-black text-slate-200">{report.topChannel}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Messaging channel delivering the highest average conversions rate.</p>
          </div>
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-850 text-emerald-400">
            <Smartphone className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Automated Choice</span>
          </div>
        </div>

        {/* Revenue Forecast */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">30D Active Revenue</span>
            <h4 className="text-2xl font-black text-emerald-400">₹{report.monthlyRevenue.toLocaleString()}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Aggregated value of all paid customer orders in the last 30 days.</p>
          </div>
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-850 text-emerald-400">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Calculated Sum</span>
          </div>
        </div>

      </div>

      {/* Opportunities and Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Biggest Opportunity */}
        <div className="bg-slate-900/40 border border-slate-850/80 p-6 rounded-2xl flex flex-col justify-between glass-card">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-xs tracking-wider">
              <Compass className="w-4 h-4" />
              Biggest Opportunity Detected
            </div>
            <h4 className="text-lg font-bold text-slate-200">{report.biggestOpportunity}</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Marketers can drive significant revenue gains by re-engaging uncontacted high-value customer cohorts.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-850 text-xs text-indigo-300 font-medium">
            AI Recommended Action: <span className="font-semibold italic">"{report.nextRecommendation}"</span>
          </div>
        </div>

        {/* Biggest Risk */}
        <div className="bg-slate-900/40 border border-slate-850/80 p-6 rounded-2xl flex flex-col justify-between glass-card">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold uppercase text-xs tracking-wider">
              <ShieldAlert className="w-4 h-4" />
              Biggest Risk Detected
            </div>
            <h4 className="text-lg font-bold text-slate-200">Customer Churn Rate Risks</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              {report.biggestRisk} High churn tags could affect customer lifetime values in future quarters.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-850 text-xs text-rose-300 font-medium">
            AI Warning Action: <span className="font-semibold">Optimize segment tags and trigger SMS reactivation campaigns.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
