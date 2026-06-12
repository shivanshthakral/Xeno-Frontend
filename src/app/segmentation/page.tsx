'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Search, 
  Terminal, 
  Users, 
  HelpCircle, 
  CheckCircle2, 
  Sparkles,
  Info
} from 'lucide-react';
import api from '../../services/api';

interface CustomerPreview {
  _id: string;
  name: string;
  email: string;
  customerLifetimeValue: number;
  engagementScore: number;
}

interface Segment {
  _id: string;
  name: string;
  description: string;
  customerCount: number;
  generatedByAI: boolean;
  query: any;
}

export default function SegmentationPage() {
  const [nlPrompt, setNlPrompt] = useState('Customers who spent more than 500');
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState<{
    query: any;
    customerCount: number;
    sampleCustomers: CustomerPreview[];
  } | null>(null);
  const [parseError, setParseError] = useState('');

  // Segment Explainer States
  const [selectedSegmentId, setSelectedSegmentId] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [explainError, setExplainError] = useState('');

  // Fetch db segments
  const { data: segments, isLoading: loadingSegments } = useQuery<Segment[]>({
    queryKey: ['dbSegmentsList'],
    queryFn: async () => {
      const response = await api.get('/segments');
      return response.data.data;
    }
  });

  const handleParseSegment = async () => {
    if (!nlPrompt.trim()) return;
    setParsing(true);
    setParseError('');
    setParsedData(null);

    try {
      const response = await api.post('/segments/generate', { prompt: nlPrompt });
      if (response.data.success) {
        setParsedData(response.data.data);
      } else {
        setParseError(response.data.message || 'Failed to parse segment query.');
      }
    } catch (err: any) {
      console.warn('AI Parsing failed:', err.response?.data?.error || err.message);
      setParseError(err.response?.data?.error || err.response?.data?.message || 'Error parsing natural language segment.');
    } finally {
      setParsing(false);
    }
  };

  const handleExplainSegment = async () => {
    if (!selectedSegmentId) return;
    setExplaining(true);
    setExplainError('');
    setExplanation('');

    try {
      const response = await api.post('/ai/explain-segment', { segmentId: selectedSegmentId });
      if (response.data.success) {
        setExplanation(response.data.data.explanation);
      } else {
        setExplainError(response.data.message || 'Failed to generate segment explanation.');
      }
    } catch (err: any) {
      console.warn('AI Explanation failed:', err.response?.data?.error || err.message);
      setExplainError(err.response?.data?.error || err.response?.data?.message || 'Error generating AI segment explanation.');
    } finally {
      setExplaining(false);
    }
  };

  const selectedSegment = segments?.find(s => s._id === selectedSegmentId);

  return (
    <div className="flex-1 p-8 space-y-8 max-w-6xl mx-auto w-full min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Brain className="w-8 h-8 text-indigo-400" />
            AI Segmentation Lab
          </h2>
          <p className="text-sm text-slate-400">Decipher customer cohorts using natural language query builders and rule explanations.</p>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Pane - NL Segmentation Query Builder */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 flex flex-col space-y-6">
          <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-xs">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Natural Language Segment Builder
          </div>

          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-medium">Cohort Rule Prompt</label>
            <div className="relative">
              <textarea
                value={nlPrompt}
                onChange={(e) => setNlPrompt(e.target.value)}
                placeholder="e.g. Customers who purchased more than 3 times and have not ordered in 60 days"
                rows={3}
                className="w-full bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-xl px-4 py-3 pr-10 text-sm text-slate-200 focus:outline-none transition-all placeholder-slate-600"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Customers with CLV over 1000',
                'Customers tagged as Dormant',
                'Customers with engagement score under 30'
              ].map(p => (
                <button
                  key={p}
                  onClick={() => setNlPrompt(p)}
                  className="bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[10px] text-slate-400 hover:text-indigo-300 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleParseSegment}
            disabled={parsing || !nlPrompt.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 flex items-center justify-center gap-2 text-sm shadow-md"
          >
            <Search className="w-4 h-4" />
            {parsing ? 'Parsing query rules...' : 'Parse & Generate Segment'}
          </button>

          {/* Results display */}
          <AnimatePresence mode="wait">
            {parseError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3.5 bg-red-950/20 border border-red-800/30 text-red-400 rounded-xl text-xs text-center"
              >
                {parseError}
              </motion.div>
            )}

            {parsedData && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4 pt-2 border-t border-slate-800/80"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block mb-1">Matched Count</span>
                    <span className="text-xl font-bold text-slate-200 flex items-center gap-1.5">
                      <Users className="w-5 h-5 text-indigo-400" />
                      {parsedData.customerCount} Users
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block mb-1">Target Model</span>
                    <span className="text-sm font-bold text-slate-200 flex items-center gap-1.5 mt-1">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      Customer Schema
                    </span>
                  </div>
                </div>

                {/* MongoDB Query JSON */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Generated MongoDB Query Filter</label>
                  <pre className="bg-slate-950 border border-slate-900 rounded-xl p-3.5 text-xs text-emerald-400 overflow-x-auto font-mono max-h-40">
                    {JSON.stringify(parsedData.query, null, 2)}
                  </pre>
                </div>

                {/* Customers Preview */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Customer Previews</label>
                  <div className="bg-slate-950 border border-slate-900 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-900 bg-slate-900/40 text-slate-400 font-semibold">
                          <th className="p-2 px-3">Name</th>
                          <th className="p-2">LTV</th>
                          <th className="p-2 px-3 text-right">Engagement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {parsedData.sampleCustomers.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="p-4 text-center text-slate-600 font-medium">
                              No customer previews matched.
                            </td>
                          </tr>
                        ) : (
                          parsedData.sampleCustomers.map((cust) => (
                            <tr key={cust._id}>
                              <td className="p-2 px-3 font-medium truncate max-w-[120px]">{cust.name}</td>
                              <td className="p-2 font-bold text-emerald-400">₹{cust.customerLifetimeValue.toLocaleString()}</td>
                              <td className="p-2 px-3 text-right font-bold text-indigo-400">{cust.engagementScore}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Pane - AI Segment Explainer */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 flex flex-col space-y-6">
          <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-xs">
            <HelpCircle className="w-4 h-4 text-indigo-400" />
            AI Segment Rules Explainer
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-slate-400 font-medium">Select Cohort Segment</label>
              <select
                value={selectedSegmentId}
                onChange={(e) => {
                  setSelectedSegmentId(e.target.value);
                  setExplanation('');
                }}
                className="w-full bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none transition-all cursor-pointer"
              >
                <option value="">-- Choose Segment --</option>
                {loadingSegments ? (
                  <option disabled>Loading segments...</option>
                ) : (
                  segments?.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            {selectedSegment && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-2.5 text-xs text-slate-400"
              >
                <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                  <span className="font-semibold text-slate-200">Segment Metadata</span>
                  <span className="bg-slate-900 border border-slate-800 text-[9px] uppercase tracking-wider font-bold text-indigo-400 px-2 py-0.5 rounded">
                    {selectedSegment.generatedByAI ? 'AI Generated' : 'Manual'}
                  </span>
                </div>
                <p>• <span className="font-medium text-slate-300">Description:</span> {selectedSegment.description}</p>
                <p>• <span className="font-medium text-slate-300">Database Size:</span> {selectedSegment.customerCount} customers</p>
              </motion.div>
            )}

            <button
              onClick={handleExplainSegment}
              disabled={explaining || !selectedSegmentId}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 flex items-center justify-center gap-2 text-sm shadow-md"
            >
              <Brain className="w-4 h-4" />
              {explaining ? 'Decoding rules...' : 'Explain Segment rules'}
            </button>
          </div>

          {/* Explanation Output */}
          <AnimatePresence mode="wait">
            {explainError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3.5 bg-red-950/20 border border-red-800/30 text-red-400 rounded-xl text-xs text-center"
              >
                {explainError}
              </motion.div>
            )}

            {explanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-indigo-600/5 border border-indigo-500/20 rounded-xl p-4.5 space-y-2"
              >
                <div className="flex items-center gap-1.5 text-indigo-400 font-bold uppercase text-[10px] tracking-wider mb-1">
                  <Brain className="w-4 h-4 text-indigo-400" />
                  Plain English AI Explanation
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  "{explanation}"
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
