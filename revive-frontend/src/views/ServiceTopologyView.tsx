import React, { useState, useEffect } from 'react';
import {
  Server, Cpu, Activity, HardDrive, Zap, RefreshCw, ZoomIn, ZoomOut,
  Maximize2, AlertTriangle, CheckCircle2, ShieldCheck, Play, ArrowRight, GitFork, Radio
} from 'lucide-react';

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

interface BlastReport {
  execution_id: string;
  root_service_id: string;
  blast_radius_index: number;
  directly_affected_services: string[];
  indirectly_affected_services: string[];
  cascading_failure_paths: string[][];
  proposed_recovery_ordering: string[];
}

export const ServiceTopologyView: React.FC = () => {
  const [nodes, setNodes] = useState<BackendNode[]>([]);
  const [edges, setEdges] = useState<BackendEdge[]>([]);
  const [pagerank, setPagerank] = useState<Record<string, number>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string>('SVC-04-PAYMENT');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [blastReport, setBlastReport] = useState<BlastReport | null>(null);

  // Layout node positions in canvas coordinates
  const nodeCoordinates: Record<string, { x: number; y: number }> = {
    'SVC-01-USER': { x: 220, y: 130 },
    'SVC-02-ORDER': { x: 500, y: 240 },
    'SVC-03-INVENTORY': { x: 780, y: 130 },
    'SVC-04-PAYMENT': { x: 780, y: 350 },
    'SVC-05-NOTIFICATION': { x: 220, y: 350 },
  };

  const fetchTopology = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/agents/topology`);
      if (res.ok) {
        const data = await res.json();
        setNodes(data.nodes || []);
        setEdges(data.edges || []);
        setPagerank(data.pagerank || {});
        if (data.nodes && data.nodes.length > 0 && !selectedNodeId) {
          setSelectedNodeId(data.nodes[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load topology from backend:", e);
    } finally {
      setLoading(false);
    }
  };

  const runBlastSimulation = async (serviceId: string) => {
    setSimulating(true);
    try {
      const res = await fetch(`${API_BASE}/api/agents/topology/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ failed_service: serviceId, cascade_depth: 3 })
      });
      if (res.ok) {
        const data = await res.json();
        setBlastReport(data);
      }
    } catch (e) {
      console.error("Simulation error:", e);
    } finally {
      setSimulating(false);
    }
  };

  useEffect(() => {
    fetchTopology();
  }, []);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[0] || {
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
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Service Topology & Dependency Intelligence
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/80 text-cyan-400 border border-cyan-800">
              Agent 3 (NetworkX)
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
            Real-time directed microservice graph evaluating PageRank centrality, dependency propagation, and blast radius.
          </p>
        </div>

        {/* View Controls & Action Buttons */}
        <div className="flex items-center space-x-3 font-mono text-xs">
          <button
            onClick={() => runBlastSimulation(selectedNodeId)}
            disabled={simulating}
            className="px-3.5 py-1.5 rounded-xl border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 font-bold transition-all flex items-center space-x-1.5 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            <span>{simulating ? 'Calculating...' : `Simulate Cascade on ${selectedNodeId}`}</span>
          </button>

          <button
            onClick={fetchTopology}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10"
            title="Refresh from Backend"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <div className="flex items-center space-x-1 bg-slate-900 px-2 py-1 rounded-xl border border-white/10">
            <button
              onClick={() => setZoomLevel(prev => Math.max(0.7, prev - 0.1))}
              className="p-1 hover:text-white text-slate-400"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-slate-400 px-1">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel(prev => Math.min(1.4, prev + 0.1))}
              className="p-1 hover:text-white text-slate-400"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1 hover:text-white text-slate-400 ml-1"
              title="Reset View"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas & Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Interactive Graph Canvas (8 Cols) */}
        <div className="lg:col-span-8 rounded-3xl bg-[#040609] border border-white/[0.08] relative overflow-hidden h-[500px] shadow-2xl">
          <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />

          {/* Canvas Headers */}
          <div className="absolute top-4 left-6 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold z-10 flex items-center space-x-2">
            <Radio className="w-3 h-3 text-[#00ff88] animate-pulse" />
            <span>Directed Dependency Graph (NetworkX)</span>
          </div>

          {/* SVG Connection Edges */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-300"
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
            viewBox="0 0 1000 500"
          >
            <defs>
              <linearGradient id="edge-normal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00ff88" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="edge-cascade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.9" />
              </linearGradient>
              <marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#00e5ff" fillOpacity="0.8" />
              </marker>
              <marker id="arrow-warn" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
              </marker>
            </defs>

            {edges.map((edge, idx) => {
              const srcCoord = nodeCoordinates[edge.source] || { x: 300, y: 200 };
              const tgtCoord = nodeCoordinates[edge.target] || { x: 700, y: 200 };

              const isCascading = blastReport && (
                (blastReport.root_service_id === edge.target && blastReport.directly_affected_services.includes(edge.source)) ||
                (blastReport.root_service_id === edge.source)
              );

              return (
                <g key={idx}>
                  <path
                    d={`M ${srcCoord.x},${srcCoord.y} Q ${(srcCoord.x + tgtCoord.x)/2},${(srcCoord.y + tgtCoord.y)/2 - 30} ${tgtCoord.x},${tgtCoord.y}`}
                    fill="none"
                    stroke={isCascading ? "url(#edge-cascade)" : "url(#edge-normal)"}
                    strokeWidth={isCascading ? "3.5" : "2"}
                    strokeDasharray={isCascading ? "6 4" : "none"}
                    markerEnd={isCascading ? "url(#arrow-warn)" : "url(#arrow)"}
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

          {/* Interactive Nodes Layer */}
          <div
            className="absolute inset-0 w-full h-full transition-transform duration-300 pointer-events-auto"
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
          >
            {nodes.map(node => {
              const pos = nodeCoordinates[node.id] || { x: 500, y: 250 };
              const isSelected = selectedNodeId === node.id;
              const isBlastRoot = blastReport?.root_service_id === node.id;
              const isDirectlyAffected = blastReport?.directly_affected_services.includes(node.id);
              const isIndirectlyAffected = blastReport?.indirectly_affected_services.includes(node.id);

              let statusColor = "bg-[#00ff88]";
              let statusBorder = "border-white/[0.08]";
              let pulseClass = "";

              if (isBlastRoot) {
                statusColor = "bg-red-500";
                statusBorder = "border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.5)]";
                pulseClass = "animate-ping";
              } else if (isDirectlyAffected) {
                statusColor = "bg-amber-400";
                statusBorder = "border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]";
                pulseClass = "animate-pulse";
              } else if (isIndirectlyAffected) {
                statusColor = "bg-yellow-300";
                statusBorder = "border-yellow-400/60";
              }

              return (
                <div
                  key={node.id}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    if (blastReport) setBlastReport(null);
                  }}
                  style={{
                    left: `${(pos.x / 1000) * 100}%`,
                    top: `${(pos.y / 500) * 100}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer select-none font-mono text-xs ${
                    isSelected
                      ? 'bg-slate-900 border-[#00e5ff] shadow-[0_0_25px_rgba(0,229,255,0.4)] scale-110 z-30'
                      : `bg-[#090d16]/95 ${statusBorder} hover:border-white/30 hover:scale-105 z-20`
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${statusColor} ${pulseClass}`} />
                    <span className="font-bold text-white font-sans text-xs whitespace-nowrap">
                      {node.name}
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between space-x-3 text-[10px] text-slate-400">
                    <span>PR: <strong className="text-cyan-400">{node.pagerank || pagerank[node.id] || 0.2}</strong></span>
                    <span>Port: <strong className="text-slate-300">{node.port}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right: Live Blast Radius & Centrality Inspector (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-white/[0.1] shadow-2xl font-mono text-xs space-y-5">
            
            {/* Header */}
            <div className="border-b border-white/[0.06] pb-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-0.5">
                Service Intelligence Inspector
              </span>
              <h3 className="text-lg font-bold text-white font-sans">{selectedNode.name}</h3>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Tier: <span className="text-cyan-400 uppercase font-mono">{selectedNode.tier}</span> • Criticality: <strong className="text-white">{selectedNode.criticality}</strong>
              </p>
            </div>

            {/* Centrality Metrics */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">
                Graph Centrality Metrics:
              </span>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/[0.04] flex justify-between">
                <span className="text-slate-400">PageRank Importance:</span>
                <span className="text-[#00ff88] font-bold">{selectedNode.pagerank || pagerank[selectedNode.id] || 0.2}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/[0.04] flex justify-between">
                <span className="text-slate-400">Incoming Callers:</span>
                <span className="text-white font-bold">{selectedNode.in_degree || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/[0.04] flex justify-between">
                <span className="text-slate-400">Outgoing Dependencies:</span>
                <span className="text-white font-bold">{selectedNode.out_degree || 0}</span>
              </div>
            </div>

            {/* Blast Radius Section */}
            {blastReport ? (
              <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-amber-400">
                    Blast Radius Index:
                  </span>
                  <span className="text-lg font-black text-amber-300 font-mono">
                    {blastReport.blast_radius_index} / 100
                  </span>
                </div>
                
                <div className="space-y-1 text-[11px] text-slate-300 font-sans">
                  <div>Directly Affected: <strong className="text-white">{blastReport.directly_affected_services.join(', ') || 'None'}</strong></div>
                  <div>Indirect Callers: <strong className="text-white">{blastReport.indirectly_affected_services.join(', ') || 'None'}</strong></div>
                </div>

                <div className="border-t border-amber-500/20 pt-2 text-[10px] text-slate-400 font-mono">
                  Recommended Recovery Order:
                  <div className="text-[#00ff88] font-bold mt-1">
                    {blastReport.proposed_recovery_ordering.join(' ➔ ')}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950 border border-white/[0.06] text-center text-slate-400 text-xs">
                Click <strong className="text-amber-400">"Simulate Cascade"</strong> to compute real-time blast radius and cascading propagation for {selectedNode.id}.
              </div>
            )}

            {/* Quick Action */}
            <button
              onClick={() => runBlastSimulation(selectedNode.id)}
              disabled={simulating}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold font-sans text-xs flex items-center justify-center space-x-2 shadow-lg transition-all"
            >
              <Zap className="w-4 h-4" />
              <span>Simulate Incident Propagation</span>
            </button>

          </div>
        </div>

      </div>

    </div>
  );
};