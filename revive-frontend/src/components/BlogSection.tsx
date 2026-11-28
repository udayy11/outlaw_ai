import React from 'react';
import { BookOpen, ArrowRight, Clock, Tag } from 'lucide-react';

export const BlogSection: React.FC = () => {
  const articles = [
    {
      title: 'Preventing Cascading Failures in Payment Gateways with Kubernetes',
      category: 'Cluster Resiliency',
      readTime: '6 min read',
      date: 'Nov 12, 2026',
      snippet: 'How to isolate misbehaving pod replicas using readiness gates and routing exclusion before downstream thread pools choke.',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'Smart Cache Pruning: Freeing 40GB Without Cold-Start Miss Storms',
      category: 'Device Optimization',
      readTime: '4 min read',
      date: 'Nov 08, 2026',
      snippet: 'Why wiping active browser HTTP caches slows down workstations, and how dry-run allowlists ensure only stale artifacts are purged.',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'Why Isolation Forests Beat Deep Learning for Real-Time Detection',
      category: 'AI Telemetry',
      readTime: '8 min read',
      date: 'Oct 29, 2026',
      snippet: 'Analyzing false positive rates across 10,000 synthetic microservice failure spikes: explainability, speed, and zero hallucination.',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <section className="py-24 bg-[#07090e] relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Engineering Insights</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Architecture & Research
            </h2>
          </div>
          <button className="text-xs font-mono text-[#00ff88] hover:underline flex items-center space-x-1">
            <span>View all engineering posts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((art, idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl overflow-hidden border border-white/[0.06] hover:border-[#00ff88]/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-950">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d111a] via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-slate-900/90 border border-white/10 text-[10px] font-mono text-[#00ff88]">
                    {art.category}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-400 mb-3">
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {art.readTime}
                    </span>
                    <span>•</span>
                    <span>{art.date}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3 group-hover:text-[#00ff88] transition-colors line-clamp-2">
                    {art.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {art.snippet}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#00ff88] group-hover:translate-x-1 transition-transform">
                  <span>Read full analysis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
