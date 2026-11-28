import React, { useState } from 'react';
import { CORE_FAILURE_SCENARIOS } from '../data/mockData';
import { FailureScenario } from '../types';
import { Shield, Play, AlertCircle, ArrowRight, CheckCircle2, Server, Filter } from 'lucide-react';

interface FailureScenariosMatrixProps {
  onSelectScenario: (scenario: FailureScenario) => void;
}

export const FailureScenariosMatrix: React.FC<FailureScenariosMatrixProps> = ({ onSelectScenario }) => {
  const [filter, setFilter] = useState<'All' | 'Payment' | 'Order' | 'Inventory'>('All');
  const [selectedCardId, setSelectedCardId] = useState<number>(1);

  const filteredScenarios = CORE_FAILURE_SCENARIOS.filter(s => {
    if (filter === 'All') return true;
    return s.target === filter;
  });

  return (
    <section id="scenarios" className="py-24 bg-[#07090e] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <Server className="w-3.5 h-3.5" />
            <span>Deterministic Failure Validation</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Seven Core Failure Scenarios
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            From Section 3 of the system architecture. Each failure scenario is rigorously modeled with real-time detection signatures, blast radius prediction, and policy-allowlisted recovery.
          </p>
        </div>

        {/* Filter Tabs like in video 00:30-00:32 */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {(['All', 'Payment', 'Order', 'Inventory'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-5 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-200 ${
                filter === tab
                  ? 'bg-[#00ff88] text-slate-950 font-bold shadow-[0_0_20px_rgba(0,255,136,0.3)]'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-white/[0.08] hover:border-white/20'
              }`}
            >
              {tab === 'All' ? 'All 7 Scenarios' : `${tab} Service`}
            </button>
          ))}
        </div>

        {/* Scenarios Grid / Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScenarios.map((scenario) => {
            const isSelected = selectedCardId === scenario.id;
            return (
              <div
                key={scenario.id}
                onClick={() => setSelectedCardId(scenario.id)}
                className={`rounded-2xl p-6 transition-all duration-300 relative cursor-pointer border flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#0f172a] to-[#090d16] border-[#00ff88] shadow-[0_0_30px_rgba(0,255,136,0.15)] ring-1 ring-[#00ff88]/50'
                    : 'bg-slate-900/50 border-white/[0.06] hover:border-white/20 hover:bg-slate-900/80'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-[#00ff88] font-bold px-2 py-0.5 rounded bg-emerald-950/60 border border-[#00ff88]/30">
                      Scenario #{scenario.id}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      Target: {scenario.target}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2">{scenario.name}</h3>
                  <p className="text-xs text-slate-400 mb-5 leading-relaxed">{scenario.description}</p>

                  {/* Observed Symptoms */}
                  <div className="mb-4">
                    <div className="text-[11px] font-mono uppercase text-slate-500 mb-1.5 font-semibold">Observed Symptoms:</div>
                    <ul className="space-y-1">
                      {scenario.symptoms.map((symptom, sIdx) => (
                        <li key={sIdx} className="text-xs text-slate-300 flex items-start space-x-1.5">
                          <span className="text-red-400 mt-0.5">•</span>
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Expected Detection */}
                  <div className="mb-4 p-3 rounded-xl bg-slate-950/80 border border-white/[0.04]">
                    <div className="text-[10px] font-mono uppercase text-[#00e5ff] mb-1 font-semibold">Expected AI Detection:</div>
                    <p className="text-xs text-slate-300 leading-normal">{scenario.expectedDetection}</p>
                  </div>

                  {/* Recovery Action & Verification */}
                  <div className="mb-5 space-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 font-mono text-[11px]">Allowlisted Action: </span>
                      <span className="text-[#00ff88] font-mono text-[11px] font-medium block mt-0.5">{scenario.allowlistedActionId}</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      <span className="text-slate-500 font-mono">Verification: </span>
                      {scenario.verificationCheck}
                    </div>
                  </div>
                </div>

                {/* Simulate Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectScenario(scenario);
                  }}
                  className="w-full mt-4 py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase tracking-wider bg-slate-800 hover:bg-[#00ff88] hover:text-slate-950 text-white transition-all flex items-center justify-center space-x-2 border border-white/10 hover:border-[#00ff88] group"
                >
                  <Play className="w-3.5 h-3.5 text-[#00ff88] group-hover:text-slate-950 transition-colors" />
                  <span>Simulate in Command Center</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
