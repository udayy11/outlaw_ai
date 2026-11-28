import React, { useState, useEffect } from 'react';
import {
  Activity, Server, HardDrive, Cpu, AlertTriangle, ShieldCheck, Play, CheckCircle2,
  RefreshCw, RotateCcw, X, GitFork, ArrowRight, Zap, Trash2, Check, Lock, Terminal,
  ExternalLink, BarChart3, AlertOctagon, Layers, Sliders, Info
} from 'lucide-react';
import {
  Microservice, FailureScenario, CacheItem, IncidentRecord, ServiceStatus
} from '../types';
import {
  INITIAL_SERVICES, CORE_FAILURE_SCENARIOS, INITIAL_CACHE_ITEMS, INITIAL_INCIDENTS
} from '../data/mockData';

interface CommandCenterProps {
  initialTab?: string;
  selectedScenarioFromParent?: FailureScenario | null;
  onClose?: () => void;
  isModal?: boolean;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  initialTab = 'overview',
  selectedScenarioFromParent = null,
  onClose,
  isModal = false,
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  // Microservices state
  const [services, setServices] = useState<Microservice[]>(INITIAL_SERVICES);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('payment-service');

  // Device telemetry state
  const [hostCpu, setHostCpu] = useState<number>(38);
  const [hostRam, setHostRam] = useState<number>(64);
  const [hostDiskUsed, setHostDiskUsed] = useState<number>(342); // GB
  const totalHostDisk = 512; // GB

  // Cache items state
  const [cacheItems, setCacheItems] = useState<CacheItem[]>(INITIAL_CACHE_ITEMS);
  const [cacheCategoryFilter, setCacheCategoryFilter] = useState<'all' | 'safe' | 'review_required' | 'protected'>('all');
  const [isDryRun, setIsDryRun] = useState<boolean>(true);
  const [cleaningStatus, setCleaningStatus] = useState<'idle' | 'scanning' | 'cleaning' | 'verified'>('idle');
  const [freedDiskMb, setFreedDiskMb] = useState<number>(0);
  const [showApprovalModal, setShowApprovalModal] = useState<boolean>(false);

  // Fault injection / Self-Healing Demo state
  const [activeScenario, setActiveScenario] = useState<FailureScenario>(
    selectedScenarioFromParent || CORE_FAILURE_SCENARIOS[0]
  );
  const [demoState, setDemoState] = useState<'healthy' | 'injected' | 'diagnosed' | 'approved' | 'recovering' | 'verified'>('healthy');
  const [demoLogs, setDemoLogs] = useState<string[]>([
    '[INIT] Telemetry collectors active. Prometheus scrape interval: 1s',
    '[OK] Order Service healthy (3/3 replicas). Latency: 38ms',
    '[OK] Payment Gateway healthy (4/4 replicas). Latency: 85ms',
    '[OK] Inventory DB healthy (2/2 replicas). Latency: 22ms',
  ]);
  const [anomalyScore, setAnomalyScore] = useState<number>(0.04);

  // What-If Simulation state
  const [whatIfTarget, setWhatIfTarget] = useState<string>('payment-service');
  const [whatIfSeverity, setWhatIfSeverity] = useState<number>(80);

  // Incident audit history state
  const [incidents, setIncidents] = useState<IncidentRecord[]>(INITIAL_INCIDENTS);

  // Sync prop changes
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (selectedScenarioFromParent) {
      setActiveScenario(selectedScenarioFromParent);
      setActiveTab('scenarios');
    }
  }, [selectedScenarioFromParent]);

  // Handle Cache selection toggle
  const toggleCacheItem = (id: string) => {
    setCacheItems(prev =>
      prev.map(item => (item.id === id && item.category !== 'protected' ? { ...item, selected: !item.selected } : item))
    );
  };

  const selectedCacheSize = cacheItems
    .filter(item => item.selected && item.category !== 'protected')
    .reduce((acc, curr) => acc + curr.sizeMb, 0);

  // Execute Cache Cleanup
  const handleExecuteCacheCleanup = () => {
    setShowApprovalModal(false);
    setCleaningStatus('cleaning');

    setTimeout(() => {
      const removedSize = selectedCacheSize;
      setFreedDiskMb(removedSize);
      setCacheItems(prev =>
        prev.map(item => (item.selected && item.category !== 'protected' ? { ...item, sizeMb: 0, fileCount: 0, selected: false } : item))
      );
      setHostDiskUsed(prev => Math.max(100, prev - Math.round(removedSize / 1024)));
      setCleaningStatus('verified');

      // Add to incident audit history
      const newInc: IncidentRecord = {
        id: `INC-CACHE-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: 'Just now',
        scenarioName: 'Approved Cache Pruning',
        targetService: 'Local Device Host',
        detectedAnomaly: 'Disk consumption in allowlisted temp paths exceeded threshold',
        confidenceScore: 100,
        evidence: [
          `Cataloged ${removedSize}MB across allowlisted cache paths`,
          'Zero protected directories accessed',
        ],
        proposedAction: isDryRun ? 'Dry-Run Simulation' : 'Purge allowlisted temporary build and crashdump files',
        approvedBy: 'User Confirmation Modal',
        status: 'Verified Healthy',
        metricsBefore: { latency: 0, errorRate: 0 },
        metricsAfter: { latency: 0, errorRate: 0 },
        auditHash: `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)} (Freed: ${removedSize}MB)`,
      };
      setIncidents(prev => [newInc, ...prev]);
    }, 1500);
  };

  // Fault Injection Step 1: Inject
  const handleInjectFault = () => {
    setDemoState('injected');
    const target = activeScenario.target.toLowerCase().includes('payment')
      ? 'payment-service'
      : activeScenario.target.toLowerCase().includes('order')
      ? 'order-service'
      : 'inventory-service';

    setServices(prev =>
      prev.map(s => {
        if (s.id === target) {
          return {
            ...s,
            status: 'failing',
            latencyMs: activeScenario.triggerType === 'latency' ? 2450 : s.latencyMs,
            errorRatePercent: activeScenario.triggerType === '500_spike' ? 24.8 : s.errorRatePercent,
            cpuPercent: activeScenario.triggerType === 'cpu_overload' ? 98.4 : s.cpuPercent,
            memoryMb: activeScenario.triggerType === 'memory_leak' ? 1920 : s.memoryMb,
            healthyReplicas: activeScenario.triggerType === 'crash' ? s.totalReplicas - 1 : s.healthyReplicas,
          };
        }
        if (s.id === 'order-service' && target === 'payment-service') {
          return { ...s, status: 'degraded', latencyMs: 680, errorRatePercent: 4.2 };
        }
        return s;
      })
    );

    setAnomalyScore(0.96);
    setDemoLogs(prev => [
      `[FAULT INJECTED] Scenario: ${activeScenario.name} triggered on ${activeScenario.target}`,
      `[WARN] Prometheus metric threshold breached: ${activeScenario.symptoms[0]}`,
      `[ANOMALY] Isolation Forest flags abnormal signature. Anomaly score: 0.96`,
      ...prev,
    ]);

    // Automatically transition to diagnosed after 1.5s
    setTimeout(() => {
      setDemoState('diagnosed');
      setDemoLogs(prev => [
        `[ROOT CAUSE AI] Correlated OpenTelemetry spans with host metrics.`,
        `[EVIDENCE] ${activeScenario.expectedDetection}`,
        `[POLICY PROPOSAL] Allowlisted Action: ${activeScenario.allowlistedActionId}`,
        `[AUDIT] Awaiting operator authorization...`,
        ...prev,
      ]);
    }, 1500);
  };

  // Fault Injection Step 2: Authorize & Recover
  const handleAuthorizeRecovery = () => {
    setDemoState('recovering');
    setDemoLogs(prev => [
      `[AUTHORIZED] Operator approved recovery action: ${activeScenario.allowlistedActionId}`,
      `[EXECUTE] Kubernetes API: Quarantining unhealthy replica and shifting traffic...`,
      `[HEALTH CHECK] Dispatching synthetic verification probes...`,
      ...prev,
    ]);

    setTimeout(() => {
      setDemoState('verified');
      // Reset services to healthy
      setServices(prev =>
        prev.map(s => ({
          ...s,
          status: 'healthy',
          latencyMs: s.id === 'order-service' ? 38 : s.id === 'payment-service' ? 85 : 22,
          errorRatePercent: s.id === 'order-service' ? 0.05 : s.id === 'payment-service' ? 0.12 : 0.01,
          cpuPercent: s.id === 'order-service' ? 42 : s.id === 'payment-service' ? 36 : 28,
          memoryMb: s.id === 'order-service' ? 412 : s.id === 'payment-service' ? 320 : 580,
          healthyReplicas: s.totalReplicas,
        }))
      );
      setAnomalyScore(0.04);

      setDemoLogs(prev => [
        `[VERIFIED HEALTHY] Post-action health probe returned 200 OK.`,
        `[RESTORED] Latency returned to healthy baseline. Zero dropped transactions.`,
        `[AUDIT SEALED] SHA-256 Certificate generated and recorded to immutable ledger.`,
        ...prev,
      ]);

      // Add to incident history
      const newInc: IncidentRecord = {
        id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: 'Just now',
        scenarioName: activeScenario.name,
        targetService: `${activeScenario.target} Service`,
        detectedAnomaly: activeScenario.expectedDetection,
        confidenceScore: 98,
        evidence: activeScenario.symptoms,
        proposedAction: activeScenario.recommendedAction,
        approvedBy: 'Operator (One-Click)',
        status: 'Verified Healthy',
        metricsBefore: { latency: 2450, errorRate: 24.8 },
        metricsAfter: { latency: 85, errorRate: 0.12 },
        auditHash: `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)} (SHA-256 Verified)`,
      };
      setIncidents(prev => [newInc, ...prev]);
    }, 2000);
  };

  // Reset Demo
  const handleResetDemo = () => {
    setDemoState('healthy');
    setServices(INITIAL_SERVICES);
    setAnomalyScore(0.04);
    setDemoLogs(prev => [
      `[RESET] Testbed reset to healthy baseline state.`,
      ...prev,
    ]);
  };

  return (
    <div className={`bg-[#07090e] text-slate-100 ${isModal ? 'fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 lg:p-8 flex items-center justify-center bg-black/85 backdrop-blur-2xl' : 'py-16'}`}>
      <div className={`w-full max-w-7xl mx-auto rounded-3xl bg-[#090d16] border border-white/[0.08] shadow-2xl overflow-hidden flex flex-col ${isModal ? 'max-h-[92vh]' : 'min-h-[800px]'}`}>

        {/* Command Center Titlebar */}
        <div className="px-6 py-4 bg-slate-950/90 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88]">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base tracking-wide text-white">Outlaw AI COMMAND CENTER</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-[#00ff88] border border-[#00ff88]/30">LIVE RUNTIME</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">Host Telemetry & Kubernetes Self-Healing Controller</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-xs font-mono text-slate-400">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span>Node: k8s-us-east-4a</span>
            </div>
            {isModal && onClose && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="px-6 pt-3 bg-slate-950/60 border-b border-white/[0.06] flex space-x-2 overflow-x-auto scrollbar-none font-mono text-xs">
          {[
            { id: 'overview', label: '1. Live Overview', icon: Layers },
            { id: 'graph', label: '2. Dependency Graph', icon: GitFork },
            { id: 'whatif', label: '3. What-If Simulator', icon: Sliders },
            { id: 'cache', label: '4. Safe Cache Inspector', icon: HardDrive },
            { id: 'scenarios', label: '5. Fault & Healing Studio', icon: Play },
            { id: 'history', label: '6. Incident Audit History', icon: ShieldCheck },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl transition-all border-b-2 font-semibold ${
                  isActive
                    ? 'bg-[#0f172a] text-[#00ff88] border-[#00ff88] shadow-[0_-5px_15px_rgba(0,255,136,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#00ff88]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 lg:p-8 flex-1 overflow-y-auto">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Top Banner: Dual Target Architecture */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-300 gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-ping" />
                  <span>
                    <strong className="text-white">Dual Monitoring Invariant:</strong> Local workstation metrics (psutil) and remote Kubernetes microservices (Order, Payment, Inventory) are unified in this dashboard, keeping actions safely decoupled.
                  </span>
                </div>
                <div className="flex space-x-2 shrink-0">
                  <button onClick={() => setActiveTab('cache')} className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[#00e5ff] text-[11px]">
                    Scan Cache &rarr;
                  </button>
                  <button onClick={() => setActiveTab('scenarios')} className="px-3 py-1 rounded bg-[#00ff88]/20 hover:bg-[#00ff88]/30 text-[#00ff88] border border-[#00ff88]/30 text-[11px]">
                    Simulate &rarr;
                  </button>
                </div>
              </div>

              {/* Grid: Workstation Health + Microservice Status */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Local Device Agent (psutil) */}
                <div className="lg:col-span-5 rounded-2xl bg-slate-950/70 border border-white/[0.08] p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                    <div className="flex items-center space-x-2">
                      <HardDrive className="w-4 h-4 text-[#00e5ff]" />
                      <h3 className="font-bold text-sm text-white">Local Device Telemetry (psutil)</h3>
                    </div>
                    <span className="text-[10px] font-mono text-[#00e5ff] px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800">
                      Workstation Agent
                    </span>
                  </div>

                  {/* Resource Gauges */}
                  <div className="space-y-4 font-mono text-xs">
                    {/* CPU */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400">Host CPU Utilization:</span>
                        <span className="text-white font-bold">{hostCpu}% (Normal)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${hostCpu}%` }} />
                      </div>
                    </div>

                    {/* RAM */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400">Host Memory (RAM):</span>
                        <span className="text-white font-bold">{hostRam}% (10.2 GB / 16.0 GB)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-cyan-500 rounded-full transition-all duration-500" style={{ width: `${hostRam}%` }} />
                      </div>
                    </div>

                    {/* Disk */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400">Disk C: (Storage):</span>
                        <span className="text-white font-bold">{hostDiskUsed} GB / {totalHostDisk} GB</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${(hostDiskUsed / totalHostDisk) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Top Resource Consuming Processes */}
                  <div>
                    <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 font-semibold">
                      High Resource Processes (Read-Only Monitor)
                    </div>
                    <div className="rounded-xl bg-slate-900/80 border border-white/[0.04] divide-y divide-white/[0.04] text-[11px] font-mono">
                      {[
                        { name: 'docker.exe', pid: 4920, cpu: 14.2, mem: '1.2 GB' },
                        { name: 'chrome.exe', pid: 8841, cpu: 8.5, mem: '840 MB' },
                        { name: 'code.exe', pid: 1042, cpu: 4.1, mem: '620 MB' },
                        { name: 'revive-agent.exe', pid: 2190, cpu: 0.4, mem: '34 MB' },
                      ].map((proc, pIdx) => (
                        <div key={pIdx} className="p-2.5 flex items-center justify-between text-slate-300">
                          <div>
                            <span className="text-white font-semibold">{proc.name}</span>
                            <span className="text-slate-500 ml-2">PID: {proc.pid}</span>
                          </div>
                          <div className="space-x-3 text-slate-400">
                            <span>CPU: {proc.cpu}%</span>
                            <span className="text-slate-200">{proc.mem}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] text-slate-500 font-mono">
                      * Outlaw AI does not kill user processes automatically without explicit confirmation.
                    </p>
                  </div>
                </div>

                {/* Right Column: Microservice Health (Order, Payment, Inventory) */}
                <div className="lg:col-span-7 rounded-2xl bg-slate-950/70 border border-white/[0.08] p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                    <div className="flex items-center space-x-2">
                      <Server className="w-4 h-4 text-[#00ff88]" />
                      <h3 className="font-bold text-sm text-white">Microservice Triad Sandbox Status</h3>
                    </div>
                    <span className="text-[10px] font-mono text-[#00ff88] px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                      Kubernetes Ingress
                    </span>
                  </div>

                  {/* 3 Service Status Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {services.map((svc) => {
                      const isHealthy = svc.status === 'healthy';
                      const isFailing = svc.status === 'failing';
                      const isDegraded = svc.status === 'degraded';

                      return (
                        <div
                          key={svc.id}
                          onClick={() => setSelectedServiceId(svc.id)}
                          className={`p-4 rounded-xl border transition-all cursor-pointer font-mono ${
                            selectedServiceId === svc.id
                              ? 'bg-slate-900 border-[#00ff88] shadow-[0_0_15px_rgba(0,255,136,0.15)]'
                              : 'bg-slate-900/40 border-white/[0.06] hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-white">{svc.name}</span>
                            <div className={`w-2.5 h-2.5 rounded-full ${
                              isHealthy ? 'bg-[#00ff88]' : isFailing ? 'bg-red-500 animate-ping' : 'bg-amber-400 animate-pulse'
                            }`} />
                          </div>

                          <div className="space-y-1.5 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Latency:</span>
                              <span className={isFailing ? 'text-red-400 font-bold' : isDegraded ? 'text-amber-400' : 'text-slate-200'}>
                                {svc.latencyMs}ms
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Error Rate:</span>
                              <span className={isFailing ? 'text-red-400 font-bold' : 'text-slate-200'}>
                                {svc.errorRatePercent}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Replicas:</span>
                              <span className="text-slate-200">{svc.healthyReplicas}/{svc.totalReplicas}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">CPU:</span>
                              <span className="text-slate-200">{svc.cpuPercent}%</span>
                            </div>
                          </div>

                          <div className={`mt-3 pt-2 border-t border-white/[0.04] text-[10px] uppercase font-bold ${
                            isHealthy ? 'text-[#00ff88]' : isFailing ? 'text-red-400' : 'text-amber-400'
                          }`}>
                            {svc.status}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Action Bar */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
                    <span className="text-slate-300">
                      Want to test failure prediction and autonomous Kubernetes recovery?
                    </span>
                    <button
                      onClick={() => setActiveTab('scenarios')}
                      className="px-4 py-2 rounded-lg bg-[#00ff88] text-slate-950 font-bold hover:bg-[#32ff9d] transition-colors flex items-center space-x-1.5 shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open Fault Studio</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SERVICE DEPENDENCY GRAPH */}
          {activeTab === 'graph' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                    <GitFork className="w-5 h-5 text-[#00ff88]" />
                    <span>Live Service Dependency & Blast Radius Topology</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    Powered by NetworkX directed graph analysis. Displays real dependency edges and potential cascading blast radii.
                  </p>
                </div>
                <div className="flex items-center space-x-3 text-xs font-mono">
                  <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] mr-1.5" /> Healthy</span>
                  <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 mr-1.5" /> Degraded</span>
                  <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5" /> Failing</span>
                </div>
              </div>

              {/* Visual SVG Interactive Graph */}
              <div className="relative rounded-2xl bg-[#040609] border border-white/[0.08] p-8 h-[420px] flex items-center justify-center overflow-hidden">
                {/* SVG Connections with Animated Particle Lines */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Order -> Payment */}
                  <line x1="28%" y1="50%" x2="72%" y2="28%" stroke="#00ff88" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
                  {/* Order -> Inventory */}
                  <line x1="28%" y1="50%" x2="72%" y2="72%" stroke="#00ff88" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
                </svg>

                {/* Node: Order Service */}
                <div
                  onClick={() => setSelectedServiceId('order-service')}
                  className={`absolute left-[15%] top-1/2 -translate-y-1/2 w-52 p-4 rounded-2xl border transition-all cursor-pointer font-mono ${
                    selectedServiceId === 'order-service'
                      ? 'bg-slate-900 border-[#00ff88] shadow-[0_0_30px_rgba(0,255,136,0.3)] scale-105'
                      : 'bg-slate-950/90 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">Order Service</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
                  </div>
                  <div className="text-[10px] text-slate-400 mb-2">Orchestrator (Root Ingress)</div>
                  <div className="text-[11px] text-slate-300">Latency: 38ms • Replicas: 3/3</div>
                  <div className="mt-2 text-[10px] text-[#00ff88] font-bold">Calls: Payment, Inventory</div>
                </div>

                {/* Node: Payment Gateway */}
                <div
                  onClick={() => setSelectedServiceId('payment-service')}
                  className={`absolute right-[15%] top-[16%] w-52 p-4 rounded-2xl border transition-all cursor-pointer font-mono ${
                    selectedServiceId === 'payment-service'
                      ? 'bg-slate-900 border-[#00ff88] shadow-[0_0_30px_rgba(0,255,136,0.3)] scale-105'
                      : 'bg-slate-950/90 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">Payment Gateway</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
                  </div>
                  <div className="text-[10px] text-slate-400 mb-2">Financial Settlement Adapter</div>
                  <div className="text-[11px] text-slate-300">Latency: 85ms • Replicas: 4/4</div>
                  <div className="mt-2 text-[10px] text-amber-400 font-bold">Blast Radius: High for Order</div>
                </div>

                {/* Node: Inventory DB */}
                <div
                  onClick={() => setSelectedServiceId('inventory-service')}
                  className={`absolute right-[15%] bottom-[16%] w-52 p-4 rounded-2xl border transition-all cursor-pointer font-mono ${
                    selectedServiceId === 'inventory-service'
                      ? 'bg-slate-900 border-[#00ff88] shadow-[0_0_30px_rgba(0,255,136,0.3)] scale-105'
                      : 'bg-slate-950/90 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">Inventory DB</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
                  </div>
                  <div className="text-[10px] text-slate-400 mb-2">Stock Allocation Store</div>
                  <div className="text-[11px] text-slate-300">Latency: 22ms • Replicas: 2/2</div>
                  <div className="mt-2 text-[10px] text-[#00ff88] font-bold">Independent of Payment</div>
                </div>
              </div>

              {/* Node Detail & Blast Radius Card */}
              {(() => {
                const svc = services.find(s => s.id === selectedServiceId) || services[1];
                return (
                  <div className="p-6 rounded-2xl bg-slate-950/80 border border-white/[0.08] font-mono text-xs">
                    <div className="flex items-center justify-between mb-3 border-b border-white/[0.06] pb-2">
                      <span className="text-white font-bold text-sm">Selected Node: {svc.name}</span>
                      <span className="text-[#00ff88]">Status: {svc.status.toUpperCase()}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-300">
                      <div>
                        <span className="text-slate-500 block mb-1">Downstream Blast Radius:</span>
                        <p className="text-white">
                          {svc.id === 'payment-service'
                            ? 'Order Service (High Risk — Checkout timeouts)'
                            : svc.id === 'inventory-service'
                            ? 'Order Service (Medium Risk — Reservation delay)'
                            : 'Client Frontend Checkout UI (Direct Interruption)'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-1">NetworkX Isolation Path:</span>
                        <p className="text-[#00e5ff]">
                          {svc.id === 'payment-service' ? 'Order &rarr; Payment [Circuit Break Ready]' : 'Order &rarr; Inventory [Queue Backoff]'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-1">Redundancy / Standby:</span>
                        <p className="text-emerald-400">
                          {svc.healthyReplicas > 1 ? `${svc.healthyReplicas} healthy replicas available for traffic drain` : 'Single replica — requires fast restart'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 3: WHAT-IF SIMULATOR */}
          {activeTab === 'whatif' && (
            <div className="space-y-6">
              <div className="border-b border-white/[0.06] pb-4">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-950/50 border border-amber-500/30 text-xs font-mono text-amber-400 mb-2">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Non-Destructive Mathematical Model</span>
                </div>
                <h3 className="text-xl font-bold text-white">What-If Cascade Simulator</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Section 8 Architecture Invariant: What-If simulation calculates graph consequences mathematically. Zero production containers are modified.
                </p>
              </div>

              {/* Simulation Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950/80 border border-white/[0.08] space-y-6 font-mono text-xs">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-2">Hypothetical Target Service:</label>
                    <select
                      value={whatIfTarget}
                      onChange={(e) => setWhatIfTarget(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900 border border-white/10 text-white focus:border-[#00ff88] focus:outline-none"
                    >
                      <option value="payment-service">Payment Gateway</option>
                      <option value="order-service">Order Service</option>
                      <option value="inventory-service">Inventory DB</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-slate-300 font-semibold">Simulated Degradation Level:</span>
                      <span className="text-amber-400 font-bold">{whatIfSeverity}% Failure</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={whatIfSeverity}
                      onChange={(e) => setWhatIfSeverity(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>10% Minor Latency</span>
                      <span>50% Degradation</span>
                      <span>100% Outage</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900 border border-white/[0.06] text-slate-400 text-[11px] leading-relaxed">
                    <strong className="text-white block mb-1">Simulated Cascade Engine:</strong>
                    Using NetworkX directed traversal to calculate the conditional probability of thread pool starvation across dependent services.
                  </div>
                </div>

                {/* Simulation Output Cards */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-950/80 border border-white/[0.08] space-y-4 font-mono text-xs">
                  <div className="text-slate-400 uppercase tracking-wider font-semibold border-b border-white/[0.06] pb-2">
                    Estimated Downstream Consequences
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-white/[0.04]">
                      <span className="text-slate-400 block mb-1">Predicted Dependent Impact:</span>
                      <div className="text-2xl font-bold text-amber-400">
                        {whatIfTarget === 'payment-service' ? 'Order: 84% Risk' : whatIfTarget === 'order-service' ? 'Frontend: 99% Outage' : 'Order: 28% Lag'}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 block">NetworkX blast radius estimation</span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-white/[0.04]">
                      <span className="text-slate-400 block mb-1">Estimated Revenue at Risk:</span>
                      <div className="text-2xl font-bold text-red-400">
                        ${Math.round(whatIfSeverity * 1420).toLocaleString()} / hr
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 block">Based on checkout throughput</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-[#00ff88]/30 space-y-2">
                    <div className="text-xs font-bold text-[#00ff88] flex items-center">
                      <ShieldCheck className="w-4 h-4 mr-1.5" />
                      Recommended Preemptive Safeguard:
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">
                      {whatIfTarget === 'payment-service'
                        ? 'Enforce circuit breaker threshold to 150ms timeout; enable local idempotency authorization caching to insulate Order Service.'
                        : whatIfTarget === 'order-service'
                        ? 'Pre-scale Horizontal Pod Autoscaler minimum replicas from 3 to 6; activate API ingress rate limiting.'
                        : 'Engage read-replica fallback for Inventory queries with optimistic locking.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SAFE CACHE INSPECTOR */}
          {activeTab === 'cache' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 gap-4">
                <div>
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800 text-xs font-mono text-[#00e5ff] mb-2">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Section 4: Allowlist Cache Architecture</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">Smart Cache Detection & Safe Cleanup</h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    Classifies candidates into Safe, Review Required, and Protected. Zero silent deletions.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 font-mono text-xs bg-slate-900 px-3 py-2 rounded-xl border border-white/[0.08]">
                    <span className="text-slate-400">Dry-Run Mode:</span>
                    <button
                      onClick={() => setIsDryRun(!isDryRun)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                        isDryRun ? 'bg-[#00ff88] text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isDryRun ? 'ENABLED (Safe)' : 'DISABLED'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Status or Success Banner */}
              {cleaningStatus === 'verified' && (
                <div className="p-4 rounded-2xl bg-emerald-950/60 border border-[#00ff88]/40 flex items-center justify-between font-mono text-xs">
                  <div className="flex items-center space-x-3 text-[#00ff88]">
                    <CheckCircle2 className="w-5 h-5" />
                    <div>
                      <span className="font-bold">Cleanup Verified: </span>
                      <span>Successfully reclaimed {freedDiskMb}MB from allowlisted directories!</span>
                    </div>
                  </div>
                  <button onClick={() => setCleaningStatus('idle')} className="text-slate-400 hover:text-white">
                    Dismiss
                  </button>
                </div>
              )}

              {/* Category Filter Pills */}
              <div className="flex space-x-2 font-mono text-xs">
                {(['all', 'safe', 'review_required', 'protected'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCacheCategoryFilter(cat)}
                    className={`px-4 py-2 rounded-xl uppercase tracking-wider transition-colors ${
                      cacheCategoryFilter === cat
                        ? 'bg-[#00e5ff] text-slate-950 font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-white/[0.06]'
                    }`}
                  >
                    {cat.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {/* Cache Items Table */}
              <div className="rounded-2xl bg-slate-950/80 border border-white/[0.08] overflow-hidden font-mono text-xs">
                <div className="p-4 bg-slate-900/60 border-b border-white/[0.06] flex items-center justify-between text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <span>Allowlisted Directory & Safety Classification</span>
                  <span>Size & Actions</span>
                </div>

                <div className="divide-y divide-white/[0.04]">
                  {cacheItems
                    .filter(item => (cacheCategoryFilter === 'all' ? true : item.category === cacheCategoryFilter))
                    .map(item => {
                      const isProtected = item.category === 'protected';
                      const isSafe = item.category === 'safe';

                      return (
                        <div key={item.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              disabled={isProtected}
                              checked={item.selected}
                              onChange={() => toggleCacheItem(item.id)}
                              className="w-4 h-4 rounded accent-[#00ff88] cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                            />
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold text-white">{item.path}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                                  isSafe
                                    ? 'bg-emerald-950 text-[#00ff88] border border-[#00ff88]/30'
                                    : isProtected
                                    ? 'bg-red-950 text-red-400 border border-red-800'
                                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                                }`}>
                                  {item.category.replace('_', ' ')}
                                </span>
                              </div>
                              <p className="text-slate-400 text-[11px] mt-1">{item.description}</p>
                            </div>
                          </div>

                          <div className="text-right shrink-0 ml-4">
                            <div className="font-bold text-white">{item.sizeMb} MB</div>
                            <div className="text-[10px] text-slate-500">{item.fileCount} files • {item.lastModified}</div>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Footer Bar with Total Selected & Purge Action */}
                <div className="p-5 bg-slate-900/80 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-slate-300">
                    <span className="text-slate-500">Selected Safe Candidates: </span>
                    <strong className="text-[#00ff88] text-sm">{selectedCacheSize} MB</strong>
                    <span className="text-slate-500 ml-2">({(selectedCacheSize / 1024).toFixed(2)} GB reclaimable)</span>
                  </div>

                  <button
                    disabled={selectedCacheSize === 0 || cleaningStatus === 'cleaning'}
                    onClick={() => setShowApprovalModal(true)}
                    className="px-6 py-2.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center space-x-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isDryRun ? 'Run Dry-Run Preview' : 'Approve & Purge Allowlisted Cache'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: FAULT INJECTION & SELF-HEALING STUDIO (LIVE DEMO) */}
          {activeTab === 'scenarios' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 gap-4">
                <div>
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-2">
                    <Play className="w-3.5 h-3.5" />
                    <span>Section 10: Live Autonomous Demo</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">Fault Injection & Self-Healing Studio</h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    Execute repeatable fault scenarios in an isolated sandbox, view real-time anomaly detection, authorize allowlisted Kubernetes actions, and verify recovery.
                  </p>
                </div>

                <button
                  onClick={handleResetDemo}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-white/20 text-slate-300 font-mono text-xs flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Sandbox</span>
                </button>
              </div>

              {/* Scenario Picker Carousel / Select */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/[0.08] font-mono text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-semibold uppercase">Choose from the 7 Core Failure Scenarios:</span>
                  <span className="text-[#00ff88] font-bold">Scenario #{activeScenario.id}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {CORE_FAILURE_SCENARIOS.map(sc => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        setActiveScenario(sc);
                        handleResetDemo();
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        activeScenario.id === sc.id
                          ? 'bg-slate-900 border-[#00ff88] text-white shadow-[0_0_15px_rgba(0,255,136,0.15)]'
                          : 'bg-slate-950 text-slate-400 border-white/[0.04] hover:border-white/20'
                      }`}
                    >
                      <div className="font-bold text-white line-clamp-1">{sc.name}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Target: {sc.target}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Demonstration Pipeline View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Action Console */}
                <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950/80 border border-white/[0.08] space-y-6 font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Target Scenario</span>
                    <h4 className="text-base font-bold text-white">{activeScenario.name}</h4>
                    <p className="text-slate-400 mt-1 leading-relaxed">{activeScenario.description}</p>
                  </div>

                  {/* Dynamic Status Step */}
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-white/[0.06] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Simulation Phase:</span>
                      <span className={`font-bold uppercase ${
                        demoState === 'healthy' ? 'text-[#00ff88]' : demoState === 'verified' ? 'text-[#00ff88]' : 'text-amber-400'
                      }`}>
                        {demoState}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Isolation Forest Score:</span>
                      <span className={`font-bold ${anomalyScore > 0.5 ? 'text-red-400' : 'text-[#00ff88]'}`}>
                        {anomalyScore.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Blast Radius:</span>
                      <span className="text-white">{activeScenario.blastRadius.join(', ')}</span>
                    </div>
                  </div>

                  {/* Contextual Action Button */}
                  {demoState === 'healthy' && (
                    <button
                      onClick={handleInjectFault}
                      className="w-full py-3.5 rounded-full font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-500 transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-center justify-center space-x-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Inject Fault into Demo Environment</span>
                    </button>
                  )}

                  {demoState === 'injected' && (
                    <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-center animate-pulse">
                      Simulating telemetry degradation and feeding anomaly detector...
                    </div>
                  )}

                  {demoState === 'diagnosed' && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-slate-300 text-xs leading-relaxed space-y-2">
                        <div className="font-bold text-amber-400 flex items-center">
                          <AlertTriangle className="w-4 h-4 mr-1.5" />
                          AI Root Cause Diagnosis & Recommendation:
                        </div>
                        <p>{activeScenario.recommendedAction}</p>
                        <div className="text-[11px] text-slate-400">
                          <strong>Allowlisted Action: </strong>
                          <span className="text-[#00ff88]">{activeScenario.allowlistedActionId}</span>
                        </div>
                      </div>

                      <button
                        onClick={handleAuthorizeRecovery}
                        className="w-full py-3.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all shadow-[0_0_25px_rgba(0,255,136,0.5)] flex items-center justify-center space-x-2"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authorize Safe Recovery Action</span>
                      </button>
                    </div>
                  )}

                  {demoState === 'recovering' && (
                    <div className="p-4 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-[#00e5ff] text-center font-bold">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                      Executing Kubernetes pod routing & health check...
                    </div>
                  )}

                  {demoState === 'verified' && (
                    <div className="p-4 rounded-xl bg-emerald-950/60 border border-[#00ff88]/50 text-slate-300 space-y-2">
                      <div className="font-bold text-[#00ff88] flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        Self-Healing Successfully Verified!
                      </div>
                      <p className="text-xs">{activeScenario.verificationCheck}</p>
                      <button
                        onClick={() => setActiveTab('history')}
                        className="text-[11px] text-[#00ff88] underline pt-1 block"
                      >
                        View Immutable Audit Record &rarr;
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Column: Live Orchestrator Telemetry Logs */}
                <div className="lg:col-span-7 rounded-2xl bg-[#030508] border border-white/[0.08] shadow-2xl flex flex-col font-mono text-xs overflow-hidden">
                  <div className="px-4 py-3 bg-slate-900/80 border-b border-white/[0.06] flex items-center justify-between text-slate-400">
                    <span className="flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5 text-[#00ff88]" />
                      <span>Live Orchestrator Event Stream</span>
                    </span>
                    <span className="text-[10px] text-[#00ff88] px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                      WebSocket Connected
                    </span>
                  </div>

                  <div className="p-4 space-y-2 max-h-[380px] overflow-y-auto text-slate-300 font-mono text-[11px] flex-1">
                    {demoLogs.map((log, idx) => (
                      <div
                        key={idx}
                        className={`leading-relaxed ${
                          log.includes('[FAULT') || log.includes('[WARN')
                            ? 'text-red-400'
                            : log.includes('[ANOMALY') || log.includes('[POLICY')
                            ? 'text-amber-400'
                            : log.includes('[VERIFIED') || log.includes('[OK')
                            ? 'text-[#00ff88]'
                            : 'text-slate-300'
                        }`}
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: INCIDENT AUDIT HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="border-b border-white/[0.06] pb-4">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Immutable Audit Log</span>
                </div>
                <h3 className="text-xl font-bold text-white">Incident History & Audit Ledger</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Chronological record of every symptom, AI diagnosis, approved action, and post-action verification outcome.
                </p>
              </div>

              {/* Incidents Table */}
              <div className="rounded-2xl bg-slate-950/80 border border-white/[0.08] overflow-hidden font-mono text-xs">
                <div className="divide-y divide-white/[0.04]">
                  {incidents.map(inc => (
                    <div key={inc.id} className="p-5 hover:bg-white/[0.02] transition-colors space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center space-x-3">
                          <span className="text-white font-bold text-sm">{inc.id}</span>
                          <span className="text-slate-400 font-medium">({inc.scenarioName})</span>
                          <span className="text-[10px] text-slate-500">• {inc.timestamp}</span>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-[#00ff88] border border-[#00ff88]/30 inline-flex items-center w-fit">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> {inc.status}
                        </span>
                      </div>

                      <div className="text-slate-300 text-xs">
                        <span className="text-slate-500">Observed Anomaly: </span>
                        <span>{inc.detectedAnomaly}</span>
                      </div>

                      <div className="text-slate-300 text-xs">
                        <span className="text-slate-500">Executed Policy Action: </span>
                        <span className="text-[#00ff88]">{inc.proposedAction}</span>
                      </div>

                      <div className="pt-2 border-t border-white/[0.04] flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
                        <div>
                          <span>Authorized by: <strong className="text-slate-300">{inc.approvedBy}</strong></span>
                          <span className="ml-4">AI Confidence: <strong className="text-[#00ff88]">{inc.confidenceScore}%</strong></span>
                        </div>
                        <div className="text-slate-400 select-all">
                          Audit Hash: {inc.auditHash}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* User Approval Modal for Cache Cleanup */}
      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-[#00ff88]/40 p-6 shadow-2xl font-mono text-xs space-y-4">
            <div className="flex items-center space-x-3 text-amber-400 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>Explicit User Approval Required</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              You are about to purge <strong>{selectedCacheSize} MB</strong> of cataloged cache from allowlisted locations.
            </p>

            <div className="p-3 rounded-xl bg-slate-950 border border-white/[0.06] text-slate-400 space-y-1 text-[11px]">
              <div>• OS credentials and credentials directories: <span className="text-[#00ff88]">EXCLUDED</span></div>
              <div>• Active database files: <span className="text-[#00ff88]">EXCLUDED</span></div>
              <div>• Action mode: <span className="text-[#00e5ff]">{isDryRun ? 'DRY-RUN PREVIEW ONLY' : 'REAL DELETION'}</span></div>
            </div>

            <p className="text-[11px] text-slate-400">
              * Deletion cannot be undone once confirmed. Verification probes will immediately measure reclaimed bytes.
            </p>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteCacheCleanup}
                className="flex-1 py-2.5 rounded-xl font-bold bg-[#00ff88] text-slate-950 hover:bg-[#32ff9d] transition-all shadow-[0_0_15px_rgba(0,255,136,0.3)]"
              >
                Confirm & Purge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

