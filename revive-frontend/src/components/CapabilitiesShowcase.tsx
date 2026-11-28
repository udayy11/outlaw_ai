import React, { useState } from 'react';
import { HardDrive, Server, GitFork, Cpu, ShieldCheck, ArrowRight, Activity, Terminal, Check } from 'lucide-react';

interface CapabilitiesProps {
  onOpenCommandCenter: (tab?: string) => void;
}

export const CapabilitiesShowcase: React.FC<CapabilitiesProps> = ({ onOpenCommandCenter }) => {
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);

  const modules = [
    {
      id: 'device-agent',
      tag: 'Module 01',
      title: 'Local Device Agent & Safe Cache',
      subtitle: 'Lightweight Host Telemetry via psutil',
      tabKey: 'cache',
      description: 'Runs as a permission-limited process on your workstation. Tracks CPU, RAM, disk pressure, and high-resource processes. Scans allowlisted cache locations without touching sensitive browser sessions or databases.',
      specs: [
        'Zero administrator privileges required for routine monitoring',
        'Strict Allowlist: Never touches SAM, keychain, or active DB files',
        'Dry-Run Default: Requires explicit user consent before purging',
        'Verified Reclaim: Measures actual freed bytes post-cleanup',
      ],
      stats: '4.45GB Reclaimable • 0 Silent Drops',
      icon: HardDrive,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    },
    {
      id: 'microservices',
      tag: 'Module 02',
      title: 'Microservices Triad Sandbox',
      subtitle: 'Order • Payment • Inventory Services',
      tabKey: 'scenarios',
      description: 'A connected three-service architecture designed to validate failure prediction, inter-service cascading impact, and Kubernetes readiness/service routing without endangering production clusters.',
      specs: [
        'Order Service: Handles cart checkout & incoming webhooks',
        'Payment Gateway: Authorizes transactions with replica failover',
        'Inventory DB: Tracks live stock handles & connection pools',
        'Simulated fault injections: latency, 500 errors, pod crashes, memory leaks',
      ],
      stats: '3 Services • 9 Connected Replicas',
      icon: Server,
      color: 'from-[#00ff88]/20 to-cyan-500/10 border-[#00ff88]/30 text-[#00ff88]',
    },
    {
      id: 'dependency-graph',
      tag: 'Module 03',
      title: 'Service Dependency & Blast Radius',
      subtitle: 'NetworkX Directed Graph Impact Modeling',
      tabKey: 'graph',
      description: 'Calculates the real downstream blast radius when an upstream dependency degrades. Prevents blind assumptions: if Payment slows down, Order is flagged for circuit breaking, while Inventory remains isolated.',
      specs: [
        'Real-time dependency edge traversal with NetworkX algorithms',
        'Cascading risk scoring (0.0 to 1.0) for every dependent node',
        'Automatic circuit breaker triggers to prevent thread starvation',
        'Live visual topology with health status indicators',
      ],
      stats: 'Directed Acyclic Graph • Sub-millisecond Impact Path',
      icon: GitFork,
      color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-[#00e5ff]',
    },
    {
      id: 'what-if',
      tag: 'Module 04',
      title: 'What-If Simulation Engine',
      subtitle: 'Non-Destructive Graph Hypothesis Testing',
      tabKey: 'whatif',
      description: 'Unlike fault injection which modifies live containers, What-If Simulation modifies mathematical graph state to preview downstream failure consequences without disrupting active user traffic.',
      specs: [
        'Hypothetical outage testing for zero-downtime chaos planning',
        'Estimates request timeout cascade and revenue risk',
        'Tests redundancy policies before unexpected peak traffic events',
        'Completely separated from live Kubernetes cluster execution',
      ],
      stats: 'Zero Production Disruption • 100% Math Model',
      icon: Cpu,
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
    },
    {
      id: 'root-cause',
      tag: 'Module 05',
      title: 'AI Incident Report & Root Cause',
      subtitle: 'Evidence-Backed Anomaly Synthesis',
      tabKey: 'history',
      description: 'Correlates Prometheus metrics, OpenTelemetry traces, and host logs into transparent, human-readable explanations. Every diagnosis cites concrete evidence and states model confidence rather than unverified certainty.',
      specs: [
        'Isolation Forest anomaly detection on latency & error vectors',
        'Trace span correlation isolates specific malfunctioning endpoints',
        'Transparent confidence scores (e.g. 94% confidence with 3 signals)',
        'Immutable incident history with verified post-healing outcomes',
      ],
      stats: 'Evidence First • Zero Black-Box Hallucinations',
      icon: ShieldCheck,
      color: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
    },
  ];

  return (
    <section id="capabilities" className="py-24 bg-[#06080d] relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <Activity className="w-3.5 h-3.5" />
            <span>Modular Command Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Integrated Command Modules
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            A cohesive suite of specialized modules uniting personal workstation optimization with enterprise microservice resiliency.
          </p>
        </div>

        {/* Horizontal Module Selector Tabs like in video 00:36-00:43 */}
        <div className="flex space-x-3 overflow-x-auto pb-4 mb-8 scrollbar-thin">
          {modules.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => setActiveModuleIndex(idx)}
              className={`flex-shrink-0 px-5 py-3 rounded-2xl border text-left transition-all duration-300 font-mono text-xs ${
                activeModuleIndex === idx
                  ? 'bg-slate-900 border-[#00ff88] text-white shadow-[0_0_20px_rgba(0,255,136,0.2)]'
                  : 'bg-slate-950/60 border-white/[0.06] text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <div className="text-[10px] text-slate-500 uppercase">{m.tag}</div>
              <div className="font-bold text-sm tracking-wide mt-0.5">{m.title}</div>
            </button>
          ))}
        </div>

        {/* Selected Module Detail Card */}
        {(() => {
          const mod = modules[activeModuleIndex];
          const Icon = mod.icon;
          return (
            <div className="glass-panel rounded-3xl p-8 lg:p-12 border border-white/[0.08] relative overflow-hidden shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00ff88]/20 to-[#00e5ff]/10 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono text-[#00ff88] font-bold">{mod.tag}</span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white">{mod.title}</h3>
                      <p className="text-xs font-mono text-slate-400">{mod.subtitle}</p>
                    </div>
                  </div>

                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    {mod.description}
                  </p>

                  <div className="space-y-3 pt-2">
                    {mod.specs.map((spec, sIdx) => (
                      <div key={sIdx} className="flex items-start space-x-3 text-xs sm:text-sm text-slate-300">
                        <Check className="w-4 h-4 text-[#00ff88] shrink-0 mt-0.5" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => onOpenCommandCenter(mod.tabKey)}
                      className="px-6 py-3 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-[#00ff88] text-slate-950 hover:bg-[#32ff9d] transition-all flex items-center space-x-2 shadow-[0_0_20px_rgba(0,255,136,0.3)]"
                    >
                      <span>Open {mod.title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-mono text-slate-400">{mod.stats}</span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl p-6 bg-slate-950/90 border border-white/[0.08] font-mono text-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-slate-400">
                      <span className="flex items-center space-x-2">
                        <Terminal className="w-3.5 h-3.5 text-[#00ff88]" />
                        <span>Module Telemetry Spec</span>
                      </span>
                      <span className="text-[#00ff88] text-[10px]">ENFORCED</span>
                    </div>

                    <div className="space-y-2 text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Execution Runtime:</span>
                        <span className="text-white">Python 3.11+ / FastAPI</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Host Integration:</span>
                        <span className="text-white">psutil (Least Privilege)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cluster Remediation:</span>
                        <span className="text-white">Kubernetes REST API</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Audit Storage:</span>
                        <span className="text-white">PostgreSQL + SHA-256</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Anomaly Engine:</span>
                        <span className="text-[#00ff88]">scikit-learn IsolationForest</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.06] text-[11px] text-slate-400">
                      <span className="text-[#00ff88] font-bold">Safety Constraint: </span>
                      Monitored target services remain completely operational if Outlaw AI goes offline.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
};

