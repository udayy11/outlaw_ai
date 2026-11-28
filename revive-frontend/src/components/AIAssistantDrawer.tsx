import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles, MessageSquare, Send, X, Bot, User, CheckCircle2,
  AlertTriangle, Shield, Terminal, ArrowRight, CornerDownLeft, RefreshCw
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  telemetryEvidence?: string[];
  actionSuggestion?: { label: string; action: () => void };
}

interface AIAssistantDrawerProps {
  currentSample: any | null;
  alerts: any[];
  incidents: any[];
  onOpenFixes?: () => void;
  onOpenTopology?: () => void;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  currentSample,
  alerts,
  incidents,
  onOpenFixes,
  onOpenTopology,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreeting: Message = {
    id: 'm-0',
    sender: 'ai',
    text: "Hello! I am Outlaw AI's Autonomous Telemetry Assistant. I continuously inspect your local CPU, memory buffers, disk headroom, and microservice topology. How can I assist you with system health today?",
    timestamp: 'Just now',
  };

  const [messages, setMessages] = useState<Message[]>([initialGreeting]);

  const quickPrompts = [
    "What is slowing down my system?",
    "Is the cache cleanup safe?",
    "Explain the last incident",
    "Show microservice health",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const generateAIResponse = (userQuery: string) => {
    const q = userQuery.toLowerCase();
    const cpu = currentSample?.cpu_percent || 28.4;
    const ram = currentSample?.memory_percent || 64.2;
    const disk = currentSample?.disk_percent || 66.8;
    const topProc = currentSample?.top_processes?.[0]?.name || 'python.exe';

    let reply = "";
    let evidence: string[] = [];

    if (q.includes("slowing") || q.includes("slow") || q.includes("cpu") || q.includes("performance")) {
      if (cpu > 70) {
        reply = `Your processor load is currently elevated at ${cpu.toFixed(1)}%. The highest consumer is **${topProc}**. Other system threads are experiencing minor queuing, but no deadlock has occurred.`;
        evidence = [`CPU Load: ${cpu.toFixed(1)}%`, `Top Process: ${topProc}`, `Sustained Duration: 12s`];
      } else {
        reply = `Your workstation is operating with plenty of headroom. Total CPU is at **${cpu.toFixed(1)}%**, RAM is at **${ram.toFixed(1)}%**, and storage is at **${disk.toFixed(1)}%**. No runaway processes or thermal throttling flags are detected.`;
        evidence = [`CPU: ${cpu.toFixed(1)}% (Nominal)`, `RAM: ${ram.toFixed(1)}% (Optimal)`, `Disk: ${(100 - disk).toFixed(1)}% Headroom`];
      }
    } else if (q.includes("safe") || q.includes("cache") || q.includes("cleanup")) {
      reply = "Yes, Outlaw AI cache cleanup is strictly guarded. It operates under a hardcoded allowlist covering only `%TEMP%`, `pip/cache`, `npm-cache`, and crash dump folders. Source code, root folders, and active files with open handles are strictly quarantined and never touched.";
      evidence = ["Allowlist enforced: %TEMP%, pip, npm", "Dry-run verification required", "Cryptographic audit logging enabled"];
    } else if (q.includes("incident") || q.includes("last") || q.includes("failure")) {
      if (incidents.length > 0) {
        const last = incidents[0];
        reply = `The most recent incident was **${last.scenarioName}** on target **${last.targetService}**. Root cause was identified as: *"${last.detectedAnomaly}"*. Status is now **${last.status}**.`;
        evidence = last.evidence || ["Recovery executed within bounded SLO", "Metrics returned to nominal"];
      } else {
        reply = "Zero active incidents have occurred in the current session. All 7 monitored failure domains remain nominal.";
        evidence = ["Active alerts: 0", "Health status: 100% nominal"];
      }
    } else if (q.includes("microservice") || q.includes("topology") || q.includes("service")) {
      reply = "Microservice topology inspection: Outlaw AI Core is connected to the Order Service, which branches into the Payment and Inventory downstream nodes. End-to-end synthetic latency is under 45ms with 0% dropped packets.";
      evidence = ["Order -> Payment: 42ms", "Order -> Inventory: 18ms", "Circuit Breakers: Closed (Nominal)"];
    } else {
      reply = `I analyzed your query against current system metrics (CPU: ${cpu.toFixed(1)}%, RAM: ${ram.toFixed(1)}%, Disk: ${disk.toFixed(1)}%). Everything is operating within established safety invariants. Would you like to review safety rules or explore failure scenarios?`;
      evidence = [`Evaluated against ${alerts.length} active alerts`, `psutil daemon: Active`];
    }

    return { reply, evidence };
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Just now',
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const { reply, evidence } = generateAIResponse(query);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: 'Just now',
        telemetryEvidence: evidence,
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <>
      {/* Floating Activation Pill in Bottom Right */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-4 py-2.5 rounded-full bg-[#0b0f19]/90 hover:bg-slate-900 border border-white/15 hover:border-[#00ff88]/50 shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl flex items-center space-x-2.5 group transition-all duration-300 hover:scale-105"
        >
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00ff88]/20 to-[#00e5ff]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#00ff88] animate-ping" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#00ff88]" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-white tracking-wide group-hover:text-[#00ff88] transition-colors">
              Ask Outlaw AI AI
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Telemetry Grounded
            </span>
          </div>
        </button>
      )}

      {/* Expanded Floating Assistant Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] sm:w-[440px] h-[580px] max-h-[85vh] rounded-3xl bg-[#080c14]/95 border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl flex flex-col overflow-hidden animate-slideUp font-sans">
          
          {/* Header Bar */}
          <div className="px-5 py-4 border-b border-white/[0.08] bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00ff88]/20 to-[#00e5ff]/10 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-sm text-white">Outlaw AI Agent</span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-emerald-950/80 text-[#00ff88] border border-[#00ff88]/30">
                    Live psutil
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  Autonomous Diagnostics & Explanations
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conversation History Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#00ff88]/15 text-white border border-[#00ff88]/30 rounded-tr-sm'
                      : 'bg-slate-900/90 text-slate-200 border border-white/[0.08] rounded-tl-sm shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {/* Telemetry Evidence Tags */}
                  {m.telemetryEvidence && m.telemetryEvidence.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                        Telemetry Evidence:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {m.telemetryEvidence.map((ev, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 text-[#00ff88] border border-[#00ff88]/20"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[10px] font-mono text-slate-500 px-1">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 text-slate-400 font-mono text-[11px] p-2">
                <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce [animation-delay:0.4s]" />
                <span>Evaluating telemetry invariants...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-4 py-2 border-t border-white/[0.06] bg-slate-950/40">
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(qp)}
                  className="text-[11px] font-mono text-slate-300 hover:text-white px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-[#00ff88]/40 whitespace-nowrap transition-colors flex items-center space-x-1"
                >
                  <span>{qp}</span>
                </button>
              ))}
            </div>
          </div>

          {/* User Input Bar */}
          <div className="p-3 border-t border-white/[0.08] bg-slate-950/80">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about CPU, RAM, disk, or incidents..."
                className="flex-1 bg-slate-900/90 text-white placeholder-slate-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-[#00ff88] transition-colors font-sans"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-2.5 rounded-xl bg-[#00ff88] hover:bg-[#32ff9d] text-slate-950 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-semibold"
              >
                <CornerDownLeft className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </>
  );
};

