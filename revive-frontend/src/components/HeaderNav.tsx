import React from 'react';
import { Activity, Shield, Sparkles, Cpu, HardDrive, CheckCircle2, Sliders, Play, Settings as SettingsIcon, Layers, Network, GitFork } from 'lucide-react';

export type MainNavTab = 'home' | 'system' | 'topology' | 'failures' | 'fixes' | 'activity' | 'settings';

interface HeaderNavProps {
  activeTab: MainNavTab;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenSimulationLab: () => void;
  isConnected: boolean;
  pendingFixesCount: number;
  currentMode?: 'demo' | 'live';
  onToggleMode?: (mode: 'demo' | 'live') => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenSimulationLab,
  isConnected,
  pendingFixesCount,
  currentMode = 'live',
  onToggleMode,
}) => {
  const tabs = [
    { id: 'home', label: 'Home' },
    { id: 'system', label: 'My System' },
    { id: 'topology', label: 'Topology' },
    { id: 'failures', label: 'Failure Explorer' },
    { id: 'fixes', label: 'Fix Issues', badge: pendingFixesCount > 0 ? pendingFixesCount : null },
    { id: 'activity', label: 'Activity' },
    { id: 'settings', label: 'Settings' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#07090e]/85 border-b border-white/[0.07] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo - Minimal & Modern */}
        <div
          onClick={() => onSelectTab('home')}
          className="flex items-center space-x-2.5 cursor-pointer group select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00ff88]/20 to-[#00e5ff]/10 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88] font-mono font-bold text-xs shadow-[0_0_15px_rgba(0,255,136,0.2)] group-hover:border-[#00ff88] transition-all">
            OL
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="font-bold text-base tracking-wider text-white">Outlaw AI</span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-white/[0.06] text-slate-400 border border-white/[0.08]">
              v2.4
            </span>
          </div>
        </div>

        {/* Primary Navigation - Apple / Linear Inspired Pill Bar */}
        <nav className="hidden lg:flex items-center space-x-1 p-1 rounded-full bg-slate-900/90 border border-white/[0.08] shadow-inner font-sans text-xs">
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTab(t.id)}
                className={`relative px-3.5 py-1.5 rounded-full font-medium transition-all duration-200 flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-white/10 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                <span>{t.label}</span>
                {t.badge && (
                  <span className="w-4 h-4 rounded-full bg-[#00ff88] text-slate-950 text-[10px] font-mono font-bold flex items-center justify-center">
                    {t.badge}
                  </span>
                )}
                {isActive && (
                  <div className="absolute inset-0 rounded-full border border-white/20 pointer-events-none" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Mode Switcher + Live Status + Demo Lab Pill */}
        <div className="flex items-center space-x-2.5">
          
          {/* Mode Switcher: Mode A Demo vs Mode B Live */}
          {onToggleMode && (
            <div className="hidden sm:flex items-center p-0.5 rounded-full bg-slate-950 border border-white/10 text-[10px] font-mono">
              <button
                onClick={() => onToggleMode('live')}
                className={`px-2.5 py-1 rounded-full transition-all ${
                  currentMode === 'live'
                    ? 'bg-emerald-950/70 text-[#00ff88] border border-[#00ff88]/30 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Host Node
              </button>
              <button
                onClick={() => onToggleMode('demo')}
                className={`px-2.5 py-1 rounded-full transition-all ${
                  currentMode === 'demo'
                    ? 'bg-cyan-950/70 text-[#00e5ff] border border-[#00e5ff]/30 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Demo Lab
              </button>
            </div>
          )}

          {/* Real-time Health Status Pill */}
          <div
            onClick={() => onSelectTab('system')}
            className={`hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full border text-xs font-mono transition-all cursor-pointer ${
              isConnected
                ? 'bg-emerald-950/40 border-[#00ff88]/30 text-[#00ff88] hover:border-[#00ff88]'
                : 'bg-slate-900 border-white/10 text-slate-400'
            }`}
            title="Click to view live hardware vitals"
          >
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#00ff88] animate-pulse' : 'bg-slate-500'}`} />
            <span className="text-[11px]">{isConnected ? '127.0.0.1:8000' : 'Offline'}</span>
          </div>

          {/* Simulation & Demo Lab Pill */}
          <button
            onClick={onOpenSimulationLab}
            className="px-3.5 py-1.5 rounded-full font-mono text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 hover:border-[#00e5ff]/50 transition-all duration-200 flex items-center space-x-1.5 shadow-sm"
          >
            <Play className="w-3 h-3 text-[#00e5ff]" />
            <span className="hidden sm:inline">Simulate</span>
          </button>
        </div>

      </div>

      {/* Mobile Navigation Row */}
      <div className="lg:hidden flex items-center space-x-1 overflow-x-auto border-t border-white/[0.05] bg-slate-950/90 px-3 py-2 text-xs font-medium scrollbar-none">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectTab(t.id)}
            className={`px-3 py-1 rounded-lg whitespace-nowrap ${
              activeTab === t.id ? 'text-[#00ff88] font-bold bg-white/[0.06]' : 'text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </header>
  );
};

