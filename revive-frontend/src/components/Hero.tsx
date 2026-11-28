import React from 'react';
import { Play, Sparkles, Shield, Cpu, Activity, HardDrive, Terminal, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  onOpenCommandCenter: (tab?: string) => void;
  onQuickSimulate: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenCommandCenter, onQuickSimulate }) => {
  return (
    <section className="relative min-h-[92vh] flex flex-col justify-center items-center pt-28 pb-16 overflow-hidden bg-radial-hero bg-grid-pattern">
      {/* Ambient background glowing orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#00ff88]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-[#00e5ff]/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Floating mathematical & telemetry formulas like in the video */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none font-mono text-xs opacity-25 text-[#00ff88]">
        <div className="absolute top-[18%] left-[12%] animate-float" style={{ animationDelay: '0s' }}>
          (12 + 12) = 24 [p99_latency: 38ms]
        </div>
        <div className="absolute top-[35%] left-[8%] animate-float" style={{ animationDelay: '1.5s' }}>
          -15 + 6 = -9 [isolation_forest: 0.94]
        </div>
        <div className="absolute top-[60%] left-[15%] text-slate-500 animate-float" style={{ animationDelay: '3s' }}>
          24 | RAM: 72% [NetworkX::BlastRadius]
        </div>
        <div className="absolute top-[22%] right-[14%] animate-float" style={{ animationDelay: '0.8s' }}>
          176 - 4 = 172 [k8s_replica: isolated]
        </div>
        <div className="absolute top-[45%] right-[10%] animate-float" style={{ animationDelay: '2.2s' }}>
          5x8 / 9 = 4.44 [sha256: 0x9e4a8b]
        </div>
        <div className="absolute top-[68%] right-[16%] text-slate-500 animate-float" style={{ animationDelay: '3.5s' }}>
          [dry_run: approved] disk_freed: 4.45GB
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Top Tagline Pill */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-[#00ff88]/30 shadow-[0_0_20px_rgba(0,255,136,0.15)] mb-8">
          <Sparkles className="w-3.5 h-3.5 text-[#00ff88]" />
          <span className="text-xs font-mono font-medium tracking-wide text-slate-300">
            Autonomous Self-Healing & Telemetry Engine
          </span>
          <span className="text-[#00ff88] text-xs font-mono font-semibold">• Predict. Prevent. Recover.</span>
        </div>

        {/* Big Bold Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]">
          No Downtime. Zero Panic. <br />
          <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Conquer System Failures with
          </span>{' '}
          <span className="text-[#00ff88] glow-text-green inline-block">
            Outlaw AI
          </span>
        </h1>

        {/* Subtitle with README Vision */}
        <p className="max-w-3xl mx-auto text-base sm:text-lg lg:text-xl text-slate-300 font-normal leading-relaxed mb-10">
          One unified command center that explains what is slowing your personal device or connected microservices, predicts what could fail next, and executes <span className="text-white font-medium underline decoration-[#00ff88]/50 decoration-2 underline-offset-4">safe, policy-approved</span> recovery actions.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-16">
          <button
            onClick={() => onOpenCommandCenter('overview')}
            className="w-full sm:w-auto px-8 py-4 rounded-full font-bold text-sm tracking-wide text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all duration-300 shadow-[0_0_30px_rgba(0,255,136,0.4)] hover:shadow-[0_0_45px_rgba(0,255,136,0.7)] flex items-center justify-center space-x-3 group"
          >
            <Activity className="w-4 h-4 text-slate-950 group-hover:scale-110 transition-transform" />
            <span>Launch Command Center</span>
            <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onOpenCommandCenter('scenarios')}
            className="w-full sm:w-auto px-7 py-4 rounded-full font-medium text-sm tracking-wide text-white bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-[#00ff88]/50 transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg"
          >
            <Play className="w-4 h-4 text-[#00ff88]" />
            <span>Simulate 7 Failures</span>
          </button>

          <button
            onClick={() => onOpenCommandCenter('cache')}
            className="w-full sm:w-auto px-7 py-4 rounded-full font-medium text-sm tracking-wide text-slate-300 hover:text-white bg-transparent hover:bg-white/[0.04] border border-white/10 hover:border-[#00e5ff]/50 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <HardDrive className="w-4 h-4 text-[#00e5ff]" />
            <span>Safe Cache Inspector</span>
          </button>
        </div>

        {/* Real-Time Live Telemetry Strip below Hero */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto p-3 rounded-2xl glass-panel border border-white/[0.08] shadow-2xl">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-slate-950/60 border border-white/[0.04]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse" />
            <div className="text-left font-mono">
              <div className="text-[11px] text-slate-400">Order Service</div>
              <div className="text-xs font-bold text-white">38ms • 0.05% Err</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-slate-950/60 border border-white/[0.04]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse" />
            <div className="text-left font-mono">
              <div className="text-[11px] text-slate-400">Payment Gateway</div>
              <div className="text-xs font-bold text-white">85ms • 4 Replicas</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-slate-950/60 border border-white/[0.04]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse" />
            <div className="text-left font-mono">
              <div className="text-[11px] text-slate-400">Inventory DB</div>
              <div className="text-xs font-bold text-white">22ms • Healthy</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-slate-950/60 border border-white/[0.04]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00e5ff] animate-pulse" />
            <div className="text-left font-mono">
              <div className="text-[11px] text-slate-400">Local Device Agent</div>
              <div className="text-xs font-bold text-white">psutil • 4.45GB Reclaimable</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-1 opacity-60 hover:opacity-100 transition-opacity cursor-pointer" onClick={() => {
        const el = document.getElementById('metrics');
        el?.scrollIntoView({ behavior: 'smooth' });
      }}>
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Scroll to Explore</span>
        <div className="w-4 h-7 rounded-full border border-slate-600 flex justify-center pt-1">
          <div className="w-1 h-1.5 rounded-full bg-[#00ff88] animate-bounce" />
        </div>
      </div>
    </section>
  );
};

