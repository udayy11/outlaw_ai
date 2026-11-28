import React, { useState } from 'react';
import { TIMELINE_MILESTONES } from '../data/mockData';
import { History, CheckCircle2, Clock, GitCommit, Sparkles } from 'lucide-react';

export const EvolutionTimeline: React.FC = () => {
  const [selectedMilestone, setSelectedMilestone] = useState(3); // Default to 'Present'

  return (
    <section id="timeline" className="py-24 bg-[#05070a] relative overflow-hidden border-t border-white/[0.06]">
      {/* Background ambient glow & grid */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-[#00ff88]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] mb-4">
            <History className="w-3.5 h-3.5" />
            <span>Evolutionary Journey</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            From Manual Scripts to Outlaw AI
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Systems engineering has shifted from midnight pager panics and unverified scripts to deterministic, evidence-based autonomous self-healing.
          </p>
        </div>

        {/* Timeline Axis Line like in video 01:03-01:11 */}
        <div className="relative mb-14 max-w-4xl mx-auto">
          {/* Connecting line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-[#00ff88]/50 to-[#00ff88] -translate-y-1/2 transition-all duration-500"
            style={{ width: `${(selectedMilestone / (TIMELINE_MILESTONES.length - 1)) * 100}%` }}
          />

          {/* Milestone Nodes */}
          <div className="relative flex justify-between items-center">
            {TIMELINE_MILESTONES.map((item, idx) => {
              const isSelected = selectedMilestone === idx;
              const isPassed = selectedMilestone >= idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedMilestone(idx)}
                  className="flex flex-col items-center group focus:outline-none"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                      isSelected
                        ? 'bg-[#00ff88] text-slate-950 border-[#00ff88] shadow-[0_0_25px_rgba(0,255,136,0.6)] scale-125'
                        : isPassed
                        ? 'bg-slate-900 text-[#00ff88] border-[#00ff88]/60 hover:scale-110'
                        : 'bg-slate-950 text-slate-500 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <span className="font-mono text-xs font-bold">{idx + 1}</span>
                  </div>
                  <span
                    className={`mt-3 font-mono text-xs font-semibold tracking-wider transition-colors ${
                      isSelected ? 'text-[#00ff88]' : 'text-slate-400 group-hover:text-white'
                    }`}
                  >
                    {item.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Milestone Detail Card */}
        {(() => {
          const item = TIMELINE_MILESTONES[selectedMilestone];
          return (
            <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-8 sm:p-10 border border-[#00ff88]/30 shadow-2xl relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <span className="text-xs font-mono text-[#00ff88] uppercase tracking-widest font-bold">
                    Era: {item.year}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1">{item.phase}</h3>
                </div>
                <div className="px-3 py-1.5 rounded-full bg-slate-900 border border-white/10 text-xs font-mono text-slate-300">
                  {item.stats}
                </div>
              </div>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                {item.description}
              </p>

              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center text-[#00ff88]">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  {selectedMilestone === 3 ? 'Current Architecture: Outlaw AI Engine' : 'Legacy Architectural Phase'}
                </span>
                <span>Click nodes above to inspect</span>
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
};

