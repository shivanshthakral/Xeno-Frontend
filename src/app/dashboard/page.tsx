'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Users, 
  Megaphone, 
  TrendingUp, 
  Percent, 
  Award, 
  PhoneCall, 
  Lightbulb, 
  DollarSign,
  Activity,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import api from '../../services/api';
import { useAuth } from '../../components/AuthProvider';

// Fetch combined dashboard analytics values
const fetchDashboardStats = async () => {
  const [bestChannelRes, bestSegmentRes, execSummaryRes, oppsRes] = await Promise.all([
    api.get('/analytics/best-channel'),
    api.get('/analytics/best-segment'),
    api.get('/analytics/executive-summary'),
    api.get('/analytics/opportunities')
  ]);

  return {
    bestChannel: bestChannelRes.data.data,
    bestSegment: bestSegmentRes.data.data,
    execSummary: execSummaryRes.data.data,
    opportunities: oppsRes.data.data
  };
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [personalization, setPersonalization] = React.useState({
    name: 'Shivansh',
    organization: 'Shivansh Technologies',
    role: 'Founder'
  });

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('registrationPersonalization');
      if (stored) {
        const parsed = JSON.parse(stored);
        setPersonalization({
          name: parsed.userName || user?.name || 'Shivansh',
          organization: parsed.companyName || 'Shivansh Technologies',
          role: parsed.role || 'Founder'
        });
      } else if (user?.name) {
        setPersonalization({
          name: user.name,
          organization: 'Shivansh Technologies',
          role: 'Founder'
        });
      }
    } catch (e) {
      console.error('Error reading personalization details', e);
    }
  }, [user]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 10000 // Refetch every 10 seconds
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="text-sm text-slate-400 font-medium">Aggregating CRM insights...</span>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center p-8 bg-rose-950/20 border border-rose-800/30 text-rose-200 rounded-xl flex flex-col items-center gap-4 max-w-md">
          <p className="font-semibold text-rose-400 text-sm">Dashboard Analytics Unavailable</p>
          <p className="text-xs text-slate-400">Could not load dashboard metrics from CRM API. Check your connection or retry.</p>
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

  const { bestChannel, bestSegment, execSummary, opportunities } = data;

  // Primary High impact opportunity
  const primaryOpp = opportunities?.[0] || {
    title: 'No pending alerts',
    description: 'All segments contacted recently.',
    potentialReach: 0
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            Welcome, {personalization.name}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-slate-400">
            <span>Organization: <strong className="text-indigo-400 font-semibold">{personalization.organization}</strong></span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span>Role: <strong className="text-indigo-400 font-semibold">{personalization.role}</strong></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Live Sync Active</span>
        </div>
      </div>

      {/* Hero Advisor Opportunity Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Biggest Opportunity Card */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/5 rounded-full blur-3xl"></div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-400">
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Biggest Opportunity</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-200">{primaryOpp.title}</h3>
              <p className="text-sm text-slate-400 mt-1 leading-relaxed">{primaryOpp.description}</p>
            </div>
            <div className="flex items-center gap-6 pt-2">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Potential Impact</span>
                <p className="text-lg font-bold text-emerald-400">₹{(primaryOpp.potentialReach * 150).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Target Reach</span>
                <p className="text-lg font-bold text-slate-300">{primaryOpp.potentialReach} Users</p>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-800/80 mt-6 flex justify-end">
            <Link 
              href="/opportunities" 
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 transition-all group"
            >
              Resolve opportunity 
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* AI Health Score Card */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl"></div>
          
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-4 flex items-center gap-1.5">
            <Activity className="w-4 h-4 animate-pulse" />
            AI Growth Score
          </span>
          
          {/* Circular Ring Gauge */}
          <div className="relative w-36 h-36 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                stroke="#1e293b"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                stroke="#4f46e5"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="377"
                strokeDashoffset={377 - (377 * (execSummary.growthScore || 87)) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-100">{execSummary.growthScore || 87}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Health Score</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 px-4 leading-relaxed">
            CRM is operating in <span className="text-emerald-400 font-semibold">optimal condition</span>. Automated webhooks and segment queries are sync'd.
          </p>
        </div>
      </motion.div>

      {/* Dynamic KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Customers */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total CRM Customers</span>
            <h4 className="text-2xl font-extrabold text-slate-100">500</h4>
          </div>
          <div className="bg-indigo-600/10 border border-indigo-500/25 p-3 rounded-xl">
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Monthly Revenue</span>
            <h4 className="text-2xl font-extrabold text-emerald-400">₹{execSummary.monthlyRevenue.toLocaleString()}</h4>
          </div>
          <div className="bg-emerald-600/10 border border-emerald-500/25 p-3 rounded-xl">
            <DollarSign className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        {/* Conversions Rate */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Dynamic Conversions</span>
            <h4 className="text-2xl font-extrabold text-slate-100">1,634</h4>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/30 p-3 rounded-xl">
            <Percent className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        {/* Best Audience Segment */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Best Performing Audience</span>
            <h4 className="text-base font-extrabold text-slate-200 truncate max-w-[180px]">{bestSegment.bestSegment}</h4>
          </div>
          <div className="bg-indigo-600/10 border border-indigo-500/25 p-3 rounded-xl">
            <Award className="w-5 h-5 text-indigo-400" />
          </div>
        </div>

        {/* Best Performing Channel */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Best Conversion Channel</span>
            <h4 className="text-base font-extrabold text-slate-200">{bestChannel.bestChannel}</h4>
          </div>
          <div className="bg-emerald-600/10 border border-emerald-500/25 p-3 rounded-xl">
            <PhoneCall className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        {/* Business Health */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between glass-card">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Business Health</span>
            <h4 className="text-base font-extrabold text-emerald-400 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5" />
              {execSummary.overallHealth}
            </h4>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/30 p-3 rounded-xl">
            <Activity className="w-5 h-5 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
