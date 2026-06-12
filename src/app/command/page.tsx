'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  ArrowRight, 
  Users, 
  Send, 
  DollarSign, 
  Compass, 
  Brain, 
  Zap, 
  TrendingUp, 
  HelpCircle,
  Edit3,
  Save,
  X
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Typewriter from '../../components/Typewriter';
import CelebrationOverlay from '../../components/CelebrationOverlay';

const pills = [
  'Increase repeat purchases',
  'Promote new collections to VIPs',
  'Reactivate dormant accounts',
  'Reclaim churn risk users'
];

interface StrategyResult {
  segment: string;
  audienceReason: string;
  channel: string;
  channelReason: string;
  generatedMessage: string;
  predictedReach: number;
  predictedRevenue: number;
  confidenceScore: number;
}

export default function LandingCommandBox() {
  const router = useRouter();
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [strategy, setStrategy] = useState<StrategyResult | null>(null);
  const [editedMessage, setEditedMessage] = useState('');
  
  // Custom Visual Polish states
  const [isEditingCopy, setIsEditingCopy] = useState(false);
  const [tempMessage, setTempMessage] = useState('');
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [celebrationData, setCelebrationData] = useState({ name: '', reach: 0 });

  // Fetch active database segments
  const { data: segments } = useQuery({
    queryKey: ['dbSegments'],
    queryFn: async () => {
      const response = await api.get('/segments');
      return response.data.data;
    }
  });

  const handleGenerate = async (targetGoal: string) => {
    const activeGoal = targetGoal || goal;
    if (!activeGoal.trim()) return;

    setLoading(true);
    setError('');
    setStrategy(null);

    try {
      const response = await api.post('/ai/generate-campaign', { goal: activeGoal });
      if (response.data.success) {
        setStrategy(response.data.data);
        setEditedMessage(response.data.data.generatedMessage);
      } else {
        setError(response.data.message || 'Failed to generate strategy.');
      }
    } catch (err: any) {
      console.warn('API Strategy generation failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || err.response?.data?.message || 'Error communicating with AI services.');
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchCampaign = async () => {
    if (!strategy) return;
    setLoading(true);
    try {
      // Resolve target segment ID from database dynamically
      let targetSegmentId = '';
      if (segments && segments.length > 0) {
        const targetLower = strategy.segment.toLowerCase();
        let match = segments.find((s: any) => {
          const sNameLower = s.name.toLowerCase();
          if (targetLower.includes('vip') && sNameLower.includes('vip')) return true;
          if (targetLower.includes('dormant') && sNameLower.includes('dormant')) return true;
          if ((targetLower.includes('churn') || targetLower.includes('risk')) && sNameLower.includes('churn')) return true;
          if ((targetLower.includes('frequent') || targetLower.includes('buyer')) && sNameLower.includes('frequent')) return true;
          return false;
        });

        if (!match) {
          if (targetLower.includes('vip')) match = segments.find((s: any) => s.name.includes('VIP'));
          else if (targetLower.includes('dormant')) match = segments.find((s: any) => s.name.includes('Dormant'));
          else if (targetLower.includes('churn')) match = segments.find((s: any) => s.name.includes('Churn'));
        }

        if (match) targetSegmentId = match._id;
      }

      if (!targetSegmentId && segments && segments.length > 0) {
        targetSegmentId = segments[0]._id;
      }

      if (!targetSegmentId) {
        targetSegmentId = '6665c7beef00000000000001'; // Default seeded backup
      }

      // 1. Create campaign first
      const createResponse = await api.post('/campaigns', {
        goal: goal || 'AI Strategy Campaign',
        segmentId: targetSegmentId,
        channel: strategy.channel,
        generatedMessage: editedMessage,
        predictedReach: strategy.predictedReach,
        predictedRevenue: strategy.predictedRevenue,
        aiMetadata: {
          audienceReason: strategy.audienceReason,
          channelReason: strategy.channelReason,
          confidenceScore: strategy.confidenceScore
        }
      });

      if (createResponse.data.success) {
        const campaignId = createResponse.data.data._id;
        // Save in localStorage for the lifecycle page to read
        localStorage.setItem('lastCampaignId', campaignId);
        
        // 2. Launch the campaign!
        await api.post(`/campaigns/${campaignId}/launch`);
        
        // Trigger visual launch celebration
        setCelebrationData({
          name: goal || 'AI Strategy Campaign',
          reach: strategy.predictedReach
        });
        setIsCelebrating(true);
        setTimeout(() => {
          router.push('/lifecycle');
        }, 1800);
      }
    } catch (err: any) {
      console.warn('Campaign launch failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || 'Failed to launch campaign strategy.');
    } finally {
      if (!isCelebrating) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full min-h-screen">
      {/* Brain Icon and Branding */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8"
      >
        <div className="inline-flex bg-indigo-600/10 p-3 rounded-full border border-indigo-500/25 mb-4 shadow-inner">
          <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
        </div>
        <h2 className="text-4xl font-extrabold text-slate-100 tracking-tight mb-2">
          AI Growth Command Center
        </h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
          Describe your business goal in plain language. Our AI engine will analyze CRM patterns and formulate a campaign strategy.
        </p>
      </motion.div>

      {/* Main Command Input Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="w-full glass-card p-6 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-600/5 rounded-full blur-2xl"></div>

        <div className="relative space-y-4">
          <div>
            <label className="block text-xs font-bold text-indigo-400 tracking-wider uppercase mb-2">
              What would you like to achieve today?
            </label>
            <div className="relative">
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Reactivate dormant high value customers"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-4 pr-12 text-sm text-slate-200 placeholder-slate-500 focus:outline-none transition-all duration-300 shadow-inner"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate('')}
              />
              <button
                onClick={() => handleGenerate('')}
                disabled={loading || !goal.trim()}
                className="absolute right-2.5 top-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-slate-100 p-2 rounded-lg transition-colors flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Pill Actions */}
          <div className="flex flex-wrap gap-2 pt-2">
            {pills.map((pill) => (
              <button
                key={pill}
                onClick={() => {
                  setGoal(pill);
                  handleGenerate(pill);
                }}
                className="bg-slate-900 border border-slate-800 hover:border-indigo-500/55 hover:bg-indigo-600/5 text-xs text-slate-400 hover:text-indigo-300 px-3.5 py-2 rounded-lg transition-all duration-200 cursor-pointer"
              >
                {pill}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Dynamic Results Display */}
      <div className="w-full mt-8">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3"
            >
              <div className="relative flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                <Brain className="w-5 h-5 text-indigo-400 absolute animate-pulse" />
              </div>
              <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase">Consulting AI models...</p>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 bg-rose-950/20 border border-rose-800/30 text-rose-200 rounded-xl text-xs flex flex-col items-center gap-3 w-full"
            >
              <div className="text-center">
                <p className="font-semibold text-rose-400">
                  {strategy ? 'Campaign Launch Failed' : 'AI Strategy Generation Failed'}
                </p>
                <p className="text-slate-400 mt-1 text-[11px]">{error}</p>
              </div>
              <button
                onClick={strategy ? handleLaunchCampaign : () => handleGenerate(goal)}
                className="px-4 py-2 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-100 rounded-lg font-bold transition-all duration-200 cursor-pointer"
              >
                Retry Action
              </button>
            </motion.div>
          )}

          {strategy && (
            <motion.div
              key="strategy"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-slate-200 text-base">Generated AI Strategy</h3>
                </div>
                <div className="bg-indigo-600/10 border border-indigo-500/20 px-3 py-1 rounded-full text-[10px] text-indigo-300 font-bold uppercase tracking-wider">
                  Ready to deploy
                </div>
              </div>

              {/* Prediction Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/85">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Users className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-semibold tracking-wider">Target Segment</span>
                  </div>
                  <p className="font-bold text-slate-200 text-sm truncate">{strategy.segment}</p>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/85">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Send className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-semibold tracking-wider">Channel</span>
                  </div>
                  <p className="font-bold text-slate-200 text-sm truncate">{strategy.channel}</p>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/85">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[10px] uppercase font-semibold tracking-wider">Expected Revenue</span>
                  </div>
                  <p className="font-bold text-emerald-400 text-sm truncate">₹{strategy.predictedRevenue.toLocaleString()}</p>
                </div>

                {/* AI Confidence Progress Ring (Priority 4) */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/85 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[10px] uppercase font-semibold tracking-wider">AI Confidence</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="16" cy="16" r="13" stroke="#1e293b" strokeWidth="2.5" fill="transparent" />
                        <circle
                          cx="16"
                          cy="16"
                          r="13"
                          stroke="#6366f1"
                          strokeWidth="2.5"
                          fill="transparent"
                          strokeDasharray="81.68"
                          strokeDashoffset={81.68 - (81.68 * (strategy.confidenceScore || 90)) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-[8px] font-black text-indigo-455">{strategy.confidenceScore}%</span>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-300">Confidence Match</span>
                  </div>
                </div>
              </div>

              {/* Explanation / Message section (Priority 2 & 1) */}
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Audience Targeting Logic</h4>
                  <p className="text-sm text-slate-300 leading-relaxed min-h-[1.5rem]">
                    <Typewriter text={strategy.audienceReason} />
                  </p>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Channel Optimization Reason</h4>
                  <p className="text-sm text-slate-300 leading-relaxed min-h-[1.5rem]">
                    <Typewriter text={strategy.channelReason} />
                  </p>
                </div>

                {/* Priority 1 - Copy Editor Preview */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <span>Generated Copywriting Message</span>
                    </h4>
                    {!isEditingCopy ? (
                      <button
                        onClick={() => {
                          setTempMessage(editedMessage);
                          setIsEditingCopy(true);
                        }}
                        className="text-xs text-slate-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit Copy
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditedMessage(tempMessage);
                            setIsEditingCopy(false);
                          }}
                          className="text-xs text-emerald-450 hover:text-emerald-350 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save Changes
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingCopy(false);
                          }}
                          className="text-xs text-rose-450 hover:text-rose-350 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {!isEditingCopy ? (
                    <div className="w-full bg-slate-900 border border-transparent rounded-xl px-3 py-2 text-sm text-slate-200 min-h-[4rem] whitespace-pre-wrap leading-relaxed">
                      <Typewriter text={editedMessage} />
                    </div>
                  ) : (
                    <textarea
                      value={tempMessage}
                      onChange={(e) => setTempMessage(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-indigo-500/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none transition-all resize-none shadow-[0_0_10px_rgba(99,102,241,0.2)]"
                    />
                  )}
                </div>
              </div>

              {/* Deploy Campaign CTA */}
              <div className="pt-2 border-t border-slate-800 flex justify-end">
                <button
                  onClick={handleLaunchCampaign}
                  disabled={isEditingCopy}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-100 font-semibold px-6 py-3 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 text-sm shadow-md"
                >
                  <Zap className="w-4 h-4 fill-slate-100" />
                  Launch Campaign Instantly
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Priority 5 - Campaign Launch Celebration */}
        {isCelebrating && (
          <CelebrationOverlay campaignName={celebrationData.name} reach={celebrationData.reach} />
        )}
      </div>
    </div>
  );
}
