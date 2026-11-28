import React from 'react';
import { ShieldCheck, Database, GitBranch, LayoutDashboard, CheckCircle2, Lock, Zap, FileSearch } from 'lucide-react';

export const WhyChooseRevive: React.FC = () => {
  const cards = [
    {
      title: 'Zero Unintended Deletion',
      subtitle: 'Strict Allowlists & Dry-Run by Default',
      description: 'Never silently removes files. Operating system credentials, browser sessions, active databases, and user docs are strictly excluded. Dry-run previews require explicit user approval before a single byte is touched.',
      icon: Lock,
      stats: '100% Policy-Safe',
      accentColor: 'border-[#00ff88]/30 group-hover:border-[#00ff88]',
      iconColor: 'text-[#00ff88]',
    },
    {
      title: 'Evidence-First Root Cause',
      subtitle: 'Metrics, Traces & Logs Correlated',
      description: 'No uncalibrated hallucinations. Outlaw AI correlates Prometheus time-series metrics with OpenTelemetry request traces to explain what is happening, providing transparent confidence scores and tangible evidence.',
      icon: FileSearch,
      stats: 'Transparent Reasoning',
      accentColor: 'border-[#00e5ff]/30 group-hover:border-[#00e5ff]',
      iconColor: 'text-[#00e5ff]',
    },
    {
      title: 'Non-Destructive What-If Engine',
      subtitle: 'Math Graph Cascades vs Blind Chaos',
      description: 'Explore the consequence of critical service outages without taking down live production traffic. What-If Simulation changes hypothetical graph states to forecast downstream blast radius safely.',
      icon: GitBranch,
      stats: 'Zero Live Disruption',
      accentColor: 'border-purple-500/30 group-hover:border-purple-500',
      iconColor: 'text-purple-400',
    },
    {
      title: 'Unified Command Glasspane',
      subtitle: 'Host Device + Cloud Microservices',
      description: 'One cohesive dashboard for both workstation performance (CPU, RAM, disk pressure, safe cache) and microservice reliability (Order, Payment, Inventory replicas), keeping their recovery privileges properly decoupled.',
      icon: LayoutDashboard,
      stats: 'Dual Monitoring Targets',
      accentColor: 'border-emerald-400/30 group-hover:border-emerald-400',
      iconColor: 'text-emerald-400',
    },
  ];

  return (
    <section className="py-24 bg-[#07090e] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Guaranteed Operational Safety</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Why Choose Outlaw AI?
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Designed for transparent diagnostics, controlled optimization, and verifiable recovery — not indiscriminate deletion or blind automated scripts.
          </p>
        </div>

        {/* Bento Cards Grid like in video 00:49-00:55 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className={`glass-card rounded-3xl p-8 border transition-all duration-300 relative group hover:shadow-[0_0_30px_rgba(0,255,136,0.1)] ${card.accentColor}`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-white/[0.08] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className={`w-6 h-6 ${card.iconColor}`} />
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-950/80 border border-white/[0.06] text-slate-300">
                    {card.stats}
                  </span>
                </div>

                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">{card.subtitle}</div>
                <h3 className="text-2xl font-bold text-white mb-3">{card.title}</h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">{card.description}</p>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#00ff88]">
                  <span className="flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Enforced by Architecture
                  </span>
                  <span className="text-slate-500 group-hover:text-white transition-colors">Spec Section 9 &rarr;</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

