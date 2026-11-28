import React, { useState, useEffect } from 'react';
import { Sparkles, Terminal, Activity, ArrowRight, Shield } from 'lucide-react';

interface HorizonCountdownProps {
  onOpenCommandCenter: (tab?: string) => void;
}

export const HorizonCountdown: React.FC<HorizonCountdownProps> = ({ onOpenCommandCenter }) => {
  const [seconds, setSeconds] = useState(42);
  const [minutes, setMinutes] = useState(14);
  const [hours, setHours] = useState(8);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 0) {
          setMinutes(m => (m <= 0 ? 59 : m - 1));
          return 59;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative py-28 bg-[#040609] overflow-hidden text-center border-t border-white/[0.08]">
      {/* Curved Planet Horizon Glow like in video 00:45-00:48 */}
      <div className="absolute -bottom-80 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] rounded-[100%] bg-gradient-to-t from-[#00ff88]/20 via-[#00ff88]/5 to-transparent border-t border-[#00ff88]/50 shadow-[0_-30px_100px_rgba(0,255,136,0.3)] pointer-events-none" />

      {/* Shooting stars / Meteors */}
      <div className="absolute top-10 left-[15%] w-24 h-0.5 bg-gradient-to-r from-transparent via-[#00ff88] to-white rotate-[35deg] opacity-70 animate-pulse pointer-events-none" />
      <div className="absolute top-28 right-[18%] w-32 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-white rotate-[30deg] opacity-80 animate-pulse pointer-events-none" />
      <div className="absolute top-44 left-[35%] w-20 h-0.5 bg-gradient-to-r from-transparent via-emerald-300 to-white rotate-[40deg] opacity-60 pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-[#00ff88]/40 text-xs font-mono text-[#00ff88] mb-6">
          <Activity className="w-3.5 h-3.5 animate-spin" />
          <span>Active Telemetry Synchronization Horizon</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
          Resilience Without Interruption. <br />
          <span className="text-[#00ff88] glow-text-green">Continuous Self-Healing in Real Time.</span>
        </h2>

        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mb-10">
          Next automated baseline calibration and cluster anomaly re-sweep window initiates in:
        </p>

        {/* Big Digital Countdown Timer like in video 00:47-00:48 */}
        <div className="inline-flex items-center justify-center space-x-3 sm:space-x-6 p-6 sm:p-8 rounded-3xl bg-slate-950/80 border border-white/[0.08] shadow-2xl backdrop-blur-md mb-10">
          <div className="flex flex-col items-center">
            <span className="text-3xl sm:text-5xl font-extrabold font-mono text-white tracking-tight">03</span>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Days</span>
          </div>
          <span className="text-2xl sm:text-4xl font-mono text-[#00ff88] font-bold pb-4">:</span>
          <div className="flex flex-col items-center">
            <span className="text-3xl sm:text-5xl font-extrabold font-mono text-white tracking-tight">
              {String(hours).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Hours</span>
          </div>
          <span className="text-2xl sm:text-4xl font-mono text-[#00ff88] font-bold pb-4">:</span>
          <div className="flex flex-col items-center">
            <span className="text-3xl sm:text-5xl font-extrabold font-mono text-white tracking-tight">
              {String(minutes).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Minutes</span>
          </div>
          <span className="text-2xl sm:text-4xl font-mono text-[#00ff88] font-bold pb-4">:</span>
          <div className="flex flex-col items-center">
            <span className="text-3xl sm:text-5xl font-extrabold font-mono text-[#00ff88] tracking-tight">
              {String(seconds).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Seconds</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => onOpenCommandCenter('scenarios')}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all shadow-[0_0_25px_rgba(0,255,136,0.35)]"
          >
            Run Live Anomaly Verification
          </button>
          <button
            onClick={() => onOpenCommandCenter('cache')}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full font-medium text-xs uppercase tracking-wider text-white bg-slate-900 border border-slate-700 hover:border-[#00ff88]/50 transition-all"
          >
            Run Host Cache Scan
          </button>
        </div>
      </div>
    </section>
  );
};
