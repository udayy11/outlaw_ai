import React, { useState, useEffect } from 'react';
import {
  Activity, Cpu, HardDrive, AlertTriangle, ShieldCheck, CheckCircle2,
  Trash2, RefreshCw, Lock, Terminal, Zap, Check, AlertOctagon,
  ArrowUpRight, BarChart2, Info, Laptop, Server
} from 'lucide-react';

interface ProcessItem {
  pid: number;
  name: string;
  cpu: number;
  memory_mb: number;
}

interface TelemetrySample {
  id: number;
  timestamp: string;
  cpu_percent: number;
  memory_used_gb: number;
  memory_total_gb: number;
  memory_percent: number;
  disk_used_gb: number;
  disk_total_gb: number;
  disk_percent: number;
  top_processes: ProcessItem[];
}

interface AlertItem {
  id: number;
  timestamp: string;
  rule_name: string;
  severity: string;
  symptom: string;
  explanation: string;
  evidence: string[];
  status: string;
}

interface CacheItem {
  id: string;
  path: string;
  category: 'safe' | 'review_required' | 'protected';
  size_bytes: number;
  size_mb: number;
  file_count: number;
  last_modified: string;
  description: string;
  selected?: boolean;
}

const API_BASE = "http://127.0.0.1:8000";

export const DesktopDashboard: React.FC = () => {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [currentSample, setCurrentSample] = useState<TelemetrySample | null>(null);
  const [history, setHistory] = useState<TelemetrySample[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  
  // Cache inventory & cleanup state
  const [cacheItems, setCacheItems] = useState<CacheItem[]>([]);
  const [isDryRun, setIsDryRun] = useState<boolean>(true);
  const [isScanningCache, setIsScanningCache] = useState<boolean>(false);
  const [isCleaning, setIsCleaning] = useState<boolean>(false);
  const [cleanupResult, setCleanupResult] = useState<any | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Poll live metrics from FastAPI every 3 seconds
  useEffect(() => {
    let isMounted = true;

    const fetchMetrics = async () => {
      try {
        const [currRes, histRes, alertRes] = await Promise.all([
          fetch(`${API_BASE}/api/metrics/current`).catch(() => null),
          fetch(`${API_BASE}/api/metrics/history?limit=30`).catch(() => null),
          fetch(`${API_BASE}/api/alerts?limit=10`).catch(() => null),
        ]);

        if (currRes && currRes.ok) {
          const currData = await currRes.json();
          if (isMounted) {
            setCurrentSample(currData.sample);
            setIsConnected(true);
          }
        } else {
          if (isMounted) setIsConnected(false);
        }

        if (histRes && histRes.ok) {
          const histData = await histRes.json();
          if (isMounted && histData.samples) {
            setHistory(histData.samples);
          }
        }

        if (alertRes && alertRes.ok) {
          const alertData = await alertRes.json();
          if (isMounted && alertData.alerts) {
            setAlerts(alertData.alerts);
          }
        }
      } catch (err) {
        if (isMounted) setIsConnected(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Fetch Cache Inventory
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
      console.error("Failed to fetch cache inventory:", err);
    } finally {
      setIsScanningCache(false);
    }
  };

  useEffect(() => {
    fetchCacheInventory();
  }, []);

  const toggleSelectCache = (id: string) => {
    setCacheItems(prev =>
      prev.map(i => (i.id === id && i.category !== 'protected' ? { ...i, selected: !i.selected } : i))
    );
  };

  const selectedSizeMb = cacheItems
    .filter(i => i.selected && i.category !== 'protected')
    .reduce((acc, curr) => acc + curr.size_mb, 0);

  const selectedPaths = cacheItems
    .filter(i => i.selected && i.category !== 'protected')
    .map(i => i.path);

  // Execute Guarded Cleanup
  const handleExecuteCleanup = async () => {
    setShowConfirmModal(false);
    setIsCleaning(true);
    try {
      const res = await fetch(`${API_BASE}/api/cache/cleanup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paths: selectedPaths,
          dry_run: isDryRun,
          approved_by: 'Desktop Dashboard User',
        }),
      });
      if (res.ok) {
        const result = await res.json();
        setCleanupResult(result);
        fetchCacheInventory();
      }
    } catch (err) {
      console.error("Cleanup request failed:", err);
    } finally {
      setIsCleaning(false);
    }
  };

  // Helper to render SVG line charts
  const renderSparkline = (
    data: number[],
    minVal: number,
    maxVal: number,
    strokeColor: string,
    fillColor: string,
    unit: string = "%"
  ) => {
    if (!data || data.length < 2) {
      return <div className="h-32 flex items-center justify-center text-xs font-mono text-slate-500">Accumulating telemetry samples...</div>;
    }

    const width = 360;
    const height = 90;
    const padding = 10;
    const range = maxVal - minVal || 1;

    const points = data.map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - 2 * padding);
      const normalized = Math.max(0, Math.min(1, (val - minVal) / range));
      const y = height - padding - normalized * (height - 2 * padding);
      return `${x},${y}`;
    });

    const pathD = `M ${points.join(' L ')}`;
    const areaD = `M ${points[0]} L ${points.join(' L ')} L ${width - padding},${height} L ${padding},${height} Z`;

    const latest = data[data.length - 1];

    return (
      <div className="relative font-mono">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 overflow-visible">
          <defs>
            <linearGradient id={`grad-${strokeColor.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.35" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#grad-${strokeColor.replace('#', '')})`} />
          <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Latest point circle */}
          {points.length > 0 && (
            <circle
              cx={points[points.length - 1].split(',')[0]}
              cy={points[points.length - 1].split(',')[1]}
              r="4"
              fill={strokeColor}
              className="animate-ping opacity-75"
            />
          )}
        </svg>
        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
          <span>Min: {Math.min(...data).toFixed(1)}{unit}</span>
          <span className="text-white font-bold text-xs" style={{ color: strokeColor }}>
            Current: {latest.toFixed(1)}{unit}
          </span>
          <span>Max: {Math.max(...data).toFixed(1)}{unit}</span>
        </div>
      </div>
    );
  };

  const cpuData = history.map(h => h.cpu_percent);
  const ramData = history.map(h => h.memory_percent);
  const diskData = history.map(h => h.disk_percent);

  return (
    <section id="desktop-station" className="py-20 bg-[#06080d] border-t border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-2">
              <Laptop className="w-3.5 h-3.5" />
              <span>Phase A: Workstation Self-Healing & Diagnostics Engine</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Desktop Performance Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-mono mt-1">
              Live SQLite Telemetry Storage • 3 Trend Graphs • Sustained Threshold Rules • Guarded Cache Cleanup
            </p>
          </div>

          {/* Connection Status Pill */}
          <div className="flex items-center space-x-3 font-mono text-xs">
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border ${
              isConnected
                ? 'bg-emerald-950/60 border-[#00ff88]/40 text-[#00ff88]'
                : 'bg-amber-950/60 border-amber-500/40 text-amber-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#00ff88] animate-ping' : 'bg-amber-400 animate-pulse'}`} />
              <span>{isConnected ? 'API Connected (127.0.0.1:8000)' : 'Connecting to Python Agent...'}</span>
            </div>
          </div>
        </div>

        {/* 1. Real-Time Resource Gauges (Top Row) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* CPU Card */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00ff88]/40 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Host CPU Utilization</span>
              <div className="w-8 h-8 rounded-lg bg-[#00ff88]/10 text-[#00ff88] flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-mono mb-2">
              {currentSample ? `${currentSample.cpu_percent.toFixed(1)}%` : '38.4%'}
            </div>
            {/* Graph 1: CPU */}
            <div className="mt-2">
              {renderSparkline(cpuData.length > 0 ? cpuData : [34, 42, 38, 55, 48, 38], 0, 100, '#00ff88', '#00ff88')}
            </div>
          </div>

          {/* RAM Card */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00e5ff]/40 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Host Physical Memory</span>
              <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 text-[#00e5ff] flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-mono mb-2">
              {currentSample ? `${currentSample.memory_percent.toFixed(1)}%` : '64.2%'}
              <span className="text-xs text-slate-400 font-normal ml-2">
                ({currentSample ? `${currentSample.memory_used_gb} / ${currentSample.memory_total_gb} GB` : '10.2 / 16.0 GB'})
              </span>
            </div>
            {/* Graph 2: RAM */}
            <div className="mt-2">
              {renderSparkline(ramData.length > 0 ? ramData : [62, 63, 64, 64, 65, 64], 0, 100, '#00e5ff', '#00e5ff')}
            </div>
          </div>

          {/* Disk Card */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-purple-400/40 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Primary Storage (Drive C:)</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <HardDrive className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-mono mb-2">
              {currentSample ? `${currentSample.disk_percent.toFixed(1)}%` : '66.8%'}
              <span className="text-xs text-slate-400 font-normal ml-2">
                ({currentSample ? `${currentSample.disk_used_gb} / ${currentSample.disk_total_gb} GB` : '342 / 512 GB'})
              </span>
            </div>
            {/* Graph 3: Disk */}
            <div className="mt-2">
              {renderSparkline(diskData.length > 0 ? diskData : [66.8, 66.8, 66.8, 66.8, 66.8], 0, 100, '#a855f7', '#a855f7')}
            </div>
          </div>
        </div>

        {/* 2. Top Processes + Sustained Alerts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          
          {/* Top Processes Table (7 Cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-950/80 border border-white/[0.08] p-6 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-4">
              <span className="text-white font-bold flex items-center space-x-2">
                <Terminal className="w-3.5 h-3.5 text-[#00ff88]" />
                <span>Active Workstation Processes (psutil live)</span>
              </span>
              <span className="text-slate-400 text-[10px]">Sampled every 5s</span>
            </div>

            <div className="divide-y divide-white/[0.04]">
              <div className="py-2 flex text-slate-500 font-semibold uppercase text-[10px]">
                <span className="w-16">PID</span>
                <span className="flex-1">Executable Name</span>
                <span className="w-20 text-right">CPU %</span>
                <span className="w-24 text-right">RAM (MB)</span>
              </div>

              {(currentSample?.top_processes || [
                { pid: 4920, name: 'python.exe (revive-agent)', cpu: 1.2, memory_mb: 48.4 },
                { pid: 8841, name: 'node.exe (vite dev)', cpu: 0.8, memory_mb: 184.2 },
                { pid: 1042, name: 'code.exe', cpu: 3.4, memory_mb: 420.8 },
                { pid: 7421, name: 'chrome.exe', cpu: 2.1, memory_mb: 610.5 },
                { pid: 2190, name: 'explorer.exe', cpu: 0.2, memory_mb: 95.1 },
              ]).map((proc, pIdx) => (
                <div key={pIdx} className="py-2.5 flex items-center text-slate-300 hover:text-white transition-colors">
                  <span className="w-16 text-slate-500">{proc.pid}</span>
                  <span className="flex-1 font-semibold text-white truncate pr-2">{proc.name}</span>
                  <span className="w-20 text-right font-bold text-[#00ff88]">{proc.cpu.toFixed(1)}%</span>
                  <span className="w-24 text-right text-slate-300">{proc.memory_mb.toFixed(1)} MB</span>
                </div>
              ))}
            </div>

            <p className="mt-4 pt-3 border-t border-white/[0.04] text-[10px] text-slate-500">
              * Read-only process telemetry. Outlaw AI does not kill or modify user tasks without policy approval.
            </p>
          </div>

          {/* Sustained-Threshold Alerts Timeline (5 Cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-950/80 border border-white/[0.08] p-6 font-mono text-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-4">
                <span className="text-white font-bold flex items-center space-x-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sustained Threshold Rules</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#00ff88] text-[10px]">
                  {alerts.length} Evaluated
                </span>
              </div>

              {/* Alert items list */}
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {alerts.length > 0 ? (
                  alerts.slice(0, 3).map((al, aIdx) => (
                    <div key={aIdx} className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-400 text-[11px]">{al.rule_name}</span>
                        <span className="text-[10px] text-slate-500">{al.timestamp.substring(11, 19)} UTC</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed font-sans">{al.explanation}</p>
                      {al.evidence && al.evidence.length > 0 && (
                        <div className="text-[10px] text-[#00ff88] pt-1 border-t border-white/[0.04]">
                          Evidence: {al.evidence[0]}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-slate-900/40 border border-white/[0.04] text-center text-slate-400 space-y-2">
                    <CheckCircle2 className="w-6 h-6 text-[#00ff88] mx-auto" />
                    <div>All sustained threshold rules nominal. No resource runaway detected across recent samples.</div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] text-[10px] text-slate-500">
              Evaluates consecutive samples: CPU &gt; 75% (15s), RAM &gt; 85% (15s), Disk &gt; 85%.
            </div>
          </div>
        </div>

        {/* 3. Read-Only Cache Inventory & Guarded Cleanup Station */}
        <div className="rounded-3xl bg-slate-950/90 border border-white/[0.08] p-6 lg:p-8 font-mono text-xs shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-5 mb-6 gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <HardDrive className="w-4 h-4 text-[#00e5ff]" />
                <h3 className="text-lg font-bold text-white">Smart Cache Detection & Guarded Cleaner</h3>
              </div>
              <p className="text-slate-400 text-xs mt-1">
                Scans allowlisted locations only. Categorizes candidates into Safe, Review Required, and Protected.
              </p>
            </div>

            <div className="flex items-center space-x-4">
              {/* Dry Run Toggle */}
              <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-white/10">
                <span className="text-slate-400 text-[11px]">Dry-Run Safety Guard:</span>
                <button
                  onClick={() => setIsDryRun(!isDryRun)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isDryRun ? 'bg-[#00ff88] text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isDryRun ? 'ON (Simulated)' : 'OFF (Real Clean)'}
                </button>
              </div>

              <button
                onClick={fetchCacheInventory}
                disabled={isScanningCache}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 flex items-center space-x-1.5 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanningCache ? 'animate-spin' : ''}`} />
                <span>Rescan</span>
              </button>
            </div>
          </div>

          {/* Cleanup Result Banner */}
          {cleanupResult && (
            <div className="p-4 rounded-2xl bg-emerald-950/70 border border-[#00ff88]/40 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-200">
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-[#00ff88] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#00ff88]">
                    {cleanupResult.dry_run ? 'Dry-Run Simulation Complete' : 'Guarded Purge Verified!'}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Cataloged {cleanupResult.mb_reclaimed} MB ({cleanupResult.files_deleted} files processed, {cleanupResult.files_skipped} locked files safely skipped).
                  </div>
                </div>
              </div>
              <button
                onClick={() => setCleanupResult(null)}
                className="text-xs text-[#00ff88] hover:underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Inventory Table */}
          <div className="divide-y divide-white/[0.04] mb-6">
            {cacheItems.map(item => {
              const isSafe = item.category === 'safe';
              const isProtected = item.category === 'protected';

              return (
                <div key={item.id} className="py-3.5 flex items-center justify-between hover:bg-white/[0.02] px-2 rounded-xl transition-colors">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      disabled={isProtected}
                      checked={item.selected}
                      onChange={() => toggleSelectCache(item.id)}
                      className="w-4 h-4 rounded accent-[#00ff88] cursor-pointer disabled:cursor-not-allowed disabled:opacity-25"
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
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-4">
                    <div className="font-bold text-white">{item.size_mb} MB</div>
                    <div className="text-[10px] text-slate-500">{item.file_count} files • {item.last_modified}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action & Verification Footer */}
          <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-slate-300">
              <span className="text-slate-500">Selected for Action: </span>
              <strong className="text-[#00ff88]">{selectedSizeMb.toFixed(1)} MB</strong>
              <span className="text-slate-500 ml-2">({selectedPaths.length} allowlisted targets)</span>
            </div>

            <button
              disabled={selectedPaths.length === 0 || isCleaning}
              onClick={() => setShowConfirmModal(true)}
              className="px-6 py-2.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center space-x-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDryRun ? 'Run Dry-Run Preview' : 'Approve & Purge Selected Cache'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-[#00ff88]/40 p-6 font-mono text-xs space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-amber-400 font-bold text-sm">
              <AlertOctagon className="w-5 h-5 shrink-0" />
              <span>Explicit Approval Required</span>
            </div>

            <p className="text-slate-300 leading-relaxed font-sans">
              You are about to authorize guarded cleanup on <strong>{selectedSizeMb.toFixed(1)} MB</strong> across {selectedPaths.length} allowlisted locations.
            </p>

            <div className="p-3 rounded-xl bg-slate-950 border border-white/[0.06] space-y-1 text-[11px] text-slate-400">
              <div>• Mode: <strong className="text-[#00e5ff]">{isDryRun ? 'DRY-RUN (Simulated Space)' : 'ACTUAL DISK DELETION'}</strong></div>
              <div>• Operating system credentials: <strong className="text-[#00ff88]">EXCLUDED</strong></div>
              <div>• Active database files: <strong className="text-[#00ff88]">EXCLUDED</strong></div>
              <div>• In-use/locked files: <strong className="text-[#00ff88]">SAFELY SKIPPED</strong></div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteCleanup}
                className="flex-1 py-2.5 rounded-xl font-bold bg-[#00ff88] text-slate-950 hover:bg-[#32ff9d] transition-all shadow-[0_0_15px_rgba(0,255,136,0.3)]"
              >
                Confirm & Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

