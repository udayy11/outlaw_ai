import React, { useState } from 'react';
import {
  Shield, ShieldAlert, Cpu, HardDrive, Activity, Zap, CheckCircle2,
  Lock, AlertTriangle, Sliders, ToggleLeft, ToggleRight, Clock, HelpCircle,
  ChevronDown, ChevronUp, RefreshCw, FileText
} from 'lucide-react';

export interface SafetyRule {
  id: string;
  category: 'cpu' | 'memory' | 'disk' | 'network' | 'services';
  name: string;
  triggerCondition: string;
  sustainedDuration: string;
  thresholdValue: string;
  actionTaken: string;
  mode: 'automatic' | 'approval_required' | 'guarded';
  enabled: boolean;
  lastTriggered: string | null;
  invariantSafety: string;
}

export const INITIAL_SAFETY_RULES: SafetyRule[] = [
  {
    id: 'rule-cpu-sustained',
    category: 'cpu',
    name: 'Sustained High CPU Saturation',
    triggerCondition: 'CPU Utilization exceeds threshold',
    sustainedDuration: '> 60 seconds (anti-flapping window)',
    thresholdValue: '85.0%',
    actionTaken: 'Flag rogue process, lower process priority nice level, and prompt operator',
    mode: 'approval_required',
    enabled: true,
    lastTriggered: '14 minutes ago (PID 4920 flagged)',
    invariantSafety: 'Never kills user applications without explicit cryptographic confirmation.',
  },
  {
    id: 'rule-cpu-starvation',
    category: 'cpu',
    name: 'Thread Starvation & Pool Saturation',
    triggerCondition: 'Worker queue depth > 500 tasks',
    sustainedDuration: '> 30 seconds',
    thresholdValue: '95% thread pool',
    actionTaken: 'Trigger dynamic worker scale-out (+2 workers) or apply backpressure rate-limiting',
    mode: 'automatic',
    enabled: true,
    lastTriggered: null,
    invariantSafety: 'Maximum worker cap locked at 16 threads to avoid CPU thrashing.',
  },
  {
    id: 'rule-mem-exhaustion',
    category: 'memory',
    name: 'Physical RAM Exhaustion Warning',
    triggerCondition: 'System Memory pressure enters critical zone',
    sustainedDuration: '> 45 seconds',
    thresholdValue: '85.0%',
    actionTaken: 'Invoke runtime GC sweep, drop transient page caches, flush idle buffers',
    mode: 'automatic',
    enabled: true,
    lastTriggered: 'Yesterday at 18:22:10',
    invariantSafety: 'Guaranteed zero loss of uncommitted dirty database writes.',
  },
  {
    id: 'rule-mem-leak',
    category: 'memory',
    name: 'Monotonic Memory Leak Detection',
    triggerCondition: 'Resident set size increases monotonically > 200MB/min with 0 deallocations',
    sustainedDuration: '> 5 continuous minutes',
    thresholdValue: 'Monotonic delta',
    actionTaken: 'Trigger graceful rolling restart with HTTP connection drain timeout',
    mode: 'approval_required',
    enabled: true,
    lastTriggered: null,
    invariantSafety: 'Requires active drain of in-flight client connections (30s timeout).',
  },
  {
    id: 'rule-disk-cache',
    category: 'disk',
    name: 'Safe Cache & Build Artifact Accumulation',
    triggerCondition: 'Cataloged allowlisted temporary files exceed quota',
    sustainedDuration: 'Daily audit check',
    thresholdValue: '> 1.5 GB in approved paths',
    actionTaken: 'Compile dry-run inventory and request guarded deletion confirmation',
    mode: 'guarded',
    enabled: true,
    lastTriggered: 'Just now (3.2 GB cataloged)',
    invariantSafety: 'Strict path whitelist (%TEMP%, pip, npm cache). Root & source dirs forbidden.',
  },
  {
    id: 'rule-disk-headroom',
    category: 'disk',
    name: 'Volume C: Free Headroom Margin',
    triggerCondition: 'Usable storage drops below emergency safety reserve',
    sustainedDuration: '> 10 seconds',
    thresholdValue: '< 10.0% free volume',
    actionTaken: 'Compress archived logs older than 7 days, purge stale crash dumps',
    mode: 'approval_required',
    enabled: true,
    lastTriggered: null,
    invariantSafety: 'Preserves active log files and user data directories.',
  },
  {
    id: 'rule-net-latency',
    category: 'network',
    name: 'p95 Response Latency Degradation',
    triggerCondition: 'Upstream HTTP p95 latency exceeds SLO target',
    sustainedDuration: '> 15 seconds (3 scrape cycles)',
    thresholdValue: 'p95 > 800ms',
    actionTaken: 'Trip circuit breaker to degraded fallback cache, prevent cascading retry storms',
    mode: 'automatic',
    enabled: true,
    lastTriggered: '3 hours ago (Payment Gateway)',
    invariantSafety: 'Fallback cache strictly returns immutable read-only catalog state.',
  },
  {
    id: 'rule-service-health',
    category: 'services',
    name: 'Microservice Healthcheck Failure',
    triggerCondition: 'Synthetic probe HTTP /health endpoint returns 5xx or times out',
    sustainedDuration: '3 consecutive probes (15s)',
    thresholdValue: '3 failed probes',
    actionTaken: 'Route ingress traffic to redundant replica, initiate container health restart',
    mode: 'automatic',
    enabled: true,
    lastTriggered: 'Simulated in Lab',
    invariantSafety: 'Health checks verified on private docker network before traffic re-admittance.',
  },
];

export const AutomationSafetyRules: React.FC = () => {
  const [rules, setRules] = useState<SafetyRule[]>(INITIAL_SAFETY_RULES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>(null);

  const toggleRule = (id: string) => {
    setRules(prev =>
      prev.map(r => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const setRuleMode = (id: string, newMode: 'automatic' | 'approval_required' | 'guarded') => {
    setRules(prev =>
      prev.map(r => (r.id === id ? { ...r, mode: newMode } : r))
    );
  };

  const categories = [
    { id: 'all', label: 'All Rules' },
    { id: 'cpu', label: 'CPU & Compute', icon: Cpu },
    { id: 'memory', label: 'Memory & RAM', icon: Activity },
    { id: 'disk', label: 'Storage & Disk', icon: HardDrive },
    { id: 'network', label: 'Network & Sockets', icon: Zap },
    { id: 'services', label: 'Services & APIs', icon: Shield },
  ];

  const filteredRules = activeCategory === 'all'
    ? rules
    : rules.filter(r => r.category === activeCategory);

  const enabledCount = rules.filter(r => r.enabled).length;
  const autoCount = rules.filter(r => r.enabled && r.mode === 'automatic').length;
  const approvalCount = rules.filter(r => r.enabled && r.mode !== 'automatic').length;

  return (
    <div className="space-y-6">
      
      {/* Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-950/80 border border-white/[0.08] shadow-lg">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00ff88] uppercase tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Centralized Policy Engine</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            Automation & Safety Rules
          </h3>
          <p className="text-xs text-slate-400 font-sans mt-0.5 max-w-xl">
            Sustained threshold logic, bounded execution invariants, and human-in-the-loop recovery boundaries.
          </p>
        </div>

        {/* Stats Pills */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-center">
            <span className="text-slate-400 block text-[10px]">ACTIVE RULES</span>
            <span className="text-white font-bold">{enabledCount} / {rules.length}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-[#00ff88]/30 text-center">
            <span className="text-slate-400 block text-[10px]">AUTONOMOUS</span>
            <span className="text-[#00ff88] font-bold">{autoCount}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/40 border border-[#00e5ff]/30 text-center">
            <span className="text-slate-400 block text-[10px]">GUARDED APPROVAL</span>
            <span className="text-[#00e5ff] font-bold">{approvalCount}</span>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none font-sans text-xs">
        {categories.map(c => {
          const isSelected = activeCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-xl border transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                isSelected
                  ? 'bg-white/10 border-white/20 text-white font-semibold shadow-sm'
                  : 'bg-slate-900/60 border-white/[0.06] text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {c.icon && <c.icon className="w-3.5 h-3.5 text-slate-400" />}
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Rules Table / Cards */}
      <div className="space-y-3">
        {filteredRules.map((rule) => {
          const isExpanded = expandedRuleId === rule.id;
          return (
            <div
              key={rule.id}
              className={`glass-panel rounded-2xl border transition-all ${
                rule.enabled
                  ? 'border-white/[0.08] hover:border-white/20'
                  : 'border-white/[0.04] opacity-60 bg-slate-950/40'
              }`}
            >
              {/* Main Rule Header Row */}
              <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Left: Rule Name & Trigger */}
                <div className="flex items-start space-x-3.5">
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className="mt-0.5 text-slate-400 hover:text-white transition-colors"
                    title={rule.enabled ? 'Disable rule' : 'Enable rule'}
                  >
                    {rule.enabled ? (
                      <ToggleRight className="w-6 h-6 text-[#00ff88]" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-slate-600" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{rule.name}</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/[0.06] text-slate-400 border border-white/[0.08]">
                        {rule.category}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>Condition: <span className="text-slate-200">{rule.triggerCondition}</span></span>
                      <span>•</span>
                      <span>Threshold: <span className="text-[#00ff88]">{rule.thresholdValue}</span></span>
                      <span>•</span>
                      <span className="text-slate-500">Sustained: {rule.sustainedDuration}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Mode Selector & Expand Button */}
                <div className="flex items-center space-x-3 self-end md:self-center">
                  {/* Mode Badge / Selector */}
                  <select
                    value={rule.mode}
                    disabled={!rule.enabled}
                    onChange={(e) => setRuleMode(rule.id, e.target.value as any)}
                    className="text-xs font-mono rounded-lg px-2.5 py-1 bg-slate-900 border border-white/10 text-slate-300 focus:outline-none focus:border-[#00ff88] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <option value="automatic">Auto Self-Heal</option>
                    <option value="approval_required">Human Approval Required</option>
                    <option value="guarded">Guarded Execution</option>
                  </select>

                  <button
                    onClick={() => setExpandedRuleId(isExpanded ? null : rule.id)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 transition-colors"
                    title="View rule details and safety invariants"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expandable Technical Details & Safety Invariant */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-white/[0.06] bg-slate-950/50 space-y-3 font-mono text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase block mb-1">AUTOMATED REMEDIATION ACTION</span>
                      <p className="text-slate-300 font-sans">{rule.actionTaken}</p>
                    </div>

                    <div>
                      <span className="text-[#00ff88] text-[10px] uppercase block mb-1 flex items-center space-x-1">
                        <Lock className="w-3 h-3" />
                        <span>SAFETY INVARIANT GUARANTEE</span>
                      </span>
                      <p className="text-slate-300 font-sans">{rule.invariantSafety}</p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-white/[0.04]">
                    <span>Last Evaluated: <span className="text-slate-400">Continuous 1.0s telemetry cycle</span></span>
                    <span>Last Triggered: <span className={rule.lastTriggered ? 'text-amber-400' : 'text-slate-400'}>{rule.lastTriggered || 'Never (Nominal)'}</span></span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
