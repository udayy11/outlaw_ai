import React from 'react';
import { ArrowUpRight, CheckCircle2, ShieldAlert, Cpu, Activity } from 'lucide-react';

export const KineticMarquee: React.FC = () => {
  const tickerItems = [
    { service: 'Order Service [pod-1]', metric: 'p99: 38ms', status: 'Healthy', color: 'text-[#00ff88]' },
    { service: 'Payment Gateway [pod-2]', metric: 'p99: 84ms', status: 'Healthy', color: 'text-[#00ff88]' },
    { service: 'Inventory DB [pod-1]', metric: 'RAM: 580MB', status: 'Optimal', color: 'text-[#00ff88]' },
    { service: 'Local Host [psutil]', metric: 'CPU: 34%', status: 'Normal', color: 'text-[#00e5ff]' },
    { service: 'Kubernetes Ingress', metric: 'QPS: 4,820', status: '100% OK', color: 'text-[#00ff88]' },
    { service: 'Safe Cache Inventory', metric: '4.45GB Reclaimable', status: 'Preview Ready', color: 'text-amber-400' },
    { service: 'Anomaly Detector', metric: 'IsoForest: 0.04', status: 'Zero Flags', color: 'text-[#00ff88]' },
  ];

  return (
    <div className="relative py-12 bg-[#05070b] overflow-hidden border-y border-white/[0.08]">
      {/* Huge Kinetic Typography Banner */}
      <div className="flex select-none whitespace-nowrap overflow-hidden">
        <div className="flex animate-marquee text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white/[0.06] hover:text-white/[0.12] transition-colors">
          <span className="mx-6 text-[#00ff88]/30">PREDICT</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">PREVENT</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00e5ff]/30">RECOVER</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">OPTIMIZE</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00ff88]">Outlaw AI COMMAND CENTER</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">ZERO SILENT DELETION</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00e5ff]/40">NON-DESTRUCTIVE WHAT-IF SIMULATION</span>
          <span className="mx-6">•</span>
        </div>
        <div className="flex animate-marquee text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white/[0.06] hover:text-white/[0.12] transition-colors" aria-hidden="true">
          <span className="mx-6 text-[#00ff88]/30">PREDICT</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">PREVENT</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00e5ff]/30">RECOVER</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">OPTIMIZE</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00ff88]">Outlaw AI COMMAND CENTER</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-white/20">ZERO SILENT DELETION</span>
          <span className="mx-6">•</span>
          <span className="mx-6 text-[#00e5ff]/40">NON-DESTRUCTIVE WHAT-IF SIMULATION</span>
          <span className="mx-6">•</span>
        </div>
      </div>

      {/* Live Telemetry Ticker Strip */}
      <div className="mt-8 border-t border-white/[0.05] pt-4 overflow-hidden">
        <div className="flex space-x-6 animate-marquee whitespace-nowrap">
          {tickerItems.concat(tickerItems).map((item, idx) => (
            <div
              key={idx}
              className="inline-flex items-center space-x-3 px-4 py-2 rounded-xl bg-slate-900/60 border border-white/[0.06] font-mono text-xs"
            >
              <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-ping" />
              <span className="text-slate-300 font-semibold">{item.service}</span>
              <span className="text-slate-500">|</span>
              <span className="text-white">{item.metric}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] bg-slate-800 ${item.color}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

