import React, { useState } from 'react';
import { ShieldCheck, Award, Lock, ExternalLink, RefreshCw, CheckCircle2, Hash, Fingerprint } from 'lucide-react';

export const AuditCertificate: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const certData = {
    certId: 'REVIVE-CERT-2026-9941X',
    actionName: 'ACT-K8S-REPLICA-ISOLATE & TRAFFIC DRAIN',
    target: 'payment-gateway (Replica: payment-88x2)',
    policyApproval: 'SRE-STRICT-ALLOWLIST-POLICY #POL-084',
    triggerAnomaly: 'P99 Latency Surge > 2,450ms (Contamination 0.01)',
    verificationProbe: 'Synthetic HTTP /healthz probe: 200 OK (Latency: 82ms)',
    sha256Hash: '0x9e4a8b7f12e84c5029a1b938ff6a992bcda77413009a2588147d3cebf921',
    timestamp: '2026-11-14T17:42:19Z',
    status: 'VERIFIED & ENFORCED',
  };

  const handleCopyHash = () => {
    navigator.clipboard.writeText(certData.sha256Hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-20 bg-[#06080d] relative overflow-hidden border-t border-white/[0.06]">
      {/* Background ambient neon circles */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#00ff88]/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Cryptographic Trust Invariant</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Safe Recovery & Audit Certificates
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Every automated self-healing action and cache cleanup is sealed with an immutable SHA-256 policy audit certificate verifying zero side-effects and healthy post-action probes.
          </p>
        </div>

        {/* Certificate Card Container like in video 00:26-00:29 */}
        <div className="max-w-2xl mx-auto">
          <div className="relative group">
            {/* Glowing neon halo */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff88]/40 via-[#00e5ff]/30 to-[#00ff88]/40 rounded-3xl blur-xl opacity-70 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />

            <div className="relative rounded-3xl bg-[#090d16] border border-[#00ff88]/40 p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
              {/* Top Bar of Certificate */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-6 mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">Verification Pass</div>
                    <div className="text-lg font-bold text-white tracking-wide">Outlaw AI POLICY CERTIFICATE</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-[#00ff88]/40 text-[#00ff88] text-xs font-mono font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{certData.status}</span>
                </div>
              </div>

              {/* Certificate Body */}
              <div className="space-y-4 font-mono text-xs text-slate-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Certificate ID:</span>
                  <span className="text-white font-bold">{certData.certId}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Allowlisted Action:</span>
                  <span className="text-[#00ff88] font-bold">{certData.actionName}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Monitored Target:</span>
                  <span className="text-slate-200">{certData.target}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Policy Authorization:</span>
                  <span className="text-white">{certData.policyApproval}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Observed Symptom:</span>
                  <span className="text-amber-400">{certData.triggerAnomaly}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/[0.04]">
                  <span className="text-slate-400">Post-Action Health Probe:</span>
                  <span className="text-[#00ff88]">{certData.verificationProbe}</span>
                </div>

                {/* Cryptographic SHA-256 Hash */}
                <div className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400 flex items-center">
                      <Fingerprint className="w-3.5 h-3.5 mr-1 text-[#00ff88]" />
                      SHA-256 Audit Seal:
                    </span>
                    <button
                      onClick={handleCopyHash}
                      className="text-[11px] text-[#00ff88] hover:underline cursor-pointer"
                    >
                      {copied ? 'Copied to Clipboard!' : 'Copy Hash'}
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/[0.08] text-[10px] break-all text-slate-400 select-all">
                    {certData.sha256Hash}
                  </div>
                </div>
              </div>

              {/* Certificate Bottom Guarantee */}
              <div className="mt-8 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center">
                  <Lock className="w-3.5 h-3.5 mr-1.5 text-[#00ff88]" />
                  Zero Unallowlisted Operations • Guaranteed Rollback Ready
                </span>
                <span className="mt-2 sm:mt-0 text-slate-500">{certData.timestamp}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

