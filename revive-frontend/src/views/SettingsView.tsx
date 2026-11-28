import React, { useState } from 'react';
import {
  Settings as SettingsIcon, ShieldCheck, Lock, HardDrive, Database,
  Terminal, Play, RefreshCw, CheckCircle2, Sliders, Bell, Sparkles
} from 'lucide-react';
import { AutomationSafetyRules } from '../components/AutomationSafetyRules';

interface SettingsViewProps {
  onReplayIntro: () => void;
  onOpenSimulationLab: () => void;
  isConnected: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onReplayIntro,
  onOpenSimulationLab,
  isConnected,
}) => {
  const [requireApproval, setRequireApproval] = useState(true);
  const [autoHealReplicas, setAutoHealReplicas] = useState(false);
  const [pollInterval, setPollInterval] = useState(5);

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto py-6 font-mono text-xs">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
          Settings & Reliability Policies
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
          Centralized automation rules, sustained threshold logic, and local daemon configuration.
        </p>
      </div>

      {/* 1. Centralized Automation & Safety Rules (Section 3 Requirement) */}
      <AutomationSafetyRules />

      {/* 2. Host Agent & SQLite Daemon Configuration */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/[0.08] shadow-xl space-y-6">
        <div className="flex items-center space-x-2 text-white font-bold text-sm font-sans border-b border-white/[0.06] pb-3">
          <Terminal className="w-4 h-4 text-[#00e5ff]" />
          <span>Host Telemetry Agent & Local Storage</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-950 border border-white/[0.04]">
            <span className="text-slate-500 text-[10px] uppercase block mb-1">Daemon API Endpoint</span>
            <div className="text-white font-bold text-sm">http://127.0.0.1:8000</div>
            <span className={`text-[10px] mt-1 inline-block ${isConnected ? 'text-[#00ff88]' : 'text-amber-400'}`}>
              ● {isConnected ? 'WebSocket / REST Active' : 'Connecting...'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-white/[0.04]">
            <span className="text-slate-500 text-[10px] uppercase block mb-1">SQLite Storage Location</span>
            <div className="text-white font-bold text-sm truncate">revive_metrics.db</div>
            <span className="text-[10px] text-slate-400 mt-1 inline-block">WAL Mode • Zero Network Leakage</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <span className="text-white font-semibold">Telemetry Sampling Interval:</span>
            <span className="text-[#00ff88] font-bold">{pollInterval} seconds</span>
          </div>
          <input
            type="range"
            min="2"
            max="15"
            value={pollInterval}
            onChange={(e) => setPollInterval(Number(e.target.value))}
            className="w-full accent-[#00ff88] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>2s (High Precision)</span>
            <span>5s (Recommended)</span>
            <span>15s (Power Saver)</span>
          </div>
        </div>
      </div>

      {/* 3. Opening Animations & Visual Experience */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/[0.08] shadow-xl space-y-6">
        <div className="flex items-center space-x-2 text-white font-bold text-sm font-sans border-b border-white/[0.06] pb-3">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>Cinematic Experience & Visual Assets</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-white">Opening Video & Liquid Dispersion Intro</div>
            <p className="text-slate-400 text-[11px] font-sans mt-0.5">
              Replay the attached cinematic ink-reveal brand animation with skip support (Esc / Space).
            </p>
          </div>
          <button
            onClick={onReplayIntro}
            className="px-4 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-800 text-purple-300 font-bold transition-colors flex items-center space-x-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Replay Intro</span>
          </button>
        </div>
      </div>

      {/* 4. Demo & Simulation Lab Entry Point */}
      <div className="p-6 rounded-3xl bg-slate-900/40 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-white text-sm font-sans">Chaos Engineering & What-If Cascade Simulation</h3>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Test the 7 failure scenarios, mathematical What-If cascade simulator, and microservices topology in an isolated sandbox.
          </p>
        </div>
        <button
          onClick={onOpenSimulationLab}
          className="px-5 py-2.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all shadow-[0_0_20px_rgba(0,255,136,0.3)] shrink-0 flex items-center space-x-2"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Launch Simulation Lab</span>
        </button>
      </div>

    </div>
  );
};
