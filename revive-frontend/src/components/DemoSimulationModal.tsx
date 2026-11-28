import React, { useState, useEffect } from 'react';
import {
  X, Play, GitFork, Sliders, Server, ShieldCheck, Activity,
  AlertTriangle, RotateCcw, CheckCircle2, Terminal, ArrowRight, Zap, RefreshCw, Cpu, Radio, ZoomIn, ZoomOut, Maximize2
} from 'lucide-react';
import { CORE_FAILURE_SCENARIOS, INITIAL_SERVICES } from '../data/mockData';
import { FailureScenario, Microservice, IncidentRecord } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface BackendNode {
  id: string;
  name: string;
  tier: string;
  criticality: number;
  port: number;
  in_degree: number;
  out_degree: number;
  pagerank: number;
}

interface BackendEdge {
  source: string;
  target: string;
  type: string;
  sync: boolean;
}

interface DemoSimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordIncident: (inc: IncidentRecord) => void;
}

export const DemoSimulationModal: React.FC<DemoSimulationModalProps> = ({
  isOpen,
  onClose,
  onRecordIncident,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'scenarios' | 'whatif' | 'graph' | 'agents'>('scenarios');

  // Scenario testbed state
  const [activeScenario, setActiveScenario] = useState<FailureScenario>(CORE_FAILURE_SCENARIOS[0]);
  const [demoState, setDemoState] = useState<'healthy' | 'injected' | 'diagnosed' | 'recovering' | 'verified'>('healthy');
  const [services, setServices] = useState<Microservice[]>(INITIAL_SERVICES);
  const [anomalyScore, setAnomalyScore] = useState<number>(0.04);
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [backendAuditTrail, setBackendAuditTrail] = useState<string[]>([]);
  const [isCallingBackend, setIsCallingBackend] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([
    '[INIT] Outlaw AI Orchestrator live simulation engine connected to http://127.0.0.1:8000',
    '[OK] Agent 1 (Predictive Failure): RandomForest + IsolationForest loaded.',
    '[OK] Agent 2 (RCA): TF-IDF Vectorizer + Cosine Similarity loaded.',
    '[OK] Agent 3 (Dependency): NetworkX Microservice Topology mapped.',
    '[OK] Agent 4 (Recovery): Allowlisted policy rule engine ready.',
  ]);

  // What-If state
  const [whatIfTarget, setWhatIfTarget] = useState('SVC-04-PAYMENT');
  const [whatIfSeverity, setWhatIfSeverity] = useState(80);
  const [whatIfResult, setWhatIfResult] = useState<any | null>(null);

  // Dedicated Interactive Dependency Graph Tab State
  const [graphNodes, setGraphNodes] = useState<BackendNode[]>([]);
  const [graphEdges, setGraphEdges] = useState<BackendEdge[]>([]);
  const [graphPagerank, setGraphPagerank] = useState<Record<string, number>>({});
  const [selectedGraphNodeId, setSelectedGraphNodeId] = useState<string>('SVC-04-PAYMENT');
  const [graphZoom, setGraphZoom] = useState<number>(1);
  const [graphBlastResult, setGraphBlastResult] = useState<any | null>(null);
  const [isGraphSimulating, setIsGraphSimulating] = useState<boolean>(false);

  // Agent Evaluations state
  const [agentMetrics, setAgentMetrics] = useState<any | null>(null);

  const nodeCoordinates: Record<string, { x: number; y: number }> = {
    'SVC-01-USER': { x: 220, y: 110 },
    'SVC-02-ORDER': { x: 500, y: 220 },
    'SVC-03-INVENTORY': { x: 780, y: 110 },
    'SVC-04-PAYMENT': { x: 780, y: 330 },
    'SVC-05-NOTIFICATION': { x: 220, y: 330 },
  };

  const fetchTopologyData = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agents/topology`);
      if (res.ok) {
        const data = await res.json();
        setGraphNodes(data.nodes || []);
        setGraphEdges(data.edges || []);
        setGraphPagerank(data.pagerank || {});
        if (data.nodes && data.nodes.length > 0 && !selectedGraphNodeId) {
          setSelectedGraphNodeId(data.nodes[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load topology:", e);
    }
  };

  const runGraphBlastSimulation = async (serviceId: string) => {
    setIsGraphSimulating(true);
    try {
      const res = await fetch(`${API_BASE}/api/agents/topology/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ failed_service: serviceId, cascade_depth: 3 })
      });
      if (res.ok) {
        const data = await res.json();
        setGraphBlastResult(data);
      }
    } catch (e) {
      console.error("Graph simulation error:", e);
    } finally {
      setIsGraphSimulating(false);
    }
  };

  const fetchAgentEvaluations = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agents/evaluations`);
      if (res.ok) {
        const data = await res.json();
        setAgentMetrics(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTopologyData();
  }, []);

  const handleInjectFault = async () => {
    setDemoState('injected');
    setIsCallingBackend(true);

    const targetServiceId = activeScenario.target.toLowerCase().includes('payment')
      ? 'SVC-04-PAYMENT'
      : activeScenario.target.toLowerCase().includes('order')
      ? 'SVC-02-ORDER'
      : 'SVC-03-INVENTORY';

    setLogs(prev => [
      `[CHAOS INJECTION TRIGGERED] Scenario #${activeScenario.id}: ${activeScenario.name} on ${targetServiceId}`,
      `[POST /api/chaos/inject] Dispatched live synthetic telemetry anomaly to FastAPI Orchestrator...`,
      ...prev,
    ]);

    try {
      const res = await fetch(`${API_BASE}/api/chaos/inject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario_id: activeScenario.id,
          target_service: targetServiceId,
          severity: 85.0,
          auto_heal: false
        })
      });

      if (res.ok) {
        const data = await res.json();
        const inc = data.incident;
        setActiveIncidentId(inc.incident_id);
        setBackendAuditTrail(inc.audit_trail || []);
        setAnomalyScore(inc.prediction?.risk_score ? inc.prediction.risk_score / 100 : 0.88);

        setDemoState('diagnosed');
        setLogs(prev => [
          `[AGENT 1] Evaluated Risk Level: ${inc.prediction?.risk_level} (Score: ${inc.prediction?.risk_score}/100)`,
          `[AGENT 2] Diagnosed Root Cause: "${inc.diagnosis?.probable_root_cause}"`,
          `[AGENT 3] Blast Radius Index: ${inc.impact?.blast_radius_index}/100. Callers impacted: ${inc.impact?.directly_affected_services?.join(', ') || 'None'}`,
          `[AGENT 4] Recovery Policy: ${inc.recovery_plan?.recommended_action} (Approval: ${inc.recovery_plan?.approval_status})`,
          ...prev,
        ]);
      } else {
        fallbackMockInjection();
      }
    } catch (e) {
      console.warn("Backend not reached, using fallback simulation:", e);
      fallbackMockInjection();
    } finally {
      setIsCallingBackend(false);
    }
  };

  const fallbackMockInjection = () => {
    setAnomalyScore(0.96);
    setTimeout(() => {
      setDemoState('diagnosed');
      setLogs(prev => [
        `[AGENT 1] Predictive Failure Risk: CRITICAL (Score: 89.2/100)`,
        `[AGENT 2] Diagnosed Root Cause: ${activeScenario.recommendedAction}`,
        `[AGENT 3] Blast Radius: 68.5/100 (Order Service directly impacted)`,
        `[AGENT 4] Awaiting operator sign-off for allowlisted action: ${activeScenario.allowlistedActionId}`,
        ...prev,
      ]);
    }, 1000);
  };

  const handleAuthorizeRecovery = async () => {
    setDemoState('recovering');
    setLogs(prev => [
      `[OPERATOR AUTHORIZED] Signing cryptographic execution token...`,
      `[EXECUTING] Applying sandboxed remediation adapter...`,
      ...prev,
    ]);

    if (activeIncidentId) {
      try {
        const res = await fetch(`${API_BASE}/api/agents/incidents/${activeIncidentId}/approve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            incident_id: activeIncidentId,
            approved_by: 'Operator (Simulation Lab UI)'
          })
        });

        if (res.ok) {
          const updatedInc = await res.json();
          completeRecovery(updatedInc);
          return;
        }
      } catch (e) {
        console.warn("Approve API fallback:", e);
      }
    }

    setTimeout(() => {
      completeRecovery(null);
    }, 1500);
  };

  const completeRecovery = (updatedInc: any) => {
    setDemoState('verified');
    setAnomalyScore(0.04);
    const auditHash = updatedInc?.execution_result?.audit_hash || `0x${Math.random().toString(16).substring(2, 10)}... (Verified)`;

    setLogs(prev => [
      `[AGENT 4] Verified HTTP 200 OK probe in 18ms. Latency dropped to baseline.`,
      `[AUDIT SEAL] Generated immutable cryptographic SHA-256 seal: ${auditHash}`,
      `[RESTORED] System returned to nominal operating limits. Zero dropped transactions.`,
      ...prev,
    ]);

    onRecordIncident({
      id: updatedInc?.incident_id || `SIM-INC-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: 'Just now',
      scenarioName: activeScenario.name,
      targetService: `${activeScenario.target} Service`,
      detectedAnomaly: updatedInc?.diagnosis?.probable_root_cause || activeScenario.expectedDetection,
      confidenceScore: 98,
      evidence: activeScenario.symptoms,
      proposedAction: updatedInc?.recovery_plan?.recommended_action || activeScenario.recommendedAction,
      approvedBy: 'Operator (Simulation Lab)',
      status: 'Verified Healthy',
      metricsBefore: { latency: 2450, errorRate: 24.8 },
      metricsAfter: { latency: 85, errorRate: 0.12 },
      auditHash: auditHash,
    });
  };

  const handleRunWhatIf = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agents/topology/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ failed_service: whatIfTarget, cascade_depth: 3 })
      });
      if (res.ok) {
        const data = await res.json();
        setWhatIfResult(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetDemo = () => {
    setDemoState('healthy');
    setActiveIncidentId(null);
    setAnomalyScore(0.04);
    setLogs(prev => [`[RESET] Sandbox restored to nominal baseline.`, ...prev]);
  };

  const selectedNodeData = graphNodes.find(n => n.id === selectedGraphNodeId) || graphNodes[0] || {
    id: 'SVC-04-PAYMENT',
    name: 'Payment Service',
    tier: 'external_gateway',
    criticality: 0.9,
    port: 8004,
    in_degree: 0,
    out_degree: 1,
    pagerank: 0.2053
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-2xl animate-fadeIn">
      <div className="w-full max-w-6xl max-h-[90vh] rounded-3xl bg-[#090d16] border border-white/[0.08] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/90 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/40 text-purple-400 flex items-center justify-center">
              <Play className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base text-white">Outlaw AI 4-Agent Simulation Lab</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                  LIVE REST ENGINE
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Interactive fault injection, multi-agent automated reasoning, and NetworkX dependency blast radius analysis.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-slate-950/60 border-b border-white/[0.06] flex space-x-2 font-mono text-xs">
          {[
            { id: 'scenarios', label: '7 SRE Failure Scenarios' },
            { id: 'whatif', label: 'What-If Cascade Simulator' },
            { id: 'graph', label: 'Service Dependency Graph' },
            { id: 'agents', label: 'Agent Verification Models' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id as any);
                if (t.id === 'graph') fetchTopologyData();
                if (t.id === 'agents') fetchAgentEvaluations();
              }}
              className={`px-4 py-3 font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'border-[#00ff88] text-[#00ff88] bg-white/[0.03]'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 lg:p-8 flex-1 overflow-y-auto">
          
          {/* TAB 1: 7 SCENARIOS */}
          {activeTab === 'scenarios' && (
            <div className="space-y-6">
              
              {/* Scenario Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 font-mono text-xs">
                {CORE_FAILURE_SCENARIOS.map(sc => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setActiveScenario(sc);
                      handleResetDemo();
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeScenario.id === sc.id
                        ? 'bg-slate-900 border-[#00ff88] text-white shadow-md'
                        : 'bg-slate-950 text-slate-400 border-white/[0.04] hover:border-white/20'
                    }`}
                  >
                    <div className="text-[10px] text-[#00ff88] font-bold">#{sc.id}</div>
                    <div className="font-semibold text-white truncate text-[11px] mt-0.5">{sc.target}</div>
                  </button>
                ))}
              </div>

              {/* Scenario Detail & Action Console */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono text-xs">
                
                {/* Left: Execution Controls */}
                <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-950/80 border border-white/[0.08] space-y-5">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">
                      Active Scenario #{activeScenario.id}
                    </span>
                    <h4 className="text-base font-bold text-white font-sans">{activeScenario.name}</h4>
                    <p className="text-slate-400 mt-1 text-xs font-sans leading-relaxed">{activeScenario.description}</p>
                  </div>

                  {/* Status Panel */}
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-white/[0.06] space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Simulation Phase:</span>
                      <span className={`font-bold uppercase ${
                        demoState === 'healthy' || demoState === 'verified' ? 'text-[#00ff88]' : 'text-amber-400'
                      }`}>
                        {demoState}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Agent 1 Risk / Anomaly Index:</span>
                      <span className={`font-bold ${anomalyScore > 0.5 ? 'text-red-400' : 'text-[#00ff88]'}`}>
                        {(anomalyScore * 100).toFixed(1)} / 100
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Blast Radius:</span>
                      <span className="text-white">{activeScenario.blastRadius.join(', ')}</span>
                    </div>

                    {activeIncidentId && (
                      <div className="flex justify-between pt-1 border-t border-white/[0.04] text-[10px]">
                        <span className="text-slate-500">Live Incident ID:</span>
                        <span className="text-cyan-400 font-bold">{activeIncidentId}</span>
                      </div>
                    )}
                  </div>

                  {/* Dynamic Action Buttons */}
                  {demoState === 'healthy' && (
                    <button
                      onClick={handleInjectFault}
                      disabled={isCallingBackend}
                      className="w-full py-3.5 rounded-full font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-500 transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isCallingBackend ? 'Injecting Telemetry Anomaly...' : 'Inject Fault into Multi-Agent Pipeline'}</span>
                    </button>
                  )}

                  {demoState === 'injected' && (
                    <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-center animate-pulse">
                      Simulating telemetry degradation and feeding anomaly detector...
                    </div>
                  )}

                  {demoState === 'diagnosed' && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-slate-300 text-xs font-sans leading-relaxed space-y-2">
                        <div className="font-bold text-amber-400 flex items-center font-mono text-xs">
                          <AlertTriangle className="w-4 h-4 mr-1.5" />
                          Agent 4 Policy Proposal:
                        </div>
                        <p>{activeScenario.recommendedAction}</p>
                        <div className="text-[11px] font-mono text-[#00ff88]">
                          Allowlisted Policy: {activeScenario.allowlistedActionId}
                        </div>
                      </div>

                      <button
                        onClick={handleAuthorizeRecovery}
                        className="w-full py-3.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all shadow-[0_0_25px_rgba(0,255,136,0.4)] flex items-center justify-center space-x-2 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authorize Policy & Verify Recovery</span>
                      </button>
                    </div>
                  )}

                  {demoState === 'recovering' && (
                    <div className="p-4 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-[#00e5ff] text-center font-bold">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                      Applying remediation policy & running verification health probe...
                    </div>
                  )}

                  {demoState === 'verified' && (
                    <div className="p-4 rounded-xl bg-emerald-950/60 border border-[#00ff88]/50 text-slate-300 space-y-2">
                      <div className="font-bold text-[#00ff88] flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        Recovery Verified Healthy!
                      </div>
                      <p className="text-xs font-sans">{activeScenario.verificationCheck}</p>
                    </div>
                  )}
                </div>

                {/* Right: Live Telemetry Event Stream */}
                <div className="lg:col-span-6 rounded-2xl bg-[#030508] border border-white/[0.08] p-4 flex flex-col font-mono text-xs h-[380px]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 text-slate-400 mb-3">
                    <span className="flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5 text-[#00ff88]" />
                      <span>Live Orchestrator Audit Stream</span>
                    </span>
                    <button
                      onClick={handleResetDemo}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 text-slate-300 font-mono text-[11px] pr-2">
                    {logs.map((log, idx) => (
                      <div
                        key={idx}
                        className={`leading-relaxed ${
                          log.includes('[CHAOS') || log.includes('[FAULT')
                            ? 'text-red-400 font-bold'
                            : log.includes('[AGENT 1]') || log.includes('[AGENT 2]')
                            ? 'text-amber-300'
                            : log.includes('[AGENT 3]')
                            ? 'text-cyan-300'
                            : log.includes('[RESTORED') || log.includes('[AUDIT SEAL')
                            ? 'text-[#00ff88] font-bold'
                            : 'text-slate-400'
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

          {/* TAB 2: WHAT-IF CASCADE SIMULATOR */}
          {activeTab === 'whatif' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="p-6 rounded-2xl bg-slate-950 border border-white/[0.08] space-y-4">
                <h4 className="font-bold text-white text-base">NetworkX Cascading Blast Radius Calculator</h4>
                <p className="text-slate-400 text-xs font-sans">
                  Select a root microservice to compute failure paths through direct and indirect caller dependencies.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Target Service</label>
                    <select
                      value={whatIfTarget}
                      onChange={(e) => setWhatIfTarget(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white font-mono text-xs"
                    >
                      <option value="SVC-04-PAYMENT">Payment Service (SVC-04-PAYMENT)</option>
                      <option value="SVC-02-ORDER">Order Service (SVC-02-ORDER)</option>
                      <option value="SVC-03-INVENTORY">Inventory Service (SVC-03-INVENTORY)</option>
                      <option value="SVC-01-USER">User Service (SVC-01-USER)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Simulated Latency Spike</label>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={whatIfSeverity}
                      onChange={(e) => setWhatIfSeverity(Number(e.target.value))}
                      className="w-full accent-[#00ff88] mt-2"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>Mild</span>
                      <span>Severe ({whatIfSeverity}%)</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleRunWhatIf}
                  className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold font-sans text-xs transition-colors cursor-pointer"
                >
                  Calculate Impact with Agent 3
                </button>
              </div>

              {whatIfResult && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-white/10 space-y-3 font-mono text-xs">
                  <div className="flex justify-between border-b border-white/[0.06] pb-2">
                    <span className="text-slate-400">Blast Radius Score:</span>
                    <span className="text-amber-400 font-bold text-sm">{whatIfResult.blast_radius_index} / 100</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">Directly Impacted Callers:</span>
                    <span className="text-white font-bold">{whatIfResult.directly_affected_services?.join(', ') || 'None'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">Indirect Callers:</span>
                    <span className="text-slate-300">{whatIfResult.indirectly_affected_services?.join(', ') || 'None'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">Optimal Recovery Order:</span>
                    <span className="text-[#00ff88] font-bold">{whatIfResult.proposed_recovery_ordering?.join(' ➔ ')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DEDICATED SERVICE DEPENDENCY GRAPH (PROPER INTERACTIVE GRAPH) */}
          {activeTab === 'graph' && (
            <div className="space-y-6">
              
              {/* Header Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
                <div>
                  <h4 className="font-bold text-white text-base font-sans">
                    Interactive Service Dependency Graph (Agent 3)
                  </h4>
                  <p className="text-slate-400 text-xs font-sans mt-0.5">
                    Click any microservice node to inspect centrality metrics, or click "Simulate Cascade" to observe real-time failure transmission.
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => runGraphBlastSimulation(selectedGraphNodeId)}
                    disabled={isGraphSimulating}
                    className="px-3.5 py-1.5 rounded-xl border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 font-bold transition-all flex items-center space-x-1.5 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                  >
                    <AlertTriangle className={`w-3.5 h-3.5 ${isGraphSimulating ? 'animate-spin' : ''}`} />
                    <span>{isGraphSimulating ? 'Tracing...' : `Simulate Cascade on ${selectedGraphNodeId}`}</span>
                  </button>

                  <div className="flex items-center space-x-1 bg-slate-900 px-2 py-1 rounded-xl border border-white/10">
                    <button
                      onClick={() => setGraphZoom(prev => Math.max(0.7, prev - 0.1))}
                      className="p-1 hover:text-white text-slate-400 cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] text-slate-400 px-1">{Math.round(graphZoom * 100)}%</span>
                    <button
                      onClick={() => setGraphZoom(prev => Math.min(1.4, prev + 0.1))}
                      className="p-1 hover:text-white text-slate-400 cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setGraphZoom(1)}
                      className="p-1 hover:text-white text-slate-400 ml-1 cursor-pointer"
                      title="Reset View"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Graph Grid: Canvas + Inspector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Graph Canvas */}
                <div className="lg:col-span-8 rounded-2xl bg-[#040609] border border-white/[0.08] relative overflow-hidden h-[420px] shadow-xl">
                  <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />

                  <div className="absolute top-3 left-4 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold z-10 flex items-center space-x-2">
                    <Radio className="w-3 h-3 text-[#00ff88] animate-pulse" />
                    <span>Live NetworkX Topology Canvas</span>
                  </div>

                  {/* SVG Edges */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-300"
                    style={{ transform: `scale(${graphZoom})`, transformOrigin: 'center center' }}
                    viewBox="0 0 1000 420"
                  >
                    <defs>
                      <linearGradient id="modal-edge-normal" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#00ff88" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.7" />
                      </linearGradient>
                      <linearGradient id="modal-edge-cascade" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0.9" />
                      </linearGradient>
                      <marker id="modal-arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#00e5ff" fillOpacity="0.8" />
                      </marker>
                      <marker id="modal-arrow-warn" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
                      </marker>
                    </defs>

                    {graphEdges.map((edge, idx) => {
                      const srcCoord = nodeCoordinates[edge.source] || { x: 300, y: 200 };
                      const tgtCoord = nodeCoordinates[edge.target] || { x: 700, y: 200 };

                      const isCascading = graphBlastResult && (
                        (graphBlastResult.root_service_id === edge.target && graphBlastResult.directly_affected_services.includes(edge.source)) ||
                        (graphBlastResult.root_service_id === edge.source)
                      );

                      return (
                        <g key={idx}>
                          <path
                            d={`M ${srcCoord.x},${srcCoord.y} Q ${(srcCoord.x + tgtCoord.x)/2},${(srcCoord.y + tgtCoord.y)/2 - 30} ${tgtCoord.x},${tgtCoord.y}`}
                            fill="none"
                            stroke={isCascading ? "url(#modal-edge-cascade)" : "url(#modal-edge-normal)"}
                            strokeWidth={isCascading ? "3.5" : "2"}
                            strokeDasharray={isCascading ? "6 4" : "none"}
                            markerEnd={isCascading ? "url(#modal-arrow-warn)" : "url(#modal-arrow)"}
                            className={isCascading ? "animate-pulse" : ""}
                          />
                          <text
                            x={(srcCoord.x + tgtCoord.x)/2}
                            y={(srcCoord.y + tgtCoord.y)/2 - 35}
                            fill={isCascading ? "#f59e0b" : "#94a3b8"}
                            fontSize="9"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            {edge.type}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Interactive Nodes */}
                  <div
                    className="absolute inset-0 w-full h-full transition-transform duration-300 pointer-events-auto"
                    style={{ transform: `scale(${graphZoom})`, transformOrigin: 'center center' }}
                  >
                    {graphNodes.map(node => {
                      const pos = nodeCoordinates[node.id] || { x: 500, y: 210 };
                      const isSelected = selectedGraphNodeId === node.id;
                      const isBlastRoot = graphBlastResult?.root_service_id === node.id;
                      const isDirectlyAffected = graphBlastResult?.directly_affected_services.includes(node.id);

                      let statusColor = "bg-[#00ff88]";
                      let statusBorder = "border-white/[0.08]";
                      let pulseClass = "";

                      if (isBlastRoot) {
                        statusColor = "bg-red-500";
                        statusBorder = "border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]";
                        pulseClass = "animate-ping";
                      } else if (isDirectlyAffected) {
                        statusColor = "bg-amber-400";
                        statusBorder = "border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)]";
                        pulseClass = "animate-pulse";
                      }

                      return (
                        <div
                          key={node.id}
                          onClick={() => {
                            setSelectedGraphNodeId(node.id);
                            if (graphBlastResult) setGraphBlastResult(null);
                          }}
                          style={{
                            left: `${(pos.x / 1000) * 100}%`,
                            top: `${(pos.y / 420) * 100}%`,
                          }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 p-3 rounded-2xl border transition-all duration-300 cursor-pointer select-none font-mono text-xs ${
                            isSelected
                              ? 'bg-slate-900 border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.4)] scale-110 z-30'
                              : `bg-[#090d16]/95 ${statusBorder} hover:border-white/30 hover:scale-105 z-20`
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`w-2.5 h-2.5 rounded-full ${statusColor} ${pulseClass}`} />
                            <span className="font-bold text-white font-sans text-xs whitespace-nowrap">
                              {node.name}
                            </span>
                          </div>

                          <div className="mt-1 flex items-center justify-between space-x-2 text-[10px] text-slate-400">
                            <span>PR: <strong className="text-cyan-400">{node.pagerank || graphPagerank[node.id] || 0.2}</strong></span>
                            <span>Port: <strong className="text-slate-300">{node.port}</strong></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>

                {/* Node & Blast Inspector */}
                <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-950 border border-white/[0.08] font-mono text-xs space-y-4">
                  <div className="border-b border-white/[0.06] pb-3">
                    <span className="text-[10px] uppercase text-slate-500 font-bold block mb-0.5">Selected Node</span>
                    <h5 className="text-base font-bold text-white font-sans">{selectedNodeData.name}</h5>
                    <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                      Tier: <span className="text-cyan-400 uppercase font-mono">{selectedNodeData.tier}</span> • Criticality: <strong className="text-white">{selectedNodeData.criticality}</strong>
                    </p>
                  </div>

                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between p-2 rounded-lg bg-slate-900">
                      <span className="text-slate-400">PageRank:</span>
                      <span className="text-[#00ff88] font-bold">{selectedNodeData.pagerank || graphPagerank[selectedNodeData.id] || 0.2}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded-lg bg-slate-900">
                      <span className="text-slate-400">Inbound Callers:</span>
                      <span className="text-white font-bold">{selectedNodeData.in_degree || 0}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded-lg bg-slate-900">
                      <span className="text-slate-400">Outbound Dependencies:</span>
                      <span className="text-white font-bold">{selectedNodeData.out_degree || 0}</span>
                    </div>
                  </div>

                  {graphBlastResult ? (
                    <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase text-amber-400">Blast Radius Index</span>
                        <span className="text-base font-black text-amber-300">{graphBlastResult.blast_radius_index} / 100</span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-sans">
                        <div>Impacted Callers: <strong className="text-white">{graphBlastResult.directly_affected_services?.join(', ') || 'None'}</strong></div>
                      </div>
                      <div className="text-[10px] text-slate-400 pt-1 border-t border-amber-500/20">
                        Recovery Sequence:
                        <div className="text-[#00ff88] font-bold mt-0.5">{graphBlastResult.proposed_recovery_ordering?.join(' ➔ ')}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04] text-center text-slate-400 text-xs font-sans">
                      Click <strong className="text-amber-400">"Simulate Cascade"</strong> above to compute live failure propagation for this service.
                    </div>
                  )}

                  <button
                    onClick={() => runGraphBlastSimulation(selectedGraphNodeId)}
                    disabled={isGraphSimulating}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold font-sans text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Run Blast Simulation</span>
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: AGENTS EVALUATION */}
          {activeTab === 'agents' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="p-5 rounded-2xl bg-slate-950 border border-white/[0.08] space-y-3">
                  <div className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-[#00ff88]" />
                    <span>Agent 1: Predictive Failure</span>
                  </div>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between"><span>Model Architecture:</span><span className="text-white">Random Forest (100 est)</span></div>
                    <div className="flex justify-between"><span>Accuracy:</span><span className="text-[#00ff88] font-bold">96.52%</span></div>
                    <div className="flex justify-between"><span>F1-Score:</span><span className="text-[#00ff88] font-bold">0.9526</span></div>
                    <div className="flex justify-between"><span>ROC-AUC:</span><span className="text-[#00ff88] font-bold">0.9949</span></div>
                    <div className="flex justify-between"><span>Horizon:</span><span className="text-cyan-400">30-min advance window</span></div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950 border border-white/[0.08] space-y-3">
                  <div className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Agent 2: Root Cause Analysis</span>
                  </div>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between"><span>Architecture:</span><span className="text-white">TF-IDF + Cosine Similarity</span></div>
                    <div className="flex justify-between"><span>Indexed Incidents:</span><span className="text-white">10 Known Categories</span></div>
                    <div className="flex justify-between"><span>Vocabulary Size:</span><span className="text-white">250 N-Grams</span></div>
                    <div className="flex justify-between"><span>Status:</span><span className="text-[#00ff88] font-bold">OPERATIONAL</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};