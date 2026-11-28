import React, { useState } from 'react';
import {
  HardDrive, Trash2, ShieldCheck, CheckCircle2, AlertTriangle, Lock,
  RefreshCw, Sliders, AlertOctagon, Check, ArrowRight, Info, Zap
} from 'lucide-react';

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

interface FixIssuesViewProps {
  cacheItems: CacheItem[];
  alerts: AlertItem[];
  isScanning: boolean;
  onRescanCache: () => void;
  onToggleCacheItem: (id: string) => void;
  onExecuteCleanup: (paths: string[], dryRun: boolean) => Promise<any>;
}

export const FixIssuesView: React.FC<FixIssuesViewProps> = ({
  cacheItems,
  alerts,
  isScanning,
  onRescanCache,
  onToggleCacheItem,
  onExecuteCleanup,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'recommended' | 'automated' | 'protected'>('recommended');
  const [isDryRun, setIsDryRun] = useState(true);
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<any | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const selectedSafeItems = cacheItems.filter(i => i.selected && i.category !== 'protected');
  const selectedSizeMb = selectedSafeItems.reduce((acc, curr) => acc + curr.size_mb, 0);
  const selectedPaths = selectedSafeItems.map(i => i.path);

  const handleConfirmClean = async () => {
    setShowConfirmModal(false);
    setIsCleaning(true);
    try {
      const result = await onExecuteCleanup(selectedPaths, isDryRun);
      setCleanupResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto py-6">
      
      {/* Title & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Fix & Optimize
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-mono mt-0.5">
            Transparent, allowlisted actions with guarded dry-runs and post-cleanup verification.
          </p>
        </div>

        {/* Dry Run Guard Switch */}
        <div className="flex items-center space-x-2 bg-slate-900/90 px-3.5 py-1.5 rounded-xl border border-white/10 font-mono text-xs w-fit">
          <span className="text-slate-400">Dry-Run Preview:</span>
          <button
            onClick={() => setIsDryRun(!isDryRun)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
              isDryRun ? 'bg-[#00ff88] text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isDryRun ? 'ENABLED (Safe)' : 'DISABLED'}
          </button>
        </div>
      </div>

      {/* Sub Tabs: Recommended vs Automated vs Protected */}
      <div className="flex space-x-2 font-mono text-xs border-b border-white/[0.06] pb-3">
        <button
          onClick={() => setActiveSubTab('recommended')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'recommended'
              ? 'bg-[#00ff88] text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          Recommended Fixes ({selectedSafeItems.length})
        </button>

        <button
          onClick={() => setActiveSubTab('automated')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'automated'
              ? 'bg-[#00e5ff] text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          Automated Threshold Rules ({alerts.length})
        </button>

        <button
          onClick={() => setActiveSubTab('protected')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'protected'
              ? 'bg-purple-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          Protected Boundaries (2)
        </button>
      </div>

      {/* Success Banner */}
      {cleanupResult && (
        <div className="p-5 rounded-2xl bg-emerald-950/80 border border-[#00ff88]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-200">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-[#00ff88] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#00ff88] text-sm">
                {cleanupResult.dry_run ? 'Dry-Run Simulation Verified' : 'Guarded Purge Completed & Verified!'}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Processed {cleanupResult.mb_reclaimed} MB ({cleanupResult.files_deleted} files, {cleanupResult.files_skipped} locked files safely skipped).
              </p>
            </div>
          </div>
          <button
            onClick={() => setCleanupResult(null)}
            className="text-xs text-[#00ff88] hover:underline font-mono"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* SUBTAB 1: RECOMMENDED (CACHE CLEANER WORKFLOW) */}
      {activeSubTab === 'recommended' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/[0.08] shadow-xl font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 mb-6 gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <HardDrive className="w-4 h-4 text-[#00ff88]" />
                  <span>Approved Cache Inventory (Read-Only Scan)</span>
                </h3>
                <p className="text-slate-400 text-[11px] mt-0.5 font-sans">
                  Section 4 workflow: Review candidates, select items, and purge only allowlisted temporary files.
                </p>
              </div>

              <button
                onClick={onRescanCache}
                disabled={isScanning}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 flex items-center space-x-1.5 transition-colors w-fit"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                <span>Rescan</span>
              </button>
            </div>

            {/* Candidate Items List */}
            <div className="divide-y divide-white/[0.04]">
              {cacheItems
                .filter(i => i.category !== 'protected')
                .map(item => {
                  const isSafe = item.category === 'safe';
                  return (
                    <div key={item.id} className="py-4 flex items-center justify-between hover:bg-white/[0.02] px-2 rounded-xl transition-colors">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => onToggleCacheItem(item.id)}
                          className="w-4 h-4 rounded accent-[#00ff88] cursor-pointer"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-white">{item.path}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                              isSafe
                                ? 'bg-emerald-950 text-[#00ff88] border border-[#00ff88]/30'
                                : 'bg-amber-950 text-amber-400 border border-amber-800'
                            }`}>
                              {item.category.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 font-sans">{item.description}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-4 font-mono">
                        <div className="font-bold text-white">{item.size_mb} MB</div>
                        <div className="text-[10px] text-slate-500">{item.file_count} files • {item.last_modified}</div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Action Bar */}
            <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-slate-300">
                <span className="text-slate-500">Selected Safe Candidates: </span>
                <strong className="text-[#00ff88] text-sm">{selectedSizeMb.toFixed(1)} MB</strong>
                <span className="text-slate-500 ml-2">({(selectedSizeMb / 1024).toFixed(2)} GB reclaimable)</span>
              </div>

              <button
                disabled={selectedPaths.length === 0 || isCleaning}
                onClick={() => setShowConfirmModal(true)}
                className="px-6 py-2.5 rounded-full font-bold uppercase tracking-wider text-slate-950 bg-[#00ff88] hover:bg-[#32ff9d] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center space-x-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDryRun ? 'Run Dry-Run Preview' : 'Approve & Purge Selected'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: AUTOMATED THRESHOLD RULES */}
      {activeSubTab === 'automated' && (
        <div className="space-y-4 font-mono text-xs">
          {alerts.length > 0 ? (
            alerts.map((al, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <span className="text-amber-400 font-bold text-sm flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{al.rule_name}</span>
                  </span>
                  <span className="text-slate-500">{al.timestamp}</span>
                </div>
                <p className="text-slate-300 text-xs font-sans leading-relaxed">{al.explanation}</p>
                {al.evidence && al.evidence.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04] text-[11px] text-[#00ff88]">
                    <strong>Evaluated Evidence: </strong> {al.evidence.join(' | ')}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-12 rounded-3xl bg-slate-950/60 border border-white/[0.06] text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#00ff88] mx-auto" />
              <h3 className="text-base font-bold text-white">No Active Threshold Breaches</h3>
              <p className="text-xs text-slate-400 font-sans max-w-md mx-auto">
                Host CPU, RAM, and Disk utilization are all operating within safe baseline parameters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: PROTECTED BOUNDARIES */}
      {activeSubTab === 'protected' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="p-6 rounded-2xl bg-slate-950/80 border border-red-500/30 space-y-4">
            <div className="flex items-center space-x-2 text-red-400 font-bold text-sm">
              <Lock className="w-4 h-4" />
              <span>Strict Security & Reliability Boundaries (Never Touched)</span>
            </div>
            <p className="text-slate-300 font-sans leading-relaxed">
              In accordance with Section 4 and Section 9 of the system architecture, Outlaw AI policy engine permanently blacklists and protects the following targets from any cleanup or modification:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04]">
                <strong className="text-white block mb-1">Windows SAM & Credentials</strong>
                <span className="text-slate-400">Operating system authorization tokens and security SAM keys.</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04]">
                <strong className="text-white block mb-1">Browser Cookies & Sessions</strong>
                <span className="text-slate-400">Active user logins, session tokens, and passwords are never deleted.</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04]">
                <strong className="text-white block mb-1">Active Database Files</strong>
                <span className="text-slate-400">PostgreSQL, SQLite, and MongoDB data directories are completely excluded.</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-white/[0.04]">
                <strong className="text-white block mb-1">User Personal Documents</strong>
                <span className="text-slate-400">Desktop, Documents, Downloads, and cloud drives (OneDrive, Dropbox) are ignored.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-[#00ff88]/40 p-6 font-mono text-xs space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-amber-400 font-bold text-sm">
              <AlertOctagon className="w-5 h-5 shrink-0" />
              <span>Explicit Approval Required</span>
            </div>

            <p className="text-slate-300 leading-relaxed font-sans">
              You are authorizing cleanup on <strong>{selectedSizeMb.toFixed(1)} MB</strong> across {selectedPaths.length} allowlisted locations.
            </p>

            <div className="p-3 rounded-xl bg-slate-950 border border-white/[0.06] space-y-1 text-[11px] text-slate-400">
              <div>• Mode: <strong className="text-[#00e5ff]">{isDryRun ? 'DRY-RUN (Simulated)' : 'ACTUAL DISK PURGE'}</strong></div>
              <div>• System credentials: <strong className="text-[#00ff88]">EXCLUDED</strong></div>
              <div>• Locked / In-use files: <strong className="text-[#00ff88]">SAFELY SKIPPED</strong></div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClean}
                className="flex-1 py-2.5 rounded-xl font-bold bg-[#00ff88] text-slate-950 hover:bg-[#32ff9d] transition-all shadow-[0_0_15px_rgba(0,255,136,0.3)]"
              >
                Confirm & Clean
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

