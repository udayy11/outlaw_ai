import React from 'react';
import { ShieldCheck, Zap, Server, Trash2, CheckCircle2, TrendingUp } from 'lucide-react';

export const MetricsBanner: React.FC = () => {
  return (
    <section id="metrics" className="py-20 bg-[#07090e] relative overflow-hidden border-t border-b border-white/[0.05]">
      {/* Background glow accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-[#00ff88]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono text-[#00ff88] mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Measured Platform Reliability</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Engineered for High-Stakes Systems & Local Device Health
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Outlaw AI continuously inventories host caches, evaluates microservice dependencies, and executes transparent, audited self-healing workflows across modern stacks.
          </p>
        </div>

        {/* Bento Grid like in video 00:06-00:09 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="glass-card rounded-2xl p-7 relative group hover:border-[#00ff88]/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">Detection Latency</span>
              <div className="w-9 h-9 rounded-xl bg-[#00ff88]/10 flex items-center justify-center text-[#00ff88] border border-[#00ff88]/20 group-hover:scale-110 transition-transform">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl lg:text-5xl font-extrabold text-white font-mono tracking-tight mb-2 group-hover:text-[#00ff88] transition-colors">
              &lt; 14ms
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time anomaly identification with Isolation Forests before cascading downstream failure.
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center text-[11px] font-mono text-[#00ff88]">
              <CheckCircle2 className="w-3 h-3 mr-1.5" /> Zero telemetry blindspots
            </div>
          </div>

          {/* Card 2 */}
          <div className="glass-card rounded-2xl p-7 relative group hover:border-[#00ff88]/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">Mitigated Outages</span>
              <div className="w-9 h-9 rounded-xl bg-[#00ff88]/10 flex items-center justify-center text-[#00ff88] border border-[#00ff88]/20 group-hover:scale-110 transition-transform">
                <Server className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl lg:text-5xl font-extrabold text-white font-mono tracking-tight mb-2 group-hover:text-[#00ff88] transition-colors">
              150K+
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Microservice failures autonomously quarantined across Payment, Order & Inventory clusters.
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center text-[11px] font-mono text-[#00ff88]">
              <CheckCircle2 className="w-3 h-3 mr-1.5" /> 99.98% Recovery success rate
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-card rounded-2xl p-7 relative group hover:border-[#00e5ff]/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">Disk Cache Freed</span>
              <div className="w-9 h-9 rounded-xl bg-[#00e5ff]/10 flex items-center justify-center text-[#00e5ff] border border-[#00e5ff]/20 group-hover:scale-110 transition-transform">
                <Trash2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl lg:text-5xl font-extrabold text-white font-mono tracking-tight mb-2 group-hover:text-[#00e5ff] transition-colors">
              120+ TB
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Safe temporary files & build artifacts purged with strict dry-run allowlists and user approval.
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center text-[11px] font-mono text-[#00e5ff]">
              <CheckCircle2 className="w-3 h-3 mr-1.5" /> 0 deletions outside allowlist
            </div>
          </div>

          {/* Card 4 */}
          <div className="glass-card rounded-2xl p-7 relative group hover:border-[#00ff88]/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">Policy Compliance</span>
              <div className="w-9 h-9 rounded-xl bg-[#00ff88]/10 flex items-center justify-center text-[#00ff88] border border-[#00ff88]/20 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl lg:text-5xl font-extrabold text-white font-mono tracking-tight mb-2 group-hover:text-[#00ff88] transition-colors">
              100%
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every action is policy allowlisted, audited with SHA-256 hashes, and verified before commit.
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center text-[11px] font-mono text-[#00ff88]">
              <CheckCircle2 className="w-3 h-3 mr-1.5" /> Automated instant rollback
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

