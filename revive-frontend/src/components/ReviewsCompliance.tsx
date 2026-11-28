import React from 'react';
import { Star, ShieldCheck, CheckCircle2, Award, Terminal } from 'lucide-react';

export const ReviewsCompliance: React.FC = () => {
  const reviews = [
    {
      author: 'Marcus Vance',
      role: 'Principal SRE @ Fintech Cloud',
      rating: 5,
      date: '2 days ago',
      title: 'Quarantined a cascading payment crash in 12 seconds',
      body: 'Outlaw AI detected our third-party settlement latency spike before our customer checkout thread queues blew up. The policy-gated replica isolation prevented a massive cascade with zero false alerts.',
      verified: true,
    },
    {
      author: 'Elena Rostova',
      role: 'Head of Infrastructure @ ScaleStream',
      rating: 5,
      date: '1 week ago',
      title: 'Finally, safe cache cleanup that respects developer machines',
      body: 'Most cleanup tools blindly delete node_modules or wipe active browser sessions. Outlaw AI dry-run allowlists gave our entire engineering fleet 40GB back on average without breaking active Docker volumes.',
      verified: true,
    },
    {
      author: 'David Chen',
      role: 'DevOps Architect @ Apex Logistics',
      rating: 5,
      date: '3 weeks ago',
      title: 'The What-If Simulator changed our chaos testing game',
      body: 'Testing failure hypotheses using pure mathematical graph cascades before touching live staging pods saved us weeks of messy tear-downs. Cleanest telemetry UI in the industry.',
      verified: true,
    },
  ];

  return (
    <section className="py-24 bg-[#05070a] relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
              <Award className="w-3.5 h-3.5" />
              <span>Industry Verified Reliability</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Validated by SRE & Platform Teams
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base max-w-xl">
              From local workstation performance to multi-cluster Kubernetes reliability, see how engineers maintain continuous uptime.
            </p>
          </div>

          {/* Trust Score Card */}
          <div className="flex items-center space-x-4 p-5 rounded-2xl bg-slate-900/80 border border-white/[0.08] shrink-0 font-mono">
            <div>
              <div className="flex items-center space-x-1 text-[#00ff88] mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-xs text-slate-400">SOC2 Type II • ISO 27001 Certified</div>
            </div>
            <div className="border-l border-white/[0.1] pl-4 text-left">
              <span className="text-2xl font-bold text-white">4.98</span>
              <span className="text-xs text-slate-400">/5.0 Audit Score</span>
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl p-7 border border-white/[0.06] hover:border-[#00ff88]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-1 text-[#00ff88]">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{rev.date}</span>
                </div>

                <h3 className="text-base font-bold text-white mb-2 leading-snug">{rev.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-6">"{rev.body}"</p>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{rev.author}</div>
                  <div className="text-[11px] text-slate-400">{rev.role}</div>
                </div>
                {rev.verified && (
                  <span className="flex items-center text-[10px] font-mono text-[#00ff88] px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

