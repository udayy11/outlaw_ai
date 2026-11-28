import React, { useState } from 'react';
import { Activity, Shield, Terminal, Cpu, Database, Play, Sparkles, ChevronDown, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  onOpenCommandCenter: (tab?: string) => void;
  activeIncidentsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandCenter, activeIncidentsCount }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-xl bg-[#07090e]/80 border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#00ff88]/20 to-[#00e5ff]/10 border border-[#00ff88]/40 shadow-[0_0_20px_rgba(0,255,136,0.25)]">
            <span className="font-mono font-bold text-sm text-[#00ff88]">OL</span>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00ff88] rounded-full animate-ping opacity-75" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00ff88] rounded-full border-2 border-[#07090e]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-xl tracking-wider text-white">Outlaw AI</span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30">v2.4 AI</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-tight hidden sm:block">Self-Healing & Performance Core</p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-8 text-sm font-medium text-slate-300">
          <a href="#desktop-station" className="text-[#00ff88] hover:text-[#34ff9f] font-semibold transition-colors flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-ping" />
            <span>Desktop Station</span>
          </a>
          <a href="#how-it-works" className="hover:text-[#00ff88] transition-colors">How It Works</a>
          <a href="#scenarios" className="hover:text-[#00ff88] transition-colors">7 Scenarios</a>
          <a href="#capabilities" className="hover:text-[#00ff88] transition-colors">Modules</a>
          <a href="#what-if" className="hover:text-[#00ff88] transition-colors">What-If Sim</a>
          <a href="#timeline" className="hover:text-[#00ff88] transition-colors">Timeline</a>
          <a href="#faq" className="hover:text-[#00ff88] transition-colors">Safety Rules</a>
        </nav>

        {/* Right side actions */}
        <div className="flex items-center space-x-4">
          {/* Live Heartbeat Status Badge */}
          <div 
            onClick={() => onOpenCommandCenter('overview')}
            className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] cursor-pointer hover:border-[#00ff88] transition-all shadow-[0_0_15px_rgba(0,255,136,0.1)]"
            title="Click to view real-time telemetry"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff88] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00ff88]"></span>
            </span>
            <span>{activeIncidentsCount > 0 ? `${activeIncidentsCount} Anomaly Detected` : 'All Services Healthy'}</span>
          </div>

          {/* Launch Command Center Button */}
          <button
            onClick={() => onOpenCommandCenter('overview')}
            className="relative group px-5 py-2.5 rounded-full font-medium text-xs sm:text-sm tracking-wide text-slate-900 bg-[#00ff88] hover:bg-[#34ff9f] transition-all duration-200 shadow-[0_0_25px_rgba(0,255,136,0.35)] hover:shadow-[0_0_35px_rgba(0,255,136,0.6)] flex items-center space-x-2"
          >
            <Activity className="w-4 h-4 text-slate-900" />
            <span className="font-semibold">Command Center</span>
          </button>
        </div>
      </div>
    </header>
  );
};

