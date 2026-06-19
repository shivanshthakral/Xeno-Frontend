'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Send, 
  CheckCircle, 
  MailOpen, 
  MousePointerClick, 
  BadgeDollarSign,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';
import { socket } from '../../services/socket';

interface CommLog {
  _id: string;
  customerId: {
    name: string;
    email: string;
    phone: string;
  };
  channel: string;
  message?: string;
  status: string;
  events: Array<{ status: string; timestamp: string }>;
  createdAt: string;
}

export default function LifecyclePage() {
  const queryClient = useQueryClient();
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');

  // Establish Socket.io connection and real-time updates subscription
  useEffect(() => {
    // Attempt socket connection
    socket.connect();

    const handleCommunicationUpdate = (updatedComm: any) => {
      console.log('[SOCKET] Received communication_update for campaign:', updatedComm.campaignId);
      // Invalidate queries to refresh visually immediately
      queryClient.invalidateQueries({ queryKey: ['campaignComms'] });
    };

    socket.on('communication_update', handleCommunicationUpdate);

    return () => {
      socket.off('communication_update', handleCommunicationUpdate);
      socket.disconnect();
    };
  }, [queryClient]);

  // 1. Fetch campaigns list for dropdown selection
  const { data: campaigns } = useQuery({
    queryKey: ['campaignsDropdown'],
    queryFn: async () => {
      const response = await api.get('/campaigns');
      return response.data.data;
    }
  });

  // Pre-select last launched campaign from localStorage if exists
  useEffect(() => {
    if (campaigns && campaigns.length > 0) {
      const cachedId = localStorage.getItem('lastCampaignId');
      if (cachedId && campaigns.some((c: any) => c._id === cachedId)) {
        setSelectedCampaignId(cachedId);
      } else {
        // Find first active/completed or fallback to first
        const activeCampaign = campaigns.find((c: any) => c.status === 'completed' || c.status === 'active');
        if (activeCampaign) setSelectedCampaignId(activeCampaign._id);
        else setSelectedCampaignId(campaigns[0]._id);
      }
    }
  }, [campaigns]);

  // 2. Poll communication logs for selected campaign every 1.5s
  const { data: logs, isFetching } = useQuery({
    queryKey: ['campaignComms', selectedCampaignId],
    queryFn: async () => {
      if (!selectedCampaignId) return [];
      const response = await api.get(`/campaigns/${selectedCampaignId}/communications`);
      return response.data.data;
    },
    enabled: !!selectedCampaignId,
    refetchInterval: 1500 // Poll every 1.5 seconds for live webhook callback updates
  });

  // 3. Compute dynamic funnel counts
  const sentCount = logs ? logs.length : 0;
  
  const getCountByStatuses = (statuses: string[]) => {
    if (!logs) return 0;
    return logs.filter((log: CommLog) => statuses.includes(log.status)).length;
  };

  const deliveredCount = getCountByStatuses(['delivered', 'opened', 'clicked', 'converted']);
  const openedCount = getCountByStatuses(['opened', 'clicked', 'converted']);
  const clickedCount = getCountByStatuses(['clicked', 'converted']);
  const convertedCount = getCountByStatuses(['converted']);
  const failedCount = getCountByStatuses(['failed']);

  // Track previous counts to trigger animations on update (Priority 3)
  const [animatingNodes, setAnimatingNodes] = useState<Record<string, boolean>>({});
  const prevCountsRef = useRef<Record<string, number>>({ Sent: 0, Delivered: 0, Opened: 0, Clicked: 0, Converted: 0 });

  useEffect(() => {
    const currentCounts = {
      Sent: sentCount,
      Delivered: deliveredCount,
      Opened: openedCount,
      Clicked: clickedCount,
      Converted: convertedCount
    };

    const triggers: Record<string, boolean> = {};
    let hasChanges = false;

    Object.entries(currentCounts).forEach(([node, val]) => {
      const prevVal = prevCountsRef.current[node] || 0;
      if (val > prevVal) {
        triggers[node] = true;
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setAnimatingNodes(prev => ({ ...prev, ...triggers }));
      
      const timeoutId = setTimeout(() => {
        setAnimatingNodes(prev => {
          const reset = { ...prev };
          Object.keys(triggers).forEach(k => {
            reset[k] = false;
          });
          return reset;
        });
      }, 1000);
      
      prevCountsRef.current = currentCounts;
      return () => clearTimeout(timeoutId);
    } else {
      prevCountsRef.current = currentCounts;
    }
  }, [sentCount, deliveredCount, openedCount, clickedCount, convertedCount]);

  // Compute conversion percentages
  const deliveryRate = sentCount > 0 ? Math.round((deliveredCount / sentCount) * 100) : 0;
  const openRate = deliveredCount > 0 ? Math.round((openedCount / deliveredCount) * 100) : 0;
  const clickRate = openedCount > 0 ? Math.round((clickedCount / openedCount) * 100) : 0;
  const conversionRate = clickedCount > 0 ? Math.round((convertedCount / clickedCount) * 100) : 0;

  // Visual Pipeline Nodes
  const pipelineNodes = [
    { label: 'Sent', count: sentCount, icon: Send, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Delivered', count: deliveredCount, percentage: `${deliveryRate}% Delivery`, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Opened', count: openedCount, percentage: `${openRate}% Open`, icon: MailOpen, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
    { label: 'Clicked', count: clickedCount, percentage: `${clickRate}% CTR`, icon: MousePointerClick, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Converted', count: convertedCount, percentage: `${conversionRate}% Conv`, icon: BadgeDollarSign, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' }
  ];

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Activity className="w-8 h-8 text-indigo-400" />
            Communication Lifecycle Visualizer
          </h2>
          <p className="text-sm text-slate-400">Observe callbacks and recipient interaction states flow in real-time.</p>
        </div>

        {/* Dropdown selectors */}
        <div className="flex items-center gap-3">
          {isFetching && (
            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
          )}
          <select
            value={selectedCampaignId}
            onChange={(e) => {
              setSelectedCampaignId(e.target.value);
              localStorage.setItem('lastCampaignId', e.target.value);
            }}
            className="bg-slate-900 border border-slate-800/90 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {campaigns?.map((c: any) => (
              <option key={c._id} value={c._id}>{c.goal}</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedCampaignId ? (
        <div className="text-center p-12 text-slate-500">
          No campaigns deployed yet. Please go to AI Campaign Advisor Studio to create and launch one.
        </div>
      ) : (
        <div className="space-y-12">
          
          {/* Animated Pipeline Node Graph */}
          <div className="glass-card p-8 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl"></div>
            
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4">
              {pipelineNodes.map((node, index) => {
                const Icon = node.icon;
                return (
                  <React.Fragment key={node.label}>
                    {/* Node Card */}
                    <motion.div
                      layout
                      animate={
                        animatingNodes[node.label]
                          ? {
                              scale: [1, 1.08, 1],
                              borderColor: ['rgba(99, 102, 241, 0.2)', 'rgba(99, 102, 241, 0.85)', 'rgba(99, 102, 241, 0.2)'],
                              boxShadow: [
                                '0 0 0 rgba(99, 102, 241, 0)',
                                '0 0 20px rgba(99, 102, 241, 0.45)',
                                '0 0 0 rgba(99, 102, 241, 0)'
                              ]
                            }
                          : {}
                      }
                      transition={{ duration: 0.8 }}
                      className={`w-full md:w-44 ${node.bg} border p-5 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg relative transition-all duration-300`}
                    >
                      <div className={`${node.color} p-2 rounded-xl bg-slate-950/60 mb-2 border border-slate-800/60`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{node.label}</span>
                      <motion.span 
                        key={node.count}
                        initial={{ scale: 0.8, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-2xl font-black text-slate-100 mt-1"
                      >
                        {node.count}
                      </motion.span>
                    </motion.div>

                    {/* Funnel Connector Arrow */}
                    {index < pipelineNodes.length - 1 && (
                      <div className="flex flex-col items-center justify-center text-center py-2 md:py-0">
                        <span className="text-[10px] text-indigo-400/90 font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full mb-1">
                          {pipelineNodes[index + 1].percentage}
                        </span>
                        <div className="flex items-center justify-center relative w-12 h-4">
                          <svg className="w-12 h-2 overflow-visible" fill="none">
                            {/* Static background path */}
                            <path d="M 0 4 L 48 4" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                            {/* Animated glowing flow path */}
                            <path 
                              d="M 0 4 L 48 4" 
                              stroke="#6366f1" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              className="connector-flow-line" 
                              opacity="0.85" 
                            />
                            {/* Arrowhead */}
                            <path d="M 44 1 L 48 4 L 44 7" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            
            {failedCount > 0 && (
              <div className="mt-8 flex items-center gap-2 bg-red-950/15 border border-red-800/20 p-3.5 rounded-xl text-red-400 text-xs max-w-fit mx-auto">
                <AlertTriangle className="w-4 h-4" />
                <span>Detected {failedCount} failed delivery logs. Halting simulator interaction engine logs.</span>
              </div>
            )}
          </div>

          {/* Raw Webhook Logs Table */}
          <div className="space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-200 text-lg">Live Callback Updates</h3>
              <p className="text-xs text-slate-500">Live communication updates appearing in real-time as callbacks register.</p>
            </div>

            <div className="glass-card rounded-xl border border-slate-800/90 overflow-hidden">
              <div className="overflow-y-auto max-h-[300px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-950/70 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                      <th className="p-3.5 px-6">Customer Name</th>
                      <th className="p-3.5">Contact info</th>
                      <th className="p-3.5">Channel</th>
                      <th className="p-3.5">Generated Message</th>
                      <th className="p-3.5">Last Callback Event</th>
                      <th className="p-3.5">Event history</th>
                      <th className="p-3.5 px-6 text-right">Time Logged</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-xs text-slate-400">
                    {logs?.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-600">No logs captured yet.</td>
                      </tr>
                    ) : (
                      logs?.map((log: CommLog) => (
                        <tr key={log._id} className="hover:bg-slate-900/10">
                          <td className="p-3.5 px-6 font-semibold text-slate-300">{log.customerId?.name || 'Customer'}</td>
                          <td className="p-3.5 text-slate-400">{log.customerId?.email || log.customerId?.phone || 'N/A'}</td>
                          <td className="p-3.5">
                            <span className="bg-slate-850 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-slate-400 border border-slate-800">
                              {log.channel}
                            </span>
                          </td>
                          <td className="p-3.5 max-w-[200px] truncate text-slate-300" title={log.message}>
                            {log.message || 'N/A'}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                              log.status === 'converted' ? 'bg-pink-600/10 text-pink-400' :
                              log.status === 'failed' ? 'bg-red-600/10 text-red-400' :
                              log.status === 'clicked' ? 'bg-amber-600/10 text-amber-400' :
                              log.status === 'delivered' ? 'bg-blue-600/10 text-blue-400' :
                              log.status === 'opened' ? 'bg-emerald-600/10 text-emerald-400' :
                              'bg-slate-850 text-slate-400'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-1 flex-wrap">
                              {log.events.map((e, idx) => (
                                <React.Fragment key={idx}>
                                  <span className="text-[10px] text-slate-500 font-medium">{e.status}</span>
                                  {idx < log.events.length - 1 && <span className="text-slate-700">→</span>}
                                </React.Fragment>
                              ))}
                            </div>
                          </td>
                          <td className="p-3.5 px-6 text-right text-slate-500 font-mono">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
