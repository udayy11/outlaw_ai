import React, { useState } from 'react';
import {
  Clock, ShieldCheck, CheckCircle2, HardDrive, Zap, Trash2,
  FileText, Download, Filter, RefreshCw, Check, AlertOctagon, Terminal
} from 'lucide-react';
import { IncidentRecord } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface ActivityViewProps {
  incidents: IncidentRecord[];
  onRefresh: () => void;
}

export const ActivityView: React.FC<ActivityViewProps> = ({ incidents, onRefresh }) => {
  const [filter, setFilter] = useState<'all' | 'cleanups' | 'anomalies' | 'pending'>('all');
  const [selectedIncident, setSelectedIncident] = useState<IncidentRecord | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const filtered = incidents.filter(inc => {
    if (filter === 'all') return true;
    if (filter === 'cleanups') return inc.scenarioName.toLowerCase().includes('cache');
    if (filter === 'anomalies') return !inc.scenarioName.toLowerCase().includes('cache') && inc.status !== 'Awaiting Approval';
    if (filter === 'pending') return inc.status === 'Awaiting Approval';
    return true;
  });

  const handleApproveIncident = async (incId: string) => {
    setApprovingId(incId);
    try {
      const res = await fetch(`${API_BASE}/api/agents/incidents/${incId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident_id: incId, approved_by: 'Operator Web Console' })
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error("Failed to approve incident:", e);
    } finally {
      setApprovingId(null);
    }
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(incidents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `revive-audit-log-${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Activity & Cryptographic Audit Ledger
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950/80 text-purple-300 border border-purple-800">
              Live Persistence Store
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
            Immutable chronological record of telemetry anomalies, agent diagnostic reports, approved remediations, and SHA-256 seals.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportJson}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 font-mono text-xs flex items-center space-x-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={onRefresh}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 font-mono text-xs flex items-center space-x-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 font-mono text-xs border-b border-white/[0.06] pb-3">
        {(['all', 'anomalies', 'cleanups', 'pending'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl transition-all capitalize ${
              filter === tab
                ? 'bg-white/15 text-white font-bold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {tab === 'pending' ? 'Pending Approval' : tab}
          </button>
        ))}
      </div>

      {/* Timeline Items */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-slate-400 font-mono text-xs">
            No incident records found matching current filter.
          </div>
        ) : (
          filtered.map(inc => {
            const isSimulation = inc.targetService.toLowerCase().includes('gateway') || inc.targetService.toLowerCase().includes('order') || inc.targetService.toLowerCase().includes('inventory') || inc.targetService.includes('SVC');
            const isCleanup = inc.scenarioName.toLowerCase().includes('cache');
            const isPending = inc.status === 'Awaiting Approval';

            return (
              <div
                key={inc.id}
                className={`glass-card rounded-2xl p-6 border transition-all font-mono text-xs space-y-3 ${
                  isPending ? 'border-amber-500/50 bg-amber-950/20' : 'border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.04] pb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isCleanup ? 'bg-[#00ff88]/10 text-[#00ff88]' : isPending ? 'bg-amber-500/10 text-amber-400' : 'bg-[#00e5ff]/10 text-[#00e5ff]'
                    }`}>
                      {isCleanup ? <Trash2 className="w-4 h-4" /> : isPending ? <AlertOctagon className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    </div>
                    <div>
                      <span className="font-bold text-white text-sm">{inc.scenarioName}</span>
                      <span className="text-slate-500 ml-2 font-mono">[{inc.id}]</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      isPending
                        ? 'bg-amber-950 text-amber-300 border border-amber-600 animate-pulse'
                        : isSimulation
                        ? 'bg-purple-950/80 text-purple-300 border border-purple-800'
                        : 'bg-emerald-950/80 text-[#00ff88] border border-[#00ff88]/30'
                    }`}>
                      {inc.status}
                    </span>
                    <span className="text-[11px] text-slate-500">{inc.timestamp}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-300">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Observed Symptom:</span>
                    <p className="font-sans text-xs">{inc.detectedAnomaly}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Remediation Policy:</span>
                    <p className="font-sans text-xs text-[#00ff88]">{inc.proposedAction}</p>
                  </div>
                </div>

                {/* Operator Approval Action if pending */}
                {isPending && (
                  <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 flex items-center justify-between">
                    <span className="text-amber-200 text-xs font-sans">
                      This action has been marked <strong>disruptive</strong> and is awaiting human operator authorization.
                    </span>
                    <button
                      onClick={() => handleApproveIncident(inc.id)}
                      disabled={approvingId === inc.id}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-sans text-xs flex items-center space-x-1.5 shadow-md transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{approvingId === inc.id ? 'Approving...' : 'Authorize Execution'}</span>
                    </button>
                  </div>
                )}

                {/* Footer Audit Proof */}
                <div className="pt-2 border-t border-white/[0.04] flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
                  <span>Signer: <strong className="text-slate-300">{inc.approvedBy}</strong></span>
                  <span className="text-slate-400 select-all font-mono">Seal: {inc.auditHash}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};