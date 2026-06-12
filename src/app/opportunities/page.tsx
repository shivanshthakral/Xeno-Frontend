'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, 
  Zap, 
  Users, 
  DollarSign, 
  ArrowRight, 
  Brain, 
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import api from '../../services/api';

interface Opportunity {
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  potentialReach: number;
  action: string;
}

interface Segment {
  _id: string;
  name: string;
}

export default function OpportunitiesPage() {
  const router = useRouter();
  const [resolvingIndex, setResolvingIndex] = useState<number | null>(null);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');

  // Fetch opportunities
  const { data: opportunities, isLoading: loadingOpps, isError: errorOpps } = useQuery<Opportunity[]>({
    queryKey: ['opportunitiesList'],
    queryFn: async () => {
      const response = await api.get('/analytics/opportunities');
      return response.data.data;
    }
  });

  // Fetch database segments to link Campaign creation
  const { data: segments } = useQuery<Segment[]>({
    queryKey: ['segmentsList'],
    queryFn: async () => {
      const response = await api.get('/segments');
      return response.data.data;
    }
  });

  const handleResolveOpportunity = async (opp: Opportunity, index: number) => {
    setResolvingIndex(index);
    setStatusText('Consulting AI Growth models...');
    setError('');

    try {
      // 1. Generate strategy messaging copywriting and predictions via AI
      const aiResponse = await api.post('/ai/generate-campaign', { goal: opp.action });
      if (!aiResponse.data.success) {
        throw new Error(aiResponse.data.message || 'AI strategy generation failed.');
      }
      
      const strategy = aiResponse.data.data;

      // 2. Map target segment ID
      setStatusText('Mapping audience segment ID...');
      let targetSegmentId = '';
      if (segments && segments.length > 0) {
        // Match by keywords in the opportunity title
        const titleLower = opp.title.toLowerCase();
        let match = segments.find(s => {
          const nameLower = s.name.toLowerCase();
          if (titleLower.includes('vip') && nameLower.includes('vip')) return true;
          if (titleLower.includes('dormant') && nameLower.includes('dormant')) return true;
          if ((titleLower.includes('clicker') || titleLower.includes('intent')) && 
              (nameLower.includes('churn') || nameLower.includes('frequent'))) return true;
          return false;
        });

        if (!match) {
          // Fallback to strict keyword matching
          if (titleLower.includes('vip')) {
            match = segments.find(s => s.name.includes('VIP'));
          } else if (titleLower.includes('dormant')) {
            match = segments.find(s => s.name.includes('Dormant'));
          } else if (titleLower.includes('churn') || titleLower.includes('intent')) {
            match = segments.find(s => s.name.includes('Churn'));
          }
        }

        if (match) targetSegmentId = match._id;
      }

      // If no match was resolved, fallback to first segment or default backup
      if (!targetSegmentId && segments && segments.length > 0) {
        targetSegmentId = segments[0]._id;
      }

      if (!targetSegmentId) {
        targetSegmentId = '6665c7beef00000000000001'; // Seeded database fallback
      }

      // 3. Create Campaign Draft
      setStatusText('Formulating CRM campaign...');
      const createResponse = await api.post('/campaigns', {
        goal: opp.title,
        segmentId: targetSegmentId,
        channel: strategy.channel,
        generatedMessage: strategy.generatedMessage,
        predictedReach: strategy.predictedReach,
        predictedRevenue: strategy.predictedRevenue,
        aiMetadata: {
          audienceReason: strategy.audienceReason,
          channelReason: strategy.channelReason,
          confidenceScore: strategy.confidenceScore
        }
      });

      if (!createResponse.data.success) {
        throw new Error('Failed to create campaign draft.');
      }

      const campaignId = createResponse.data.data._id;
      localStorage.setItem('lastCampaignId', campaignId);

      // 4. Launch Campaign!
      setStatusText('Initiating timed delivery simulator...');
      await api.post(`/campaigns/${campaignId}/launch`);

      setStatusText('Success! Redirecting...');
      setTimeout(() => {
        router.push('/lifecycle');
      }, 700);

    } catch (err: any) {
      console.warn('Opportunity dispatch failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Error occurred during campaign dispatch.');
      setResolvingIndex(null);
    }
  };

  if (loadingOpps) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="text-sm text-slate-400 font-medium">Scanning CRM database segments...</span>
        </div>
      </div>
    );
  }

  if (errorOpps || !opportunities) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center p-6 bg-red-950/20 border border-red-800/30 text-red-400 rounded-xl">
          Failed to scan marketing opportunities. Verify the backend and database are online.
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-8 max-w-5xl mx-auto w-full min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Lightbulb className="w-8 h-8 text-indigo-400" />
            Growth Opportunities
          </h2>
          <p className="text-sm text-slate-400">Prioritized marketing interventions identified by scanning client CLV and contact logs.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Live AI Engine Active</span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-800/30 text-red-400 rounded-xl text-xs text-center flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          {error}
        </div>
      )}

      {/* Opportunities List Container */}
      <div className="space-y-6">
        {opportunities.length === 0 ? (
          <div className="p-12 glass-card rounded-2xl border border-slate-800 text-center text-slate-500 font-medium">
            No pending opportunities detected. Your CRM is operating at full efficiency!
          </div>
        ) : (
          opportunities.map((opp, index) => {
            const isResolving = resolvingIndex === index;
            const impactColor = 
              opp.impact === 'High' ? 'text-rose-400 border-rose-500/20 bg-rose-500/10' :
              opp.impact === 'Medium' ? 'text-amber-400 border-amber-500/20 bg-amber-500/10' :
              'text-sky-400 border-sky-500/20 bg-sky-500/10';

            return (
              <motion.div
                key={opp.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass-card rounded-2xl border border-slate-800 p-6 relative overflow-hidden flex flex-col md:flex-row justify-between gap-6 shadow-xl hover:border-slate-700/80 transition-all duration-300"
              >
                {/* Backdrop glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none"></div>

                {/* Left Area - Metadata & Details */}
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${impactColor}`}>
                      {opp.impact} Impact
                    </span>
                    <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                      <Users className="w-3 h-3 text-indigo-400" />
                      Reach: {opp.potentialReach} customers
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-200">{opp.title}</h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{opp.description}</p>
                  </div>

                  {/* AI Recommendation panel */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex gap-3 items-start">
                    <div className="bg-indigo-600/10 p-1.5 rounded-lg border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Brain className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">AI Strategy Proposal</span>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">{opp.action}</p>
                    </div>
                  </div>
                </div>

                {/* Right Area - Deploy Action */}
                <div className="flex flex-col justify-between items-end shrink-0 md:border-l md:border-slate-850 md:pl-6 gap-4 min-w-[200px]">
                  {/* Est conversion metric */}
                  <div className="text-right w-full hidden md:block">
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Projected Revenue Lift</span>
                    <h4 className="text-2xl font-black text-emerald-400 flex items-center justify-end gap-1 mt-0.5">
                      <DollarSign className="w-5 h-5 shrink-0" />
                      ₹{(opp.potentialReach * 150).toLocaleString()}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block mt-1">Estim. Conversions</span>
                  </div>

                  {/* Deploy Button */}
                  <button
                    onClick={() => handleResolveOpportunity(opp, index)}
                    disabled={resolvingIndex !== null}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-900 disabled:text-slate-500 text-slate-100 font-semibold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm shadow-md"
                  >
                    <Zap className="w-4 h-4 fill-slate-100" />
                    Launch Instantly
                  </button>
                </div>

                {/* Overlay resolving loading container */}
                <AnimatePresence>
                  {isResolving && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10 p-6 text-center"
                    >
                      <div className="relative flex items-center justify-center mb-1">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                        <Brain className="w-5 h-5 text-indigo-400 absolute animate-pulse" />
                      </div>
                      <p className="text-sm font-bold text-slate-200 tracking-wide">{statusText}</p>
                      <p className="text-xs text-indigo-400 font-semibold tracking-widest uppercase">Executing marketing loop...</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
