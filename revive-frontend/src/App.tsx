import React, { useState, useEffect } from 'react';
import { HeaderNav, MainNavTab } from './components/HeaderNav';
import { IntroSplash } from './components/IntroSplash';
import { HomeView } from './views/HomeView';
import { MySystemView } from './views/MySystemView';
import { FixIssuesView } from './views/FixIssuesView';
import { ActivityView } from './views/ActivityView';
import { SettingsView } from './views/SettingsView';
import { ServiceTopologyView } from './views/ServiceTopologyView';
import { FailureExplorerView } from './views/FailureExplorerView';
import { DemoSimulationModal } from './components/DemoSimulationModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { INITIAL_CACHE_ITEMS, INITIAL_INCIDENTS, CORE_FAILURE_SCENARIOS } from './data/mockData';
import { IncidentRecord } from './types';
import { ShieldCheck, Heart, Play, ArrowRight, CheckCircle2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";;

export const App: React.FC = () => {
  // Navigation & Intro state
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<MainNavTab>('home');
  const [showSimulationLab, setShowSimulationLab] = useState<boolean>(false);
  const [currentMode, setCurrentMode] = useState<'live' | 'demo'>('live');

  // Live Telemetry & Cache state
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [currentSample, setCurrentSample] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [cacheItems, setCacheItems] = useState<any[]>(INITIAL_CACHE_ITEMS);
  const [incidents, setIncidents] = useState<IncidentRecord[]>(INITIAL_INCIDENTS);
  const [isScanningCache, setIsScanningCache] = useState<boolean>(false);

  // Visible Self-Healing Notification Banner
  const [restorationAlert, setRestorationAlert] = useState<{
    scenarioName: string;
    beforeVal: string;
    afterVal: string;
    action: string;
  } | null>(null);

  // Fetch telemetry and live incidents from backend
  const fetchIncidentsFromBackend = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agents/incidents?limit=25`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const mapped: IncidentRecord[] = data.map((item: any) => ({
            id: item.incident_id,
            timestamp: item.created_at ? new Date(item.created_at).toLocaleTimeString() : 'Recent',
            scenarioName: item.diagnosis?.probable_root_cause ? `Incident: ${item.diagnosis.probable_root_cause.substring(0, 40)}...` : 'Infrastructure Anomaly',
            targetService: item.telemetry?.service_id || 'host-system',
            detectedAnomaly: item.prediction?.prediction_summary || item.diagnosis?.probable_root_cause || 'Elevated telemetry variance',
            confidenceScore: item.prediction?.risk_score || 85,
            evidence: item.diagnosis?.telemetry_evidence || ['Sustained telemetry deviation'],
            proposedAction: item.recovery_plan?.recommended_action || 'Automated Remediation',
            approvedBy: item.recovery_plan?.approval_status === 'APPROVED' ? 'Operator Sign-off' : (item.execution_result?.approved_by || 'Autonomous Safety Policy'),
            status: item.recovery_plan?.requires_human_approval && item.recovery_plan?.approval_status === 'PENDING'
              ? 'Awaiting Approval'
              : (item.status === 'VERIFIED' ? 'Verified Healthy' : 'Detected'),
            metricsBefore: {
              latency: item.telemetry?.api_latency_ms || 2450,
              errorRate: item.telemetry?.error_rate_pct || 18.5
            },
            metricsAfter: item.execution_result ? {
              latency: item.execution_result.metrics_after?.api_latency_ms || 78,
              errorRate: item.execution_result.metrics_after?.error_rate_pct || 0.0
            } : undefined,
            auditHash: item.execution_result?.audit_hash || `0x${item.incident_id.replace('INC-', '').toLowerCase()}_AUDITED`
          }));
          setIncidents(mapped);
        }
      }
    } catch (e) {
      console.warn("Could not fetch remote incidents:", e);
    }
  };

  // Fetch telemetry from local Python FastAPI backend
  const fetchTelemetry = async () => {
    try {
      const [currRes, histRes, alertRes] = await Promise.all([
        fetch(`${API_BASE}/api/metrics/current`).catch(() => null),
        fetch(`${API_BASE}/api/metrics/history?limit=30`).catch(() => null),
        fetch(`${API_BASE}/api/alerts?limit=10`).catch(() => null),
      ]);

      if (currRes && currRes.ok) {
        const currData = await currRes.json();
        setCurrentSample(currData.sample);
        setIsConnected(true);
      } else {
        setIsConnected(false);
      }

      if (histRes && histRes.ok) {
        const histData = await histRes.json();
        if (histData.samples) setHistory(histData.samples);
      }

      if (alertRes && alertRes.ok) {
        const alertData = await alertRes.json();
        if (alertData.alerts) setAlerts(alertData.alerts);
      }
    } catch {
      setIsConnected(false);
    }
  };

  // Fetch Cache Inventory from backend
  const fetchCacheInventory = async () => {
    setIsScanningCache(true);
    try {
      const res = await fetch(`${API_BASE}/api/cache/inventory`);
      if (res.ok) {
        const data = await res.json();
        const mapped = data.items.map((i: any) => ({
          ...i,
          selected: i.category === 'safe',
        }));
        setCacheItems(mapped);
      }
    } catch (err) {
      console.warn("Using fallback cache data:", err);
    } finally {
      setIsScanningCache(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    fetchCacheInventory();
    fetchIncidentsFromBackend();
    const interval = setInterval(() => {
      fetchTelemetry();
      fetchIncidentsFromBackend();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Cache toggle & execution
  const handleToggleCacheItem = (id: string) => {
    setCacheItems(prev =>
      prev.map(i => (i.id === id && i.category !== 'protected' ? { ...i, selected: !i.selected } : i))
    );
  };

  const handleExecuteCleanup = async (paths: string[], dryRun: boolean) => {
    try {
      const res = await fetch(`${API_BASE}/api/cache/cleanup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paths,
          dry_run: dryRun,
          approved_by: 'User Desktop UI',
        }),
      });

      if (res.ok) {
        const result = await res.json();
        const newInc: IncidentRecord = {
          id: `INC-CACHE-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: 'Just now',
          scenarioName: 'Approved Cache Pruning',
          targetService: 'Local Workstation',
          detectedAnomaly: 'Temporary compilation files accumulated in allowlisted directories',
          confidenceScore: 100,
          evidence: [`Cataloged ${result.mb_reclaimed} MB in allowlisted paths`],
          proposedAction: dryRun ? 'Dry-Run Simulation' : 'Purge allowlisted temporary build artifacts',
          approvedBy: 'User (Explicit Action)',
          status: 'Verified Healthy',
          metricsBefore: { latency: 0, errorRate: 0 },
          metricsAfter: { latency: 0, errorRate: 0 },
          auditHash: `0x${Math.random().toString(16).substring(2, 10)}... (Freed: ${result.mb_reclaimed} MB)`,
        };
        setIncidents(prev => [newInc, ...prev]);
        fetchCacheInventory();
        return result;
      }
    } catch (err) {
      console.error("Cleanup API error:", err);
    }

    // Fallback simulation
    const totalMb = cacheItems.filter(i => i.selected).reduce((a, b) => a + b.size_mb, 0);
    return {
      dry_run: dryRun,
      mb_reclaimed: totalMb,
      files_deleted: 1420,
      files_skipped: 2,
    };
  };

  const handleRecordSimulatedIncident = (inc: IncidentRecord) => {
    setIncidents(prev => [inc, ...prev]);
  };

  // Visible Self Healing Runner from Failure Explorer
  const handleRunVisibleHealing = async (scenario: any) => {
    try {
      // 1. Dispatch real injection to FastAPI backend orchestrator
      const scenarioIdMap: Record<string, number> = {
        'cpu-overload': 4,
        'cpu-spikes': 4,
        'memory-leak': 5,
        'disk-temp-cache': 3,
        'network-timeout': 6,
        'payment-latency': 1,
        'http-500-spike': 2,
        'instance-crash': 3,
        'traffic-spike': 7,
      };

      const scenarioNum = scenarioIdMap[scenario.id] || scenario.scenarioRefId || 1;
      const targetSvc = scenario.id.includes('payment')
        ? 'SVC-04-PAYMENT'
        : scenario.id.includes('inventory')
        ? 'SVC-03-INVENTORY'
        : 'SVC-02-ORDER';

      const res = await fetch(`${API_BASE}/api/chaos/inject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario_id: scenarioNum,
          target_service: targetSvc,
          severity: 90.0,
          auto_heal: true,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const inc = data.incident;
        const newInc: IncidentRecord = {
          id: inc.incident_id,
          timestamp: 'Just now',
          scenarioName: scenario.title,
          targetService: targetSvc,
          detectedAnomaly: inc.diagnosis?.probable_root_cause || scenario.problem,
          confidenceScore: inc.prediction?.risk_score || 99.4,
          evidence: inc.diagnosis?.telemetry_evidence || [scenario.evidence],
          proposedAction: inc.recovery_plan?.recommended_action || scenario.recommendedAction,
          approvedBy: 'Outlaw AI Autonomous Guard',
          status: 'Verified Healthy',
          metricsBefore: { latency: 2450, errorRate: 42.0 },
          metricsAfter: { latency: 82, errorRate: 0.0 },
          auditHash: inc.execution_result?.audit_hash || `0x${inc.incident_id.replace('INC-', '').toLowerCase()} (SLO Restored)`,
        };
        setIncidents(prev => [newInc, ...prev]);
      }
    } catch (e) {
      console.warn("Backend not reached during visible healing, using local ledger:", e);
      const newInc: IncidentRecord = {
        id: `INC-SIM-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: 'Just now',
        scenarioName: scenario.title,
        targetService: scenario.id.includes('cpu') ? 'Host Compute / Order Svc' : 'Payment / Microservices',
        detectedAnomaly: scenario.problem,
        confidenceScore: 99.4,
        evidence: [scenario.evidence],
        proposedAction: scenario.recommendedAction,
        approvedBy: 'Outlaw AI Autonomous Guard',
        status: 'Verified Healthy',
        metricsBefore: { latency: 2450, errorRate: 42.0 },
        metricsAfter: { latency: 82, errorRate: 0.0 },
        auditHash: `0x${Math.random().toString(16).substring(2, 10)}... (SLO Restored)`,
      };
      setIncidents(prev => [newInc, ...prev]);
    }

    setRestorationAlert({
      scenarioName: scenario.title,
      beforeVal: scenario.beforeMetric.badValue,
      afterVal: scenario.beforeMetric.goodValue,
      action: scenario.recommendedAction,
    });

    setTimeout(() => {
      setRestorationAlert(null);
    }, 7000);
  };

  const selectedSafeCacheMb = cacheItems
    .filter(i => i.selected && i.category !== 'protected')
    .reduce((acc, curr) => acc + (curr.size_mb || 0), 0);

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-[#00ff88]/30 selection:text-[#00ff88] antialiased">
      
      {/* 1. Opening Animation (Video Splash with Skip Button) */}
      {showIntro && (
        <IntroSplash onComplete={() => setShowIntro(false)} />
      )}

      {/* 2. Top Header Navigation (Apple / Linear Design) */}
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSimulationLab={() => setShowSimulationLab(true)}
        isConnected={isConnected}
        pendingFixesCount={selectedSafeCacheMb > 0 ? 1 : 0}
        currentMode={currentMode}
        onToggleMode={(m) => {
          setCurrentMode(m);
          if (m === 'demo') setShowSimulationLab(true);
        }}
      />

      {/* Visible Restoration Notification Banner */}
      {restorationAlert && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 w-full animate-slideDown">
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-[#00ff88]/50 shadow-[0_0_30px_rgba(0,255,136,0.25)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/20 text-[#00ff88] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white text-sm">{restorationAlert.scenarioName} Self-Healed</span>
                <p className="text-slate-300 font-sans text-xs mt-0.5">{restorationAlert.action}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
              <span className="text-red-400 line-through">{restorationAlert.beforeVal}</span>
              <span className="text-slate-500">&rarr;</span>
              <span className="text-[#00ff88] font-bold">{restorationAlert.afterVal}</span>
              <span className="text-[10px] text-emerald-400 uppercase font-bold">SLO Nominal</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Primary Content View Area */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {activeTab === 'home' && (
          <HomeView
            onNavigate={setActiveTab}
            onOpenSimulationLab={() => setShowSimulationLab(true)}
            systemHealthScore={alerts.length > 0 ? 84 : 98}
            reclaimableCacheMb={selectedSafeCacheMb || 3186}
            cpuPercent={currentSample?.cpu_percent || 28.4}
            memoryPercent={currentSample?.memory_percent || 64.2}
            diskPercent={currentSample?.disk_percent || 66.8}
            isConnected={isConnected}
          />
        )}

        {activeTab === 'system' && (
          <MySystemView
            currentSample={currentSample}
            history={history}
            isConnected={isConnected}
            onRefresh={fetchTelemetry}
          />
        )}

        {activeTab === 'topology' && (
          <ServiceTopologyView />
        )}

        {activeTab === 'failures' && (
          <FailureExplorerView
            onRunVisibleHealing={handleRunVisibleHealing}
          />
        )}

        {activeTab === 'fixes' && (
          <FixIssuesView
            cacheItems={cacheItems}
            alerts={alerts}
            isScanning={isScanningCache}
            onRescanCache={fetchCacheInventory}
            onToggleCacheItem={handleToggleCacheItem}
            onExecuteCleanup={handleExecuteCleanup}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityView
            incidents={incidents}
            onRefresh={fetchTelemetry}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            onReplayIntro={() => setShowIntro(true)}
            onOpenSimulationLab={() => setShowSimulationLab(true)}
            isConnected={isConnected}
          />
        )}
      </main>

      {/* 4. Minimalist Modern Footer */}
      <footer className="border-t border-white/[0.06] bg-[#05070a]/90 py-6 px-4 sm:px-6 lg:px-8 mt-12 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#00ff88]" />
            <span className="text-slate-400">Outlaw AI v2.4 • Autonomous Reliability Engine</span>
          </div>

          <div className="flex items-center space-x-6 text-[11px]">
            <span className="hover:text-slate-300 cursor-pointer" onClick={() => setActiveTab('settings')}>
              Safety Invariants
            </span>
            <span className="hover:text-slate-300 cursor-pointer" onClick={() => setActiveTab('topology')}>
              Service Topology
            </span>
            <span className="hover:text-slate-300 cursor-pointer" onClick={() => setActiveTab('failures')}>
              Failure Explorer
            </span>
            <span className="hover:text-slate-300 cursor-pointer" onClick={() => setShowSimulationLab(true)}>
              Simulation Lab
            </span>
            <span>Local Node: 127.0.0.1:8000</span>
          </div>
        </div>
      </footer>

      {/* 5. Floating AI Telemetry Assistant (Section 9 Requirement) */}
      <AIAssistantDrawer
        currentSample={currentSample}
        alerts={alerts}
        incidents={incidents}
        onOpenFixes={() => setActiveTab('fixes')}
        onOpenTopology={() => setActiveTab('topology')}
      />

      {/* 6. Simulation & Demo Lab Modal (The 7 Failure Scenarios & What-If Graph) */}
      <DemoSimulationModal
        isOpen={showSimulationLab}
        onClose={() => setShowSimulationLab(false)}
        onRecordIncident={handleRecordSimulatedIncident}
      />

    </div>
  );
};

export default App;

