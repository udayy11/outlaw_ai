import React, { useState } from 'react';
import { Radio, Activity, GitBranch, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Play, Server, Terminal } from 'lucide-react';

interface HowItWorksProps {
  onOpenCommandCenter: (tab?: string) => void;
}

export const HowItWorksPipeline: React.FC<HowItWorksProps> = ({ onOpenCommandCenter }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      num: 'STEP 01',
      title: 'Telemetry Ingestion & Anomaly Detection',
      tag: 'Continuous Telemetry',
      summary: 'Collect host metrics via psutil and microservice telemetry via Prometheus & OpenTelemetry.',
      details: [
        'Isolation Forest flags non-conforming distributions without black-box hallucination.',
        'Distinguishes raw observed symptoms (CPU spikes, memory climb) from verified root causes.',
        'Zero false alarm dampening: adaptive baseline thresholding filters normal traffic waves.',
      ],
      codeSnippet: `// Python Anomaly Engine
detector = IsolationForest(contamination=0.01, random_state=42)
anomalies = detector.fit_predict(telemetry_stream)
if anomaly_score > POLICY_WATERMARK:
    trigger_evidence_collector(service_id="payment-gateway")`,
      badge: 'psutil + Prometheus + Scikit-Learn',
      highlightColor: 'from-[#00ff88]/20 to-transparent border-[#00ff88]/40 text-[#00ff88]',
    },
    {
      num: 'STEP 02',
      title: 'Cascading Blast Radius & Root Cause Correlation',
      tag: 'Impact Graphing',
      summary: 'NetworkX dependency graph calculates theoretical blast radius across downstream services.',
      details: [
        'Traces request paths: Payment degradation marks dependent Order Service as high-risk.',
        'What-If Simulator estimates cascading outage probabilities without disrupting live traffic.',
        'Correlates spans, error rates, and host telemetry into an evidence-backed incident report.',
      ],
      codeSnippet: `# NetworkX Blast Radius Evaluator
G = nx.DiGraph()
G.add_edge("order-service", "payment-service")
G.add_edge("order-service", "inventory-service")
blast_radius = list(nx.ancestors(G, "payment-service"))
# Result: ['order-service'] marked for circuit-breaking`,
      badge: 'NetworkX Graph + OpenTelemetry Tracing',
      highlightColor: 'from-[#00e5ff]/20 to-transparent border-[#00e5ff]/40 text-[#00e5ff]',
    },
    {
      num: 'STEP 03',
      title: 'Policy-Gated Safe Recovery & Verification',
      tag: 'Zero-Risk Healing',
      summary: 'Propose or execute only allowlisted actions with cryptographic audit logging and health verification.',
      details: [
        'Strict Allowlist: shifts traffic away from unhealthy replicas; purges only cataloged safe caches.',
        'Never silently deletes credentials, browser logins, or operating system structures.',
        'Post-action verification probe confirms latency recovery; triggers instant rollback if unverified.',
      ],
      codeSnippet: `# Recovery Controller Verification
if policy.is_approved(action_id="ACT-K8S-REPLICA-ISOLATE"):
    k8s_api.isolate_replica("payment-88x2")
    verified = await verify_health_probe("payment-gateway", timeout=30)
    if not verified:
        k8s_api.rollback_action()`,
      badge: 'Kubernetes API + Safe Policy Engine',
      highlightColor: 'from-emerald-400/20 to-transparent border-emerald-400/40 text-emerald-400',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#07090e] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <Radio className="w-3.5 h-3.5" />
            <span>Deterministic Reliability Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            How Outlaw AI Heals Systems
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            From subtle anomaly detection to policy-gated safe recovery and cryptographic verification. Never blind, never destructive.
          </p>
        </div>

        {/* Step Selector Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {steps.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setActiveStep(idx)}
              className={`text-left p-6 rounded-2xl transition-all duration-300 relative border ${
                activeStep === idx
                  ? 'glass-card border-[#00ff88] shadow-[0_0_30px_rgba(0,255,136,0.15)] bg-slate-900/90'
                  : 'bg-slate-900/40 border-white/[0.06] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs font-mono font-bold tracking-wider ${activeStep === idx ? 'text-[#00ff88]' : 'text-slate-500'}`}>
                  {step.num}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {step.tag}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{step.summary}</p>
              {activeStep === idx && (
                <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-[#00ff88] shadow-[0_0_10px_#00ff88]" />
              )}
            </button>
          ))}
        </div>

        {/* Active Step Deep-Dive Card */}
        <div className="glass-panel rounded-3xl p-8 lg:p-12 border border-white/[0.08] relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left column: Explanations */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-block px-3 py-1 rounded-full bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-300">
                {steps[activeStep].badge}
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                {steps[activeStep].title}
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {steps[activeStep].summary}
              </p>

              <div className="space-y-3 pt-2">
                {steps[activeStep].details.map((detail, dIdx) => (
                  <div key={dIdx} className="flex items-start space-x-3 text-xs sm:text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#00ff88] shrink-0 mt-0.5" />
                    <span>{detail}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex items-center space-x-4">
                <button
                  onClick={() => onOpenCommandCenter(activeStep === 0 ? 'scenarios' : activeStep === 1 ? 'graph' : 'overview')}
                  className="px-6 py-3 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-[#00ff88] text-slate-950 hover:bg-[#32ff9d] transition-all flex items-center space-x-2 shadow-[0_0_20px_rgba(0,255,136,0.25)]"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Test in Interactive Console</span>
                </button>
              </div>
            </div>

            {/* Right column: Interactive Code / Execution Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#030508] border border-white/[0.08] shadow-2xl overflow-hidden font-mono text-xs">
                {/* Terminal Titlebar */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-white/[0.06]">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-[#00ff88]/80" />
                    <span className="text-[11px] text-slate-400 ml-2">revive-orchestrator.py</span>
                  </div>
                  <span className="text-[10px] text-[#00ff88] px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                    Active Pipeline
                  </span>
                </div>

                {/* Code Content */}
                <div className="p-5 text-slate-300 overflow-x-auto leading-relaxed whitespace-pre">
                  {steps[activeStep].codeSnippet}
                </div>

                {/* Simulated Terminal Status Footer */}
                <div className="px-4 py-2.5 bg-slate-950/90 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-3 h-3 text-[#00ff88]" />
                    <span>Telemetry stream: 120 samples/sec</span>
                  </div>
                  <span className="text-[#00ff88]">Status: PASS (0 Errors)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

