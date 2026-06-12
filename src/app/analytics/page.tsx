'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  CheckCircle, 
  AlertOctagon, 
  Lightbulb, 
  TrendingUp, 
  Brain,
  Zap,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';

const CustomTooltip = ({ active, payload, label, formatter, dotColor = 'bg-indigo-500' }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].value;
    const formattedValue = formatter ? formatter(data) : data;
    return (
      <div className="bg-slate-900/95 border border-indigo-500/20 backdrop-blur-md px-4 py-3 rounded-xl shadow-[0_10px_25px_rgba(99,102,241,0.2)] text-left space-y-1">
        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{label}</p>
        <p className="text-sm font-black text-slate-100 flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
          {formattedValue}
        </p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');

  // 1. Fetch campaigns for dropdown selection
  const { data: campaigns, isError: errorCampaigns, refetch: refetchCampaigns } = useQuery({
    queryKey: ['campaignsDropdownAnalytics'],
    queryFn: async () => {
      const response = await api.get('/campaigns');
      return response.data.data;
    }
  });

  useEffect(() => {
    if (campaigns && campaigns.length > 0) {
      const cachedId = localStorage.getItem('lastCampaignId');
      if (cachedId && campaigns.some((c: any) => c._id === cachedId)) {
        setSelectedCampaignId(cachedId);
      } else {
        const completedCampaign = campaigns.find((c: any) => c.status === 'completed');
        if (completedCampaign) setSelectedCampaignId(completedCampaign._id);
        else setSelectedCampaignId(campaigns[0]._id);
      }
    }
  }, [campaigns]);

  // 2. Fetch AI Insights for selected campaign
  const { data: insights, isLoading: loadingInsights, isError: errorInsights, refetch: refetchInsights } = useQuery({
    queryKey: ['campaignInsights', selectedCampaignId],
    queryFn: async () => {
      if (!selectedCampaignId) return null;
      const response = await api.get(`/analytics/campaign/${selectedCampaignId}/insights`);
      return response.data.data;
    },
    enabled: !!selectedCampaignId
  });

  // 3. Fetch monthly trends data
  const { data: trends, isLoading: loadingTrends, isError: errorTrends, refetch: refetchTrends } = useQuery({
    queryKey: ['trendsAnalytics'],
    queryFn: async () => {
      const response = await api.get('/analytics/trends');
      return response.data.data;
    }
  });

  const loading = loadingInsights || loadingTrends;
  const isError = errorCampaigns || errorInsights || errorTrends;

  const handleRetryAll = () => {
    refetchCampaigns();
    refetchInsights();
    refetchTrends();
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="text-sm text-slate-400">Compiling analytical aggregates...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center p-8 bg-rose-950/20 border border-rose-800/30 text-rose-200 rounded-xl flex flex-col items-center gap-4 max-w-md">
          <p className="font-semibold text-rose-400 text-sm">Analytics Workspace Unavailable</p>
          <p className="text-xs text-slate-400">Could not compile analytics metrics from API. Check your connection or retry.</p>
          <button
            onClick={handleRetryAll}
            className="px-4 py-2 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-100 rounded-lg font-bold transition-all duration-200 cursor-pointer"
          >
            Retry Analytics Loading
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
            <BarChart3 className="w-8 h-8 text-indigo-400" />
            AI Analytics & Trends
          </h2>
          <p className="text-sm text-slate-400">Qualitative performance explanations and historical database tracking.</p>
        </div>

        <select
          value={selectedCampaignId}
          onChange={(e) => {
            setSelectedCampaignId(e.target.value);
            localStorage.setItem('lastCampaignId', e.target.value);
          }}
          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          {campaigns?.map((c: any) => (
            <option key={c._id} value={c._id}>{c.goal}</option>
          ))}
        </select>
      </div>

      {/* AI Insights Split section */}
      {insights && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Executive Insights Panel */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl"></div>
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider flex items-center gap-1">
                <Brain className="w-4 h-4" />
                AI Campaign Evaluation Summary
              </span>
              <p className="text-sm text-slate-300 leading-relaxed font-medium italic">
                "{insights.summary}"
              </p>

              {/* Strengths & Weaknesses row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">Strengths</span>
                  {insights.strengths.map((str: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-350">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block mb-1">Weaknesses</span>
                  {insights.weaknesses.map((weak: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-350">
                      <AlertOctagon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{weak}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Recommendations Card */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-600/5 rounded-full blur-xl"></div>
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider flex items-center gap-1">
                <Lightbulb className="w-4 h-4 animate-pulse" />
                Next Best Recommendations
              </span>
              <div className="space-y-3 pt-2">
                {insights.recommendations.map((rec: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5 fill-indigo-400/20" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Historical charts curves */}
      {trends && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Revenue Trend */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              Monthly Revenue Aggregates
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends.monthlyRevenue}>
                  <defs>
                    <filter id="chart-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.35} />
                  <XAxis dataKey="label" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                  <Tooltip 
                    content={<CustomTooltip formatter={(v: any) => `₹${v.toLocaleString()}`} dotColor="bg-indigo-500" />}
                    cursor={{ stroke: '#334155', strokeWidth: 1 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#6366f1" 
                    strokeWidth={3} 
                    filter="url(#chart-glow)"
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    isAnimationActive={true}
                    animationDuration={1000}
                    animationEasing="ease-out"
                    activeDot={{ r: 6, fill: '#6366f1', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Customer Engagement Trend */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              CRM Average Engagement Score
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends.engagementTrend}>
                  <defs>
                    <filter id="line-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.35} />
                  <XAxis dataKey="label" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    content={<CustomTooltip formatter={(v: any) => `${v}/100`} dotColor="bg-blue-500" />}
                    cursor={{ stroke: '#334155', strokeWidth: 1 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    filter="url(#line-glow)"
                    dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }} 
                    activeDot={{ r: 6, fill: '#3b82f6', strokeWidth: 0 }}
                    isAnimationActive={true}
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
