'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Sparkles, 
  LayoutDashboard, 
  Compass, 
  Megaphone, 
  Activity, 
  BarChart3, 
  Briefcase, 
  Lightbulb, 
  Brain,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { useAuth } from '../AuthProvider';

const navItems = [
  { name: 'AI Command Box', path: '/command', icon: Sparkles },
  { name: 'Dashboard Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'AI Advisor Studio', path: '/ai-advisor', icon: Compass },
  { name: 'AI Segmentation Lab', path: '/segmentation', icon: Brain },
  { name: 'Campaign Manager', path: '/campaigns', icon: Megaphone },
  { name: 'Lifecycle Visualizer', path: '/lifecycle', icon: Activity },
  { name: 'Analytics & Trends', path: '/analytics', icon: BarChart3 },
  { name: 'Executive Reports', path: '/executive', icon: Briefcase },
  { name: 'Growth Opportunities', path: '/opportunities', icon: Lightbulb }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [health, setHealth] = useState<{
    backend: string;
    database: string;
    gemini: string;
    simulator: string;
  } | null>(null);

  // Poll system health status
  useEffect(() => {
    const isPublicPage = pathname === '/' || pathname === '/login' || pathname === '/register';
    if (isPublicPage) return;

    const checkHealth = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
        const healthUrl = `${apiBase.replace(/\/api\/v1\/?$/, '')}/api/v1/health`;
        const res = await fetch(healthUrl);
        if (res.ok) {
          const data = await res.json();
          setHealth(data);
        } else {
          throw new Error('Not OK');
        }
      } catch (err) {
        setHealth({
          backend: 'offline',
          database: 'offline',
          gemini: 'offline',
          simulator: 'offline'
        });
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, [pathname]);

  // Hide sidebar on authentication/landing pages
  if (pathname === '/' || pathname === '/login' || pathname === '/register') {
    return null;
  }

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 text-slate-300 flex flex-col h-screen sticky top-0">
      {/* Branding */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-indigo-600/20 p-2 rounded-lg border border-indigo-500/30 flex items-center justify-center">
          <Brain className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h1 className="font-bold text-slate-100 text-lg tracking-wide">AI Powered CRM</h1>
          <p className="text-xs text-indigo-400 font-medium tracking-wider uppercase">AI Growth Engine</p>
        </div>
      </div>

      {/* System Health Indicators */}
      {health && (
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/10 flex flex-col gap-2">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">System Node Status</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] font-medium">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 ${health.backend === 'healthy' ? 'bg-emerald-500 system-node-pulse' : 'bg-rose-500'}`}></span>
              <span className="text-slate-400 truncate">Core API</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 ${health.database === 'connected' ? 'bg-emerald-500 system-node-pulse' : 'bg-rose-500'}`}></span>
              <span className="text-slate-400 truncate">Database</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 ${health.gemini === 'connected' ? 'bg-emerald-500 system-node-pulse' : 'bg-rose-500'}`}></span>
              <span className="text-slate-400 truncate">AI Gemini</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 ${health.simulator === 'connected' ? 'bg-emerald-500 system-node-pulse' : 'bg-rose-500'}`}></span>
              <span className="text-slate-400 truncate">Simulator</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium border ${
                isActive
                  ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-300 font-semibold shadow-md'
                  : 'border-transparent hover:bg-slate-900 hover:text-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Reviewer / Evaluator Card */}
      <div className="p-6 border-t border-slate-800 bg-slate-950/40 flex flex-col gap-3">
        <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-slate-100 font-bold text-xs uppercase shrink-0">
            {user ? user.name.slice(0, 2) : 'JD'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-200 truncate">{user ? user.name : 'Guest User'}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] text-slate-400 truncate">
                {user?.email === 'reviewer@aipoweredcrm.com' ? 'Reviewer Sandbox' : 'Active Account'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border border-slate-800/80 bg-slate-900/40 hover:bg-rose-950/20 hover:border-rose-900/30 hover:text-rose-400 transition-all duration-200 text-xs font-semibold text-slate-400 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
