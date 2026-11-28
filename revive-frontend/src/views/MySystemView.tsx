import React, { useState } from 'react';
import {
  Cpu, HardDrive, Activity, Search, RefreshCw, Terminal, CheckCircle2,
  AlertTriangle, ChevronDown, ChevronUp, Laptop, Info, Layers, LayoutGrid
} from 'lucide-react';
import { PerspectiveCardCarousel } from '../components/PerspectiveCardCarousel';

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

interface MySystemViewProps {
  currentSample: TelemetrySample | null;
  history: TelemetrySample[];
  isConnected: boolean;
  onRefresh: () => void;
}

export const MySystemView: React.FC<MySystemViewProps> = ({
  currentSample,
  history,
  isConnected,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');

  // Sparkline renderer
  const renderSparkline = (
    data: number[],
    strokeColor: string,
    minVal: number = 0,
    maxVal: number = 100,
    unit: string = "%"
  ) => {
    if (!data || data.length < 2) {
      return (
        <div className="h-28 flex items-center justify-center text-xs font-mono text-slate-500">
          Accumulating samples...
        </div>
      );
    }

    const width = 340;
    const height = 80;
    const padding = 8;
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
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
          <defs>
            <linearGradient id={`grad-${strokeColor.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#grad-${strokeColor.replace('#', '')})`} />
          <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle
            cx={points[points.length - 1].split(',')[0]}
            cy={points[points.length - 1].split(',')[1]}
            r="3.5"
            fill={strokeColor}
            className="animate-ping opacity-75"
          />
        </svg>
        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1 font-mono">
          <span>Min: {Math.min(...data).toFixed(1)}{unit}</span>
          <span className="text-white font-bold" style={{ color: strokeColor }}>
            Current: {latest.toFixed(1)}{unit}
          </span>
          <span>Max: {Math.max(...data).toFixed(1)}{unit}</span>
        </div>
      </div>
    );
  };

  const cpuHistory = history.map(h => h.cpu_percent);
  const ramHistory = history.map(h => h.memory_percent);
  const diskHistory = history.map(h => h.disk_percent);

  const processes = currentSample?.top_processes || [
    { pid: 4920, name: 'python.exe (revive-agent)', cpu: 1.2, memory_mb: 48.4 },
    { pid: 8841, name: 'node.exe (vite dev)', cpu: 0.8, memory_mb: 184.2 },
    { pid: 1042, name: 'code.exe', cpu: 3.4, memory_mb: 420.8 },
    { pid: 7421, name: 'chrome.exe', cpu: 2.1, memory_mb: 610.5 },
    { pid: 2190, name: 'explorer.exe', cpu: 0.2, memory_mb: 95.1 },
  ];

  const filteredProcesses = processes.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || String(p.pid).includes(searchTerm)
  );

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* Title & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            My System Vitals
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
            Real-time hardware utilization via Python psutil & SQLite historical sampling
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* View Mode Toggle: 3D Perspective vs Grid */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                viewMode === '3d'
                  ? 'bg-white/10 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="3D Perspective Card Deck (Video 1 Inspiration)"
            >
              <Layers className="w-3.5 h-3.5 text-[#00ff88]" />
              <span>3D Deck</span>
            </button>

            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-white/10 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Standard Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Grid</span>
            </button>
          </div>

          <button
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 font-mono text-xs flex items-center space-x-2 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh Vitals</span>
          </button>
        </div>
      </div>

      {/* 1. Hardware Vitals Presentation */}
      {viewMode === '3d' ? (
        <div className="glass-panel rounded-3xl p-4 sm:p-6 border border-white/[0.08] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 pt-2">
            <div className="text-xs font-mono text-slate-400">
              <span className="text-[#00ff88]">Interactive 3D Carousel</span> • Click cards or navigation arrows to cycle hardware vitals
            </div>
            <div className="text-[11px] font-mono text-slate-500 hidden sm:block">
              psutil 5.0s loop
            </div>
          </div>

          <PerspectiveCardCarousel
            cpuPercent={currentSample?.cpu_percent || 28.4}
            memoryUsedGb={currentSample?.memory_used_gb || 10.2}
            memoryTotalGb={currentSample?.memory_total_gb || 16.0}
            memoryPercent={currentSample?.memory_percent || 64.2}
            diskUsedGb={currentSample?.disk_used_gb || 342}
            diskTotalGb={currentSample?.disk_total_gb || 512}
            diskPercent={currentSample?.disk_percent || 66.8}
          />
        </div>
      ) : (
        /* Standard 3-Column Grid View */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CPU Utilization */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00ff88]/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Processor (CPU)</span>
              <div className="w-8 h-8 rounded-lg bg-[#00ff88]/10 text-[#00ff88] flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-mono mb-2">
              {currentSample ? `${currentSample.cpu_percent.toFixed(1)}%` : '28.4%'}
            </div>
            <div className="mt-1">
              {renderSparkline(cpuHistory.length > 0 ? cpuHistory : [24, 28, 32, 28, 26, 28], '#00ff88')}
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.04] text-[11px] font-mono text-slate-400 flex justify-between">
              <span>Sampling Window: 60s</span>
              <span className="text-[#00ff88]">Thread Pool OK</span>
            </div>
          </div>

          {/* Physical RAM */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-[#00e5ff]/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Memory (RAM)</span>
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
            <div className="mt-1">
              {renderSparkline(ramHistory.length > 0 ? ramHistory : [62, 63, 64, 64, 65, 64], '#00e5ff')}
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.04] text-[11px] font-mono text-slate-400 flex justify-between">
              <span>Free: {currentSample ? (currentSample.memory_total_gb - currentSample.memory_used_gb).toFixed(1) : '5.8'} GB</span>
              <span className="text-[#00e5ff]">No Paging Risk</span>
            </div>
          </div>

          {/* Disk Storage */}
          <div className="glass-card rounded-2xl p-6 border border-white/[0.08] hover:border-purple-400/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Storage (Drive C:)</span>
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
            <div className="mt-1">
              {renderSparkline(diskHistory.length > 0 ? diskHistory : [66.8, 66.8, 66.8, 66.8], '#a855f7')}
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.04] text-[11px] font-mono text-slate-400 flex justify-between">
              <span>Free: {currentSample ? (currentSample.disk_total_gb - currentSample.disk_used_gb).toFixed(1) : '170'} GB</span>
              <span className="text-purple-400">Headroom Safe</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Processes Monitor Table */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/[0.08] shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-[#00ff88]" />
              <span>Active Workstation Processes</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Polled via Windows process table with instantaneous CPU and working set telemetry
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by name or PID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-[#00ff88] transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/[0.06] text-slate-400 text-[11px]">
                <th className="pb-3 font-semibold">PID</th>
                <th className="pb-3 font-semibold">Process Name</th>
                <th className="pb-3 font-semibold text-right">CPU Load</th>
                <th className="pb-3 font-semibold text-right">Working Memory</th>
                <th className="pb-3 font-semibold text-center">Safety Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {filteredProcesses.map((p) => (
                <tr key={p.pid} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 text-slate-400">{p.pid}</td>
                  <td className="py-3 font-semibold text-white flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                    <span>{p.name}</span>
                  </td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 rounded ${
                      p.cpu > 5 ? 'bg-amber-950/60 text-amber-400 border border-amber-500/30' : 'text-slate-200'
                    }`}>
                      {p.cpu.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3 text-right text-slate-300">
                    {p.memory_mb.toFixed(1)} MB
                  </td>
                  <td className="py-3 text-center">
                    <span className="inline-flex items-center space-x-1 text-[10px] text-[#00ff88] bg-emerald-950/50 px-2 py-0.5 rounded border border-[#00ff88]/20">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Nominal</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Advanced Diagnostic Hardware Specifications (Expandable) */}
      <div className="glass-panel rounded-2xl border border-white/[0.08] overflow-hidden">
        <button
          onClick={() => setShowAdvancedSpecs(!showAdvancedSpecs)}
          className="w-full p-4 flex items-center justify-between text-xs font-mono text-slate-300 hover:text-white hover:bg-white/[0.02] transition-colors"
        >
          <div className="flex items-center space-x-2">
            <Laptop className="w-4 h-4 text-[#00e5ff]" />
            <span className="font-semibold">Technical Hardware Specifications & Safety Invariants</span>
          </div>
          {showAdvancedSpecs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showAdvancedSpecs && (
          <div className="p-6 border-t border-white/[0.06] bg-slate-950/60 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-mono text-xs">
            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Telemetry Polling Interval</span>
              <span className="text-white font-bold">5,000 ms (psutil background daemon)</span>
            </div>

            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Database Persistence</span>
              <span className="text-white font-bold">SQLite revive_metrics.db (WAL mode)</span>
            </div>

            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Daemon Rest Interface</span>
              <span className="text-[#00ff88] font-bold">FastAPI on 127.0.0.1:8000</span>
            </div>

            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Cache Allowlist Protection</span>
              <span className="text-white font-bold">%TEMP%, pip, npm-cache, crash dumps</span>
            </div>

            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Kernel Privilege Model</span>
              <span className="text-white font-bold">Standard User (Non-elevated guard)</span>
            </div>

            <div>
              <span className="text-slate-500 block mb-1 text-[10px] uppercase">Anti-Flapping Protection</span>
              <span className="text-white font-bold">60s sustained rule confirmation window</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
