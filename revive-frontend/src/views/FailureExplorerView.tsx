import React, { useState } from 'react';
import {
  Cpu, Activity, HardDrive, Zap, Server, ChevronRight, ChevronDown,
  AlertTriangle, ShieldCheck, Play, CheckCircle2, RotateCcw, ArrowRight, CornerDownRight
} from 'lucide-react';
import { CORE_FAILURE_SCENARIOS } from '../data/mockData';
import { FailureScenario } from '../types';

interface FailureCategory {
  id: string;
  name: string;
  tag: string;
  icon: React.ElementType;
  color: string;
  description: string;
  scenarios: {
    id: string;
    scenarioRefId?: number;
    title: string;
    subtext: string;
    problem: string;
    cause: string;
    impact: string;
    evidence: string;
    recommendedAction: string;
    allowlistedActionId: string;
    beforeMetric: { label: string; badValue: string; goodValue: string };
  }[];
}

interface FailureExplorerProps {
  onRunVisibleHealing: (scenarioData: any) => Promise<void> | void;
}

export const FailureExplorerView: React.FC<FailureExplorerProps> = ({ onRunVisibleHealing }) => {
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>('cpu');
  const [selectedSubProblemId, setSelectedSubProblemId] = useState<string>('cpu-overload');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);

  const categories: FailureCategory[] = [
    {
      id: 'cpu',
      name: 'CPU & Processing',
      tag: 'Compute Saturation',
      icon: Cpu,
      color: '#00ff88',
      description: 'Host thread pools, batch queue saturation, and CPU execution limits.',
      scenarios: [
        {
          id: 'cpu-overload',
          scenarioRefId: 4,
          title: 'High CPU Saturation (Scenario #4)',
          subtext: 'Unindexed batch queries saturating execution threads.',
          problem: 'Sustained Processing Saturation',
          cause: 'Order processing CPU consumption reached 98.4% due to unindexed database batch tasks.',
          impact: 'Thread pool starvation, 450ms event loop delay, and queuing of incoming checkout webhooks.',
          evidence: 'Prometheus host telemetry: CPU sustained > 95% for 90s; core temperature elevated.',
          recommendedAction: 'Apply policy-approved HPA scale-out (+2 pods) and throttle non-critical background jobs.',
          allowlistedActionId: 'ACT-K8S-HPA-SCALE',
          beforeMetric: { label: 'CPU Load', badValue: '98.4%', goodValue: '42.0%' },
        },
        {
          id: 'cpu-spikes',
          title: 'Runaway Background Task',
          subtext: 'Single rogue worker spinning 100% of a core.',
          problem: 'Single-Thread Execution Lock',
          cause: 'Infinite retry loop in background webhook dispatcher.',
          impact: 'Core thermal throttling and UI stuttering.',
          evidence: 'Process PID 4920 commanding 100% of Core 3 continuously.',
          recommendedAction: 'Yield thread lock and engage exponential retry backoff with jitter.',
          allowlistedActionId: 'ACT-THREAD-YIELD',
          beforeMetric: { label: 'Core 3 CPU', badValue: '100%', goodValue: '14%' },
        },
      ],
    },
    {
      id: 'memory',
      name: 'Memory & RAM',
      tag: 'Leak & Allocation',
      icon: Activity,
      color: '#00e5ff',
      description: 'Unreleased buffer handles, heap exhaustion, and out-of-memory risks.',
      scenarios: [
        {
          id: 'memory-leak',
          scenarioRefId: 5,
          title: 'Memory Leak & OOM Hazard (Scenario #5)',
          subtext: 'Inventory DB retaining stale database connection descriptors.',
          problem: 'Monotonic Heap Growth',
          cause: 'Inventory caching map retains abandoned transaction handles, leaking ~45MB/min.',
          impact: 'Major GC pause frequency increases 400%; imminent OOMKilled crash within 8 minutes.',
          evidence: 'Resident memory climbed from 580 MB to 1,920 MB monotonically.',
          recommendedAction: 'Perform rolling graceful recycle of Inventory replica with pre-warmed standby.',
          allowlistedActionId: 'ACT-K8S-ROLLING-CYCLE',
          beforeMetric: { label: 'Heap Memory', badValue: '1,920 MB', goodValue: '580 MB' },
        },
      ],
    },
    {
      id: 'disk',
      name: 'Disk & Storage',
      tag: 'Capacity & Cache',
      icon: HardDrive,
      color: '#a855f7',
      description: 'Temporary file accumulation, crash dumps, and low volume headroom.',
      scenarios: [
        {
          id: 'disk-temp-cache',
          title: 'Temporary Build & Package Cache Saturation',
          subtext: 'Uncleaned npm and pip download staging artifacts exceeding safe headroom.',
          problem: 'Primary Volume Headroom Pressure',
          cause: 'Accumulated 3.18 GB of stale build artifacts and compiler staging archives.',
          impact: 'Disk C: free space dropped below 15% safety watermark, threatening OS write buffering.',
          evidence: 'Directory scan identified 27,756 unneeded files in allowlisted AppData paths.',
          recommendedAction: 'Execute dry-run verified purge of allowlisted temporary build folders.',
          allowlistedActionId: 'ACT-CACHE-ALLOWLIST-PURGE',
          beforeMetric: { label: 'Disk Headroom', badValue: '14% Free', goodValue: '34% Free' },
        },
      ],
    },
    {
      id: 'network',
      name: 'Network & Connectivity',
      tag: 'TCP & Latency',
      icon: Zap,
      color: '#38bdf8',
      description: 'Socket timeouts, packet loss, and inter-service handshake failures.',
      scenarios: [
        {
          id: 'network-timeout',
          scenarioRefId: 6,
          title: 'Connection Timeout Spike (Scenario #6)',
          subtext: 'Order-to-Payment TCP handshake drops packets under synthetic latency.',
          problem: 'Inter-Service Socket Timeout',
          cause: 'SYN flood buffer overflow causing ETIMEDOUT exceptions between Order and Payment.',
          impact: 'Order thread exhaustion as retries pile up in unbuffered wait queues.',
          evidence: 'OpenTelemetry trace analyzer reports 100% socket failure on Order → Payment path.',
          recommendedAction: 'Apply bounded exponential backoff with jitter and trigger circuit breaker token.',
          allowlistedActionId: 'ACT-NET-CIRCUIT-BREAK',
          beforeMetric: { label: 'Socket Failures', badValue: '100% Loss', goodValue: '0.0% Loss' },
        },
      ],
    },
    {
      id: 'services',
      name: 'Services & Applications',
      tag: 'Microservice Reliability',
      icon: Server,
      color: '#f59e0b',
      description: 'Cascading latency surges, HTTP 500 bursts, pod crashes, and traffic flash crowds.',
      scenarios: [
        {
          id: 'payment-latency',
          scenarioRefId: 1,
          title: 'High API Latency Surge (Scenario #1)',
          subtext: 'Payment gateway settlement API elevates from 85ms to 2,450ms.',
          problem: 'Third-Party Settlement Latency Spike',
          cause: 'External payment partner gateway queue backlog slowing response threads.',
          impact: 'Order service requests block waiting for authorizations, risking checkout queue timeouts.',
          evidence: 'Prometheus P99 response time: 2,450ms. Anomaly detector score: 0.94.',
          recommendedAction: 'Shift incoming traffic from degraded replica to warm standby replica; circuit break retries.',
          allowlistedActionId: 'ACT-K8S-REPLICA-ISOLATE',
          beforeMetric: { label: 'P99 Latency', badValue: '2,450 ms', goodValue: '82 ms' },
        },
        {
          id: 'http-500-spike',
          scenarioRefId: 2,
          title: 'HTTP 500 Error Spike (Scenario #2)',
          subtext: 'Internal server errors jump to 24.8% due to token desync.',
          problem: 'Internal Server Error Burst',
          cause: 'Payment gateway tokenized credential desync causing transactional rejects.',
          impact: '24.8% of user transactions aborting, causing high customer rollback rates.',
          evidence: '500 error count spikes to 420 req/min on payment endpoint.',
          recommendedAction: 'Quarantine malfunctioning pod instance and engage fallback token authorization.',
          allowlistedActionId: 'ACT-K8S-CANARY-DRAIN',
          beforeMetric: { label: 'Error Rate', badValue: '24.8%', goodValue: '0.04%' },
        },
        {
          id: 'instance-crash',
          scenarioRefId: 3,
          title: 'Service Instance Crash (Scenario #3)',
          subtext: 'Inventory replica-1 stops responding due to hardware fault.',
          problem: 'Pod Sudden Termination / Crash',
          cause: 'Hardware host fault triggered SIGSEGV on Inventory container replica-1.',
          impact: 'Warehouse inventory allocation requests failing over port 8082.',
          evidence: 'Kubernetes readiness probe returned connection refused.',
          recommendedAction: 'Trigger self-healing pod restart with topology spread constraint.',
          allowlistedActionId: 'ACT-K8S-RESTART-POD',
          beforeMetric: { label: 'Inventory Replicas', badValue: '1/2 Active', goodValue: '2/2 Active' },
        },
        {
          id: 'traffic-spike',
          scenarioRefId: 7,
          title: 'Sudden Traffic Spike (Scenario #7)',
          subtext: 'Incoming requests surge 850% in 15 seconds.',
          problem: 'Flash Crowd Ingress Saturation',
          cause: 'Viral checkout promotion jumped QPS from 1,200 to 10,200 req/sec.',
          impact: 'Ingress thread starvation and 503 Service Unavailable errors.',
          evidence: 'Ingress traffic velocity anomaly detected; downstream saturation predicted.',
          recommendedAction: 'Deploy token-bucket rate limiting at ingress and trigger rapid HPA burst scaling.',
          allowlistedActionId: 'ACT-INGRESS-RATE-LIMIT',
          beforeMetric: { label: 'Ingress QPS', badValue: '10,200 /s', goodValue: '4,800 /s' },
        },
      ],
    },
  ];

  const currentCategory = categories.find(c => c.id === expandedCategoryId) || categories[0];
  const currentScenario =
    currentCategory.scenarios.find(s => s.id === selectedSubProblemId) || currentCategory.scenarios[0];

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Failure Explorer
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
          Consolidated system fault map. Expand categories to inspect branching problems, root causes, and safe fixes.
        </p>
      </div>

      {/* 1. Branching Tree Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Categories & Sub-Problems Tree */}
        <div className="lg:col-span-5 space-y-3 font-mono text-xs">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isExpanded = expandedCategoryId === cat.id;

            return (
              <div
                key={cat.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isExpanded
                    ? 'bg-slate-900/90 border-white/20 shadow-xl'
                    : 'bg-slate-950/60 border-white/[0.06] hover:border-white/15'
                }`}
              >
                {/* Parent Category Header */}
                <button
                  onClick={() => {
                    if (isExpanded) {
                      setExpandedCategoryId(null);
                    } else {
                      setExpandedCategoryId(cat.id);
                      setSelectedSubProblemId(cat.scenarios[0].id);
                    }
                  }}
                  className="w-full p-4 flex items-center justify-between text-left focus:outline-none"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${cat.color}15`,
                        color: cat.color,
                        border: `1px solid ${cat.color}35`,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-widest">{cat.tag}</div>
                      <h4 className="font-bold text-white font-sans text-sm">{cat.name}</h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-slate-400">
                      {cat.scenarios.length} {cat.scenarios.length === 1 ? 'issue' : 'issues'}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {/* Branching Sub-Problems List (when expanded) */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 space-y-1.5 border-t border-white/[0.04] animate-fadeIn">
                    {cat.scenarios.map((sc) => {
                      const isSelected = selectedSubProblemId === sc.id;
                      return (
                        <div
                          key={sc.id}
                          onClick={() => setSelectedSubProblemId(sc.id)}
                          className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate pr-2">
                            <CornerDownRight
                              className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#00ff88]' : 'text-slate-600'}`}
                            />
                            <span className="font-sans font-medium text-xs truncate">{sc.title}</span>
                          </div>
                          <span
                            className="text-[10px] font-mono px-2 py-0.5 rounded shrink-0"
                            style={{
                              backgroundColor: isSelected ? `${cat.color}20` : 'transparent',
                              color: isSelected ? cat.color : '#64748b',
                            }}
                          >
                            Inspect &rarr;
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Compact Diagnostic Panel (What is wrong? What causes it? Impact? Action?) */}
        <div className="lg:col-span-7">
          <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-white/[0.1] shadow-2xl relative space-y-6">
            
            {/* Top Problem Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#00ff88] font-bold">
                  Diagnostic Inspection
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white font-sans mt-0.5">
                  {currentScenario.problem}
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-900 border border-white/10 font-mono text-xs text-slate-300 w-fit">
                {currentCategory.name}
              </span>
            </div>

            {/* 4 Core Questions Breakdown (Section 2 Information Hierarchy) */}
            <div className="space-y-4 font-mono text-xs">
              
              {/* 1. What is causing it? */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.04]">
                <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">
                  1. Root Cause Analysis:
                </div>
                <p className="text-slate-200 font-sans text-xs sm:text-sm leading-relaxed">
                  {currentScenario.cause}
                </p>
              </div>

              {/* 2. What is affected? */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.04]">
                <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">
                  2. Downstream Impact:
                </div>
                <p className="text-slate-200 font-sans text-xs sm:text-sm leading-relaxed">
                  {currentScenario.impact}
                </p>
              </div>

              {/* 3. What is the evidence? */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.04]">
                <div className="text-[10px] uppercase text-[#00e5ff] font-bold mb-1">
                  3. Measured Telemetry Evidence:
                </div>
                <p className="text-slate-300 font-mono text-xs leading-relaxed">
                  {currentScenario.evidence}
                </p>
              </div>

              {/* 4. What can Outlaw AI do about it? */}
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-[#00ff88]/30 space-y-2">
                <div className="text-[10px] uppercase text-[#00ff88] font-bold flex items-center space-x-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>4. Allowlisted Recovery Action:</span>
                </div>
                <p className="text-slate-200 font-sans text-xs sm:text-sm leading-relaxed">
                  {currentScenario.recommendedAction}
                </p>
                <div className="text-[11px] text-[#00ff88] font-mono pt-1">
                  Policy ID: {currentScenario.allowlistedActionId}
                </div>
              </div>

            </div>

            {/* Expected Result & Run Visible Self-Healing Button */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="font-mono text-xs text-slate-400">
                <span>Expected Restoration: </span>
                <span className="text-red-400 line-through mr-2">{currentScenario.beforeMetric.badValue}</span>
                <span className="text-[#00ff88] font-bold">&rarr; {currentScenario.beforeMetric.goodValue}</span>
              </div>

              <div className="flex items-center space-x-3">
                {executionMessage && (
                  <span className="text-xs font-mono text-[#00ff88] animate-pulse">
                    {executionMessage}
                  </span>
                )}
                <button
                  onClick={async () => {
                    setIsExecuting(true);
                    setExecutionMessage("Injecting fault & executing policy...");
                    try {
                      await onRunVisibleHealing(currentScenario);
                      setExecutionMessage("Restoration verified! Check banner & Activity.");
                    } catch (err) {
                      console.error("Execution error:", err);
                      setExecutionMessage("Failed to execute healing.");
                    } finally {
                      setIsExecuting(false);
                      setTimeout(() => setExecutionMessage(null), 4000);
                    }
                  }}
                  disabled={isExecuting}
                  className="px-6 py-3 rounded-full font-mono text-xs font-bold uppercase tracking-wider bg-[#00ff88] hover:bg-[#32ff9d] text-slate-950 transition-all shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center justify-center space-x-2 shrink-0 group disabled:opacity-50 cursor-pointer"
                >
                  <Play className={`w-3.5 h-3.5 fill-current ${isExecuting ? 'animate-spin' : ''}`} />
                  <span>{isExecuting ? 'Executing...' : 'Simulate & Fix Safely'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

