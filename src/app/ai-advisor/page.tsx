'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Compass, 
  Brain, 
  Send, 
  Users, 
  Zap, 
  AlertTriangle,
  Info,
  Sliders,
  DollarSign,
  Edit3,
  Save,
  X
} from 'lucide-react';
import api from '../../services/api';
import Typewriter from '../../components/Typewriter';
import CelebrationOverlay from '../../components/CelebrationOverlay';

// Interface for strategy responses
interface Strategy {
  segment: string;
  audienceReason: string;
  channel: string;
  channelReason: string;
  generatedMessage: string;
  predictedReach: number;
  predictedRevenue: number;
  confidenceScore: number;
}

export default function AIAdvisorPage() {
  const router = useRouter();
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Custom tweaks options
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [customMsg, setCustomMsg] = useState('');
  const [customChannel, setCustomChannel] = useState('');
  const [useHyperPersonalization, setUseHyperPersonalization] = useState(false);

  // Custom visual polish states
  const [isEditingCopy, setIsEditingCopy] = useState(false);
  const [tempMessage, setTempMessage] = useState('');
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [celebrationData, setCelebrationData] = useState({ name: '', reach: 0 });

  // Fetch pre-defined segments to link campaign creation
  const { data: segments } = useQuery({
    queryKey: ['dbSegments'],
    queryFn: async () => {
      const response = await api.get('/segments');
      return response.data.data;
    }
  });

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setError('');
    setStrategy(null);
    setIsEditingCopy(false);

    try {
      const response = await api.post('/ai/generate-campaign', { goal });
      if (response.data.success) {
        const data = response.data.data;
        setStrategy(data);
        setCustomMsg(data.generatedMessage);
        setTempMessage(data.generatedMessage);
        setCustomChannel(data.channel);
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

  const handleLaunch = async () => {
    if (!strategy) return;
    setLoading(true);
    setError('');

    try {
      // Resolve target segment ID from database dynamically using robust keyword matching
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
        targetSegmentId = '6665c7beef00000000000001'; // Default backup
      }

      // Create Campaign
      const createResponse = await api.post('/campaigns', {
        goal: goal,
        segmentId: targetSegmentId,
        channel: customChannel || strategy.channel,
        generatedMessage: customMsg || strategy.generatedMessage,
        predictedReach: strategy.predictedReach,
        predictedRevenue: strategy.predictedRevenue,
        useHyperPersonalization: useHyperPersonalization,
        aiMetadata: {
          audienceReason: strategy.audienceReason,
          channelReason: strategy.channelReason,
          confidenceScore: strategy.confidenceScore
        }
      });

      if (createResponse.data.success) {
        const campaignId = createResponse.data.data._id;
        // Save ID for Visualizer
        localStorage.setItem('lastCampaignId', campaignId);
        
        // Launch Campaign!
        await api.post(`/campaigns/${campaignId}/launch`);
        
        // Trigger celebratory overlay
        setCelebrationData({
          name: goal,
          reach: strategy.predictedReach
        });
        setIsCelebrating(true);
        setTimeout(() => {
          router.push('/lifecycle');
        }, 1800);
      } else {
        setError('Campaign creation failed.');
      }
    } catch (err: any) {
      console.warn('Campaign launch failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to deploy campaign strategy.');
    } finally {
      if (!isCelebrating) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full flex flex-col h-screen overflow-hidden">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          <Compass className="w-8 h-8 text-indigo-400" />
          AI Campaign Advisor Studio
        </h2>
        <p className="text-sm text-slate-400">Co-pilot panel to formulate, edit, and launch target campaigns.</p>
      </div>

      {/* Split Pane Interface */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0 overflow-hidden">
        
        {/* Left Pane - Command Input */}
        <div className="flex flex-col bg-slate-900/30 border border-slate-800 rounded-2xl p-6 overflow-y-auto space-y-6">
          <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-xs">
            <Sliders className="w-4 h-4" />
            Strategy Architect Inputs
          </div>

          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-medium">Business Marketing Goal</label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Increase conversion rate among high-CLV customers who clicked on previous campaign links but did not purchase."
              rows={4}
              className="w-full bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none transition-all placeholder-slate-600"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !goal.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold py-4 rounded-xl transition-all cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 flex items-center justify-center gap-2 text-sm shadow-md"
          >
            <Brain className="w-4 h-4" />
            Formulate Growth Strategy
          </button>

          {/* Quick tips list */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-400 space-y-2.5">
            <div className="flex items-center gap-1.5 text-indigo-400 font-semibold uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              Pro Tips
            </div>
            <p>• Include targeting indicators (CLV, VIP, dormant) in your text to guide audience recommendation algorithms.</p>
            <p>• The strategy predictions are computed dynamically based on the current sizes and score metrics of matching segments in the DB.</p>
          </div>
        </div>

        {/* Right Pane - Prediction / Strategy output */}
        <div className="flex flex-col bg-slate-900/30 border border-slate-800 rounded-2xl p-6 overflow-y-auto relative">
          
          {loading && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-3 z-10">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
              <span className="text-xs text-slate-400">AI compilation active...</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-950/20 border border-rose-800/30 text-rose-200 rounded-xl text-xs flex flex-col items-center gap-2 mb-4 z-10">
              <div className="text-center">
                <p className="font-semibold text-rose-400">
                  {strategy ? 'Campaign Launch Failed' : 'AI Formulation Failed'}
                </p>
                <p className="text-slate-400 mt-1 text-[11px]">{error}</p>
              </div>
              <button
                onClick={strategy ? handleLaunch : handleGenerate}
                className="mt-1 px-3 py-1.5 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-100 rounded-lg font-bold transition-all duration-200 cursor-pointer"
              >
                Retry Request
              </button>
            </div>
          )}

          {!strategy && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center p-8 space-y-2">
              <Compass className="w-10 h-10 text-slate-700 animate-pulse" />
              <p className="text-sm font-semibold">Strategy Workspace Empty</p>
              <p className="text-xs max-w-xs text-slate-600">Formulate a goal in the left architect panel to view predictions and copy generation here.</p>
            </div>
          )}

          {strategy && !loading && (
            <div className="flex flex-col h-full justify-between space-y-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 fill-indigo-400" />
                    AI Advisory Recommendations
                  </span>
                  
                  {/* AI Confidence Visual Circle (Priority 4) */}
                  <div className="flex items-center gap-2">
                    <div className="relative w-6 h-6 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="12" cy="12" r="10" stroke="#1e293b" strokeWidth="2" fill="transparent" />
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="#6366f1"
                          strokeWidth="2"
                          fill="transparent"
                          strokeDasharray="62.83"
                          strokeDashoffset={62.83 - (62.83 * (strategy.confidenceScore || 90)) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-[7px] font-black text-indigo-405">{strategy.confidenceScore}%</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Confidence</span>
                  </div>
                </div>

                {/* Predict outcomes row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block mb-1">Recommended Audience</span>
                    <span className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-indigo-400" />
                      {strategy.segment}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-1.5 leading-relaxed min-h-[1rem]">
                      <Typewriter text={strategy.audienceReason} />
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block mb-1">Forecast Revenue Yield</span>
                    <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4" />
                      ₹{strategy.predictedRevenue.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-1.5 leading-relaxed">Based on estimated reach count of {strategy.predictedReach} matched customers.</span>
                  </div>
                </div>

                {/* Customizations options */}
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <span>Messaging Channel</span>
                    </label>
                    <div className="flex gap-2">
                      {['WhatsApp', 'Email', 'SMS', 'RCS'].map(c => (
                        <button
                          key={c}
                          disabled={isEditingCopy}
                          onClick={() => setCustomChannel(c)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            customChannel === c 
                              ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                          } disabled:opacity-50`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Priority 1 Copy Editor panel */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-400 font-medium">Customize copywriting copy</label>
                      {!isEditingCopy ? (
                        <button
                          onClick={() => {
                            setTempMessage(customMsg);
                            setIsEditingCopy(true);
                          }}
                          className="text-xs text-slate-450 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit Copy
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setCustomMsg(tempMessage);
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
                      <div className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-350 min-h-[4.5rem] whitespace-pre-wrap leading-relaxed">
                        <Typewriter text={customMsg} />
                      </div>
                    ) : (
                      <textarea
                        value={tempMessage}
                        onChange={(e) => setTempMessage(e.target.value)}
                        rows={3}
                        className="w-full bg-slate-950 border border-indigo-500/80 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none transition-all resize-none shadow-[0_0_10px_rgba(99,102,241,0.2)]"
                      />
                    )}
                  </div>

                  {/* AI Hyper-Personalization Toggle */}
                  <div className="flex items-center gap-3 p-4 bg-indigo-950/20 border border-indigo-500/30 rounded-xl mt-3">
                    <input
                      type="checkbox"
                      id="hyperPersonalization"
                      checked={useHyperPersonalization}
                      disabled={isEditingCopy}
                      onChange={(e) => setUseHyperPersonalization(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 bg-slate-950 border-slate-800 rounded focus:ring-indigo-500 focus:ring-offset-slate-950 focus:ring-2 cursor-pointer disabled:opacity-50"
                    />
                    <div className="flex-1">
                      <label htmlFor="hyperPersonalization" className="text-xs font-bold text-slate-200 cursor-pointer flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-indigo-400" />
                        AI Hyper-Personalization (Generative Individual Copy)
                      </label>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Write a completely unique message for every customer based on their past orders and items (default fallback: exciting restock notices like "the wait is over!").
                      </p>
                    </div>
                  </div>
                </div>
              </div>


              {/* Action deploy strategy */}
              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  onClick={handleLaunch}
                  disabled={isEditingCopy}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-100 font-bold px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-sm shadow-md"
                >
                  <Send className="w-4 h-4" />
                  Launch Campaign
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Campaign launch celebration overlays */}
      {isCelebrating && (
        <CelebrationOverlay campaignName={celebrationData.name} reach={celebrationData.reach} />
      )}
    </div>
  );
}
