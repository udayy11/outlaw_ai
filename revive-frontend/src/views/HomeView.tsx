import React from 'react';
import {
  Sparkles, CheckCircle2, ArrowRight, HardDrive, Cpu, ShieldCheck,
  Zap, Play, Activity, AlertTriangle, Layers, Info, Network, GitFork
} from 'lucide-react';
import { MainNavTab } from '../components/HeaderNav';
import { WaveReliabilityHero } from '../components/WaveReliabilityHero';

interface HomeViewProps {
  onNavigate: (tab: MainNavTab) => void;
  onOpenSimulationLab: () => void;
  systemHealthScore: number;
  reclaimableCacheMb: number;
  cpuPercent: number;
  memoryPercent: number;
  diskPercent: number;
  isConnected: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenSimulationLab,
  systemHealthScore = 98,
  reclaimableCacheMb = 3186,
  cpuPercent = 28.4,
  memoryPercent = 64.2,
  diskPercent = 66.8,
  isConnected = true,
}) => {
  return (
    <div className="space-y-10 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* 1. Hero Statement — Clean, Apple/Linear Inspired */}
      <div className="text-center space-y-4 pt-4 sm:pt-6">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-slate-900/90 border border-white/[0.08] shadow-sm text-xs font-mono text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-[#00ff88]" />
          <span>Outlaw AI Autonomous System Guardian</span>
          <span className="text-[#00ff88]">• Active Host</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
          Your system. <br />
          <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Self-healing & resilient.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400 font-normal leading-relaxed">
          Continuous telemetry inspection, mathematical anomaly detection, and bounded automated recovery.
        </p>
      </div>

      {/* 2. Signature Wave Reliability Hero (Directly inspired by WorkloadAI reference image) */}
      <WaveReliabilityHero
        onExploreTopology={() => onNavigate('topology')}
        onExploreFailures={() => onNavigate('failures')}
      />

      {/* 3. Primary 5-Second Condition Card */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-white/[0.08] relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Overall Health Score */}
          <div className="lg:col-span-4 flex flex-col items-center sm:items-start text-center sm:text-left space-y-2 border-b lg:border-b-0 lg:border-r border-white/[0.06] pb-6 lg:pb-0 lg:pr-8">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-semibold">
              Workstation Health
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl sm:text-6xl font-black text-white font-mono tracking-tight">
                {systemHealthScore}%
              </span>
              <span className="text-xs font-mono font-bold text-[#00ff88] uppercase px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                Optimal
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              All real-time telemetry, memory buffers, and primary storage headroom are in nominal condition.
            </p>
          </div>

          {/* Center: Vitals Strip */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-4 font-mono text-center">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/[0.04]">
              <span className="text-[10px] uppercase text-slate-500 block mb-1">CPU Load</span>
              <span className="text-lg font-bold text-white">{cpuPercent.toFixed(0)}%</span>
              <span className="text-[10px] text-[#00ff88] block mt-0.5">Nominal</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/[0.04]">
              <span className="text-[10px] uppercase text-slate-500 block mb-1">Memory</span>
              <span className="text-lg font-bold text-white">{memoryPercent.toFixed(0)}%</span>
              <span className="text-[10px] text-cyan-400 block mt-0.5">Healthy</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/[0.04]">
              <span className="text-[10px] uppercase text-slate-500 block mb-1">Disk Headroom</span>
              <span className="text-lg font-bold text-white">{(100 - diskPercent).toFixed(0)}% Free</span>
              <span className="text-[10px] text-purple-400 block mt-0.5">Safe</span>
            </div>
          </div>

          {/* Right: Primary Action */}
          <div className="lg:col-span-3 flex flex-col space-y-3">
            <button
              onClick={() => onNavigate('fixes')}
              className="w-full py-3.5 px-5 rounded-2xl font-semibold text-xs sm:text-sm text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all duration-200 shadow-[0_0_25px_rgba(0,255,136,0.3)] flex items-center justify-center space-x-2 group"
            >
              <span>Review Safe Fixes</span>
              <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('system')}
              className="w-full py-2.5 px-4 rounded-2xl text-xs font-medium text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800 border border-white/10 transition-colors flex items-center justify-center space-x-1.5"
            >
              <span>View Hardware Vitals</span>
            </button>
          </div>

        </div>
      </div>

      {/* 4. Four Focused Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Service Topology */}
        <div
          onClick={() => onNavigate('topology')}
          className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00e5ff]/40 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-[#00e5ff] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Network className="w-5 h-5" />
            </div>
            <div className="text-xs font-mono text-[#00e5ff] font-bold uppercase tracking-wider mb-1">
              Architecture
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Service Topology</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Interactive node graph with traveling light pulses and cascading failure propagation.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#00e5ff]">
            <span>Inspect Topology</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: Failure Explorer */}
        <div
          onClick={() => onNavigate('failures')}
          className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-amber-400/40 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <GitFork className="w-5 h-5" />
            </div>
            <div className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider mb-1">
              Diagnostic Tree
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Failure Explorer</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Consolidated branching tree across CPU, RAM, Disk, Sockets, and Services with 4-step logic.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-amber-400">
            <span>Explore Failures</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: Safe Cache Cleaner */}
        <div
          onClick={() => onNavigate('fixes')}
          className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00ff88]/40 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#00ff88]/10 text-[#00ff88] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <HardDrive className="w-5 h-5" />
            </div>
            <div className="text-xs font-mono text-[#00ff88] font-bold uppercase tracking-wider mb-1">
              Guarded Prune
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Reclaim Stale Files</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong>{(reclaimableCacheMb / 1024).toFixed(1)} GB</strong> cataloged in allowlisted paths (%TEMP%, pip, npm).
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#00ff88]">
            <span>1-Click Inspection</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 4: Simulation Lab */}
        <div
          onClick={onOpenSimulationLab}
          className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-purple-400/40 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5" />
            </div>
            <div className="text-xs font-mono text-purple-400 font-bold uppercase tracking-wider mb-1">
              Simulation Lab
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Chaos Lab & What-If</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inject faults safely into isolated microservices and verify autonomous self-healing.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-purple-400">
            <span>Launch Lab</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* 5. Bottom Assurance Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-400 gap-3">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
          <span>Policy Invariant: Least-privilege monitoring. Zero unintended deletions. Cryptographic audit trail.</span>
        </div>
        <button
          onClick={() => onNavigate('settings')}
          className="text-slate-300 hover:text-white underline shrink-0"
        >
          Inspect Safety Rules &rarr;
        </button>
      </div>

    </div>
  );
};

