import React from 'react';
import { Shield, Activity, MessageSquare, Terminal, Heart, ArrowUp, Code2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#030508] border-t border-white/[0.08] pt-24 pb-12 overflow-hidden text-slate-400">
      {/* Background ambient iridescent glows like in video 01:33-01:35 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[250px] bg-gradient-to-b from-[#00ff88]/10 via-[#00e5ff]/5 to-transparent rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Kinetic CTA Header like in video 01:34-01:37 */}
        <div className="text-center mb-20">
          <div className="text-5xl sm:text-7xl lg:text-8xl font-black text-white/[0.12] tracking-tighter uppercase select-none mb-4">
            LET'S TALK RELIABILITY
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Join the Self-Healing Movement
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed">
            Connect with DevOps, SREs, and systems engineers building autonomous resilience into distributed applications and personal workstations.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-slate-900 border border-white/10 hover:border-[#00ff88]/50 text-white font-mono text-xs flex items-center space-x-2 transition-all shadow-lg"
            >
              <Code2 className="w-4 h-4 text-[#00ff88]" />
              <span>Explore GitHub Repository</span>
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-[#5865F2] hover:bg-[#4752c4] text-white font-mono text-xs font-semibold flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(88,101,242,0.3)]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Join SRE Community Discord</span>
            </a>
          </div>
        </div>

        {/* Footer Navigation Columns like in video 01:38-01:39 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-16 border-b border-white/[0.06] text-xs">
          <div>
            <div className="flex items-center space-x-2 mb-4 text-white font-bold text-sm">
              <div className="w-6 h-6 rounded-lg bg-[#00ff88]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88] font-mono text-xs">
                R:
              </div>
              <span>Outlaw AI</span>
            </div>
            <p className="text-slate-500 leading-relaxed mb-4">
              Autonomous self-healing, smart cache detection, and failure prediction for hybrid stacks.
            </p>
            <div className="flex items-center space-x-2 text-[11px] font-mono text-[#00ff88]">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span>Telemetry Node: Active</span>
            </div>
          </div>

          <div>
            <div className="font-mono text-white font-semibold uppercase tracking-wider mb-4">Modules</div>
            <ul className="space-y-2.5">
              <li><a href="#how-it-works" className="hover:text-[#00ff88] transition-colors">How It Works</a></li>
              <li><a href="#scenarios" className="hover:text-[#00ff88] transition-colors">7 Failure Scenarios</a></li>
              <li><a href="#capabilities" className="hover:text-[#00ff88] transition-colors">Local Device Agent</a></li>
              <li><a href="#capabilities" className="hover:text-[#00ff88] transition-colors">What-If Simulator</a></li>
              <li><a href="#capabilities" className="hover:text-[#00ff88] transition-colors">Dependency Graph</a></li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-white font-semibold uppercase tracking-wider mb-4">Safety & Policies</div>
            <ul className="space-y-2.5">
              <li><a href="#faq" className="hover:text-[#00ff88] transition-colors">Allowlist Architecture</a></li>
              <li><a href="#faq" className="hover:text-[#00ff88] transition-colors">Zero Silent Deletion</a></li>
              <li><a href="#faq" className="hover:text-[#00ff88] transition-colors">Post-Action Verification</a></li>
              <li><a href="#faq" className="hover:text-[#00ff88] transition-colors">Automatic Rollback Guard</a></li>
              <li><a href="#faq" className="hover:text-[#00ff88] transition-colors">Least-Privilege Security</a></li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-white font-semibold uppercase tracking-wider mb-4">Architecture RFC</div>
            <ul className="space-y-2.5">
              <li><span className="text-slate-400">FastAPI Orchestrator</span></li>
              <li><span className="text-slate-400">psutil Device Agent</span></li>
              <li><span className="text-slate-400">Isolation Forest ML</span></li>
              <li><span className="text-slate-400">NetworkX Blast Radius</span></li>
              <li><span className="text-slate-400">Kubernetes Pod Routing</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal / Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-mono">
          <div>
            &copy; 2026 Outlaw AI Systems Inc. Built for mission-critical uptime & safe host optimization.
          </div>

          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Allowlist</span>
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1 text-[#00ff88] hover:underline cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

