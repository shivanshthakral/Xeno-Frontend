'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Megaphone, 
  Send, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Plus, 
  Zap, 
  Play,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import api from '../../services/api';

export default function CampaignsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [launchingId, setLaunchingId] = useState<string | null>(null);

  // Fetch campaigns list
  const { data: campaigns, isLoading, isError } = useQuery({
    queryKey: ['campaignsList'],
    queryFn: async () => {
      const response = await api.get('/campaigns');
      return response.data.data;
    }
  });

  // Launch campaign mutation
  const launchMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      setLaunchingId(campaignId);
      const response = await api.post(`/campaigns/${campaignId}/launch`);
      return response.data;
    },
    onSuccess: (data, campaignId) => {
      // Save for lifecycle page
      localStorage.setItem('lastCampaignId', campaignId);
      queryClient.invalidateQueries({ queryKey: ['campaignsList'] });
      // Redirect to lifecycle tracker
      router.push('/lifecycle');
    },
    onSettled: () => {
      setLaunchingId(null);
    }
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="text-sm text-slate-400">Loading campaign histories...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center p-6 bg-red-950/20 border border-red-800/30 text-red-400 rounded-xl">
          Error loading campaigns list. Check backend logs.
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Megaphone className="w-8 h-8 text-indigo-400" />
            Campaign Manager
          </h2>
          <p className="text-sm text-slate-400">Deploy, inspect, and track all manual and AI campaign dispatches.</p>
        </div>
        <button
          onClick={() => router.push('/ai-advisor')}
          className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-semibold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-sm shadow-md"
        >
          <Plus className="w-4 h-4" />
          Create AI Campaign
        </button>
      </div>

      {/* Campaigns Table Card */}
      <div className="glass-card rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4 px-6">Marketing Campaign Goal</th>
                <th className="p-4">Audience Segment</th>
                <th className="p-4">Channel</th>
                <th className="p-4">Predicted Reach</th>
                <th className="p-4">Expected Revenue</th>
                <th className="p-4">Status</th>
                <th className="p-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm text-slate-300">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-500 font-medium">
                    No campaigns created yet. Click "Create AI Campaign" above to build your first strategy.
                  </td>
                </tr>
              ) : (
                campaigns.map((campaign: any) => (
                  <tr key={campaign._id} className="hover:bg-slate-900/35 transition-colors">
                    <td className="p-4 px-6 font-semibold text-slate-200 truncate max-w-[280px]" title={campaign.goal}>
                      {campaign.goal}
                    </td>
                    <td className="p-4 font-medium">
                      {campaign.segmentId?.name || 'Manual Audience'}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${
                        campaign.channel === 'WhatsApp' ? 'bg-emerald-600/10 border border-emerald-500/25 text-emerald-400' :
                        campaign.channel === 'Email' ? 'bg-indigo-600/10 border border-indigo-500/25 text-indigo-400' :
                        'bg-slate-800/70 border border-slate-700/30 text-slate-300'
                      }`}>
                        {campaign.channel}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-slate-200">
                      {campaign.predictedReach?.toLocaleString() || 0}
                    </td>
                    <td className="p-4 font-bold text-emerald-400">
                      ₹{campaign.predictedRevenue?.toLocaleString() || 0}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        campaign.status === 'completed' ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/15' :
                        campaign.status === 'active' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/15' :
                        'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          campaign.status === 'completed' ? 'bg-emerald-400' :
                          campaign.status === 'active' ? 'bg-indigo-400' :
                          'bg-slate-500'
                        }`} />
                        {campaign.status}
                      </span>
                    </td>
                    <td className="p-4 px-6 text-right">
                      {campaign.status === 'draft' ? (
                        <button
                          onClick={() => launchMutation.mutate(campaign._id)}
                          disabled={launchingId === campaign._id}
                          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-slate-100 font-bold px-3.5 py-2 rounded-lg text-xs transition-all cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5 shadow-sm"
                        >
                          <Play className="w-3 h-3 fill-slate-100" />
                          {launchingId === campaign._id ? 'Launching...' : 'Launch'}
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            localStorage.setItem('lastCampaignId', campaign._id);
                            router.push('/lifecycle');
                          }}
                          className="bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-300 font-bold px-3.5 py-2 rounded-lg text-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                          Inspect Funnel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
