import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Volume2, VolumeX, Shield, Activity, Cpu, GitBranch, Sparkles } from 'lucide-react';

interface IntroSplashProps {
  onComplete: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete }) => {
  // Intro Phases: 'hero' (Outlaw AI opening) -> 'stats' (upward transition, blue bubbles, slide-in 94%)
  const [phase, setPhase] = useState<'hero' | 'stats'>('hero');
  const [isFading, setIsFading] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleEnterPlatform = () => {
    setIsFading(true);
    setTimeout(() => {
      onComplete();
    }, 600);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        handleEnterPlatform();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Auto-transition from Hero stage to Stats stage after 3.2 seconds
    const phaseTimer = setTimeout(() => {
      setPhase('stats');
    }, 3200);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(phaseTimer);
    };
  }, []);

  // Canvas Motion Engine: Ambient Stardust, Cosmic Electric Halo, and Fluid Luminous Cyan-Blue Bubbles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // 1. Ambient Background Stars
    const starCount = 90;
    const stars: Array<{
      x: number;
      y: number;
      radius: number;
      speedX: number;
      speedY: number;
      alpha: number;
      pulseSpeed: number;
    }> = [];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.4,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.6 + 0.2,
        pulseSpeed: Math.random() * 0.02 + 0.005,
      });
    }

    // 2. Fluid Dimensional Luminous Bubbles (Cyan / Electric-Blue)
    const bubbleCount = 28;
    const bubbles: Array<{
      x: number;
      y: number;
      targetRadius: number;
      currentRadius: number;
      speedY: number;
      wobbleSpeed: number;
      wobbleOffset: number;
      hue: number;
      alpha: number;
      highlightOffset: number;
    }> = [];

    for (let i = 0; i < bubbleCount; i++) {
      const radius = Math.random() * 40 + 16;
      bubbles.push({
        x: Math.random() * width,
        y: height + Math.random() * 200,
        targetRadius: radius,
        currentRadius: 0,
        speedY: Math.random() * 1.2 + 0.6,
        wobbleSpeed: Math.random() * 0.03 + 0.015,
        wobbleOffset: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.4 ? 186 : 210, // Cyan (#00e5ff) to Electric Blue (#0284c7)
        alpha: Math.random() * 0.45 + 0.25,
        highlightOffset: radius * 0.35,
      });
    }

    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.012;

      const centerX = width / 2;
      const centerY = height * 0.42;

      // --- Cosmic Ambient Radial Glow ---
      const ambientGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        width * 0.05,
        centerX,
        centerY,
        width * 0.55
      );
      ambientGlow.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
      ambientGlow.addColorStop(0.5, 'rgba(2, 132, 199, 0.06)');
      ambientGlow.addColorStop(1, 'rgba(2, 4, 10, 0)');
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, width, height);

      // --- Draw Ambient Stars ---
      stars.forEach((s) => {
        s.x += s.speedX;
        s.y += s.speedY;
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height;
        if (s.y > height) s.y = 0;

        const currentAlpha = Math.max(0.1, Math.min(0.85, s.alpha + Math.sin(time * 5 + s.x) * 0.2));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${currentAlpha})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 4;
        ctx.fill();
      });

      // --- Subtle Luminous Center Portal Halo (Hero Stage) ---
      const haloRadius = Math.min(width, height) * 0.24;
      ctx.save();
      ctx.translate(centerX, centerY);

      // Outer Pulsing Ring
      ctx.beginPath();
      ctx.arc(0, 0, haloRadius * (1 + Math.sin(time * 2) * 0.03), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.stroke();

      // Rotating Electric Arcs
      ctx.rotate(time * 0.4);
      for (let k = 0; k < 6; k++) {
        const startAng = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius * 0.98, startAng, startAng + 0.4);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();

      // --- Render Fluid Luminous Bubbles (Especially prominent during 'stats' phase) ---
      bubbles.forEach((b) => {
        // Grow radius into view
        if (b.currentRadius < b.targetRadius) {
          b.currentRadius += (b.targetRadius - b.currentRadius) * 0.05;
        }

        b.y -= b.speedY;
        const wobbleX = Math.sin(time * 2 + b.wobbleOffset) * 1.5;
        b.x += wobbleX;

        // Reset bubble when reaching top
        if (b.y < -b.targetRadius * 2) {
          b.y = height + b.targetRadius * 2;
          b.x = Math.random() * width;
        }

        // Only draw visible bubbles
        if (b.y < height + b.targetRadius && b.y > -b.targetRadius) {
          ctx.save();
          ctx.translate(b.x, b.y);

          // Volumetric Bubble Gradient (Deep electric cyan outer to translucent glass inner)
          const bubbleGrad = ctx.createRadialGradient(
            -b.highlightOffset * 0.3,
            -b.highlightOffset * 0.3,
            b.currentRadius * 0.1,
            0,
            0,
            b.currentRadius
          );
          bubbleGrad.addColorStop(0, `hsla(${b.hue}, 95%, 85%, ${b.alpha * 0.9})`);
          bubbleGrad.addColorStop(0.4, `hsla(${b.hue}, 90%, 65%, ${b.alpha * 0.45})`);
          bubbleGrad.addColorStop(0.85, `hsla(${b.hue}, 95%, 50%, ${b.alpha * 0.25})`);
          bubbleGrad.addColorStop(1, `hsla(${b.hue}, 100%, 60%, ${b.alpha * 0.85})`);

          // Draw main bubble body
          ctx.beginPath();
          ctx.arc(0, 0, b.currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = bubbleGrad;
          ctx.shadowColor = `hsl(${b.hue}, 100%, 60%)`;
          ctx.shadowBlur = 14;
          ctx.fill();

          // Bubble Rim Glow
          ctx.strokeStyle = `hsla(${b.hue}, 100%, 80%, ${b.alpha * 0.8})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Specular Highlighting (Glossy Refraction Dot)
          ctx.beginPath();
          ctx.ellipse(
            -b.highlightOffset * 0.45,
            -b.highlightOffset * 0.45,
            b.currentRadius * 0.25,
            b.currentRadius * 0.15,
            Math.PI / 4,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 6;
          ctx.fill();

          ctx.restore();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 w-screen h-screen z-50 bg-[#02040a] flex flex-col justify-between overflow-hidden select-none transition-opacity duration-700 ${
        isFading ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* 100% Original High-Performance Motion Canvas (No External Video, No Third-Party Branding) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Cinematic Ambient Radial Depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#02040a_90%)] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#02040a] via-transparent to-[#02040a]/80 pointer-events-none" />

      {/* ========================================================
          1. TOP NAVIGATION / STATUS BAR
          ======================================================== */}
      <div className="relative z-30 w-full px-6 sm:px-12 pt-6 sm:pt-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] shadow-[0_0_12px_#00ff88] animate-pulse" />
          <div className="flex flex-col">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-white font-bold">
              Outlaw AI PLATFORM
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Autonomous Infrastructure Intelligence // v2.4.0
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 backdrop-blur-md transition-all shadow-lg hover:border-cyan-500/50"
            title={isMuted ? 'Sound FX Off' : 'Sound FX On'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          <button
            onClick={handleEnterPlatform}
            className="px-6 py-2.5 rounded-full bg-slate-900/90 hover:bg-white text-white hover:text-slate-950 font-mono text-xs font-bold tracking-wider uppercase border border-white/20 hover:border-white backdrop-blur-xl transition-all duration-300 shadow-[0_0_25px_rgba(0,0,0,0.8)] flex items-center space-x-2 group hover:scale-[1.02]"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            <span className="text-[10px] text-slate-400 group-hover:text-slate-800 ml-1 hidden sm:inline">(Esc)</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          2. Outlaw AI BRANDING (CHOREOGRAPHED MOTION)
          - Phase 'hero': Centered majestically on screen with clean backdrop
          - Phase 'stats': Smoothly slides upward into elegant top anchor
          ======================================================== */}
      <div
        className={`relative z-30 flex flex-col items-center justify-center text-center px-4 transition-all duration-1000 ease-out ${
          phase === 'hero'
            ? 'my-auto translate-y-0 opacity-100 scale-100'
            : 'mt-6 sm:mt-10 -translate-y-2 opacity-95 scale-90 sm:scale-95'
        }`}
      >
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/35 text-cyan-300 text-[11px] font-mono font-medium tracking-widest uppercase backdrop-blur-md mb-3 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>AUTONOMOUS INFRASTRUCTURE INTELLIGENCE</span>
        </div>

        <h1 className="font-mono text-5xl sm:text-7xl md:text-8xl font-black tracking-[0.12em] sm:tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400 drop-shadow-[0_0_45px_rgba(255,255,255,0.45)]">
          OUTLAW AI
        </h1>

        <p className="mt-3 max-w-2xl text-xs sm:text-sm md:text-base text-slate-300 font-sans font-light tracking-wide px-4 drop-shadow">
          Predictive Failure Radar • TF-IDF Vector Root Cause • Topology Blast Radius • Sandboxed Self-Healing
        </p>

        {/* Phase Hero Subtle Action Cue */}
        {phase === 'hero' && (
          <div className="mt-10 flex flex-col items-center animate-bounce">
            <span className="font-mono text-[11px] tracking-widest text-slate-400 uppercase">
              Initializing Intelligence Radar...
            </span>
          </div>
        )}
      </div>

      {/* ========================================================
          3. STAGE 2: 94% STATISTIC SLIDE-IN FROM BOTTOM EFFECT
          - Hidden during 'hero' phase
          - Slides up smoothly with glowing bubbles and telemetry curve during 'stats' phase
          ======================================================== */}
      <div
        className={`relative z-30 w-full px-4 sm:px-12 pb-6 sm:pb-8 flex flex-col items-center transition-all duration-1000 ease-out transform ${
          phase === 'stats'
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-32 pointer-events-none'
        }`}
      >
        <div className="w-full max-w-5xl backdrop-blur-2xl bg-slate-950/85 border border-cyan-500/35 rounded-3xl p-5 sm:p-8 shadow-[0_0_70px_rgba(14,165,233,0.3)] relative overflow-hidden">
          
          {/* Subtle Ambient Backlight */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-gradient-to-b from-cyan-500/20 to-transparent blur-3xl pointer-events-none" />

          {/* Impact Headline */}
          <div className="text-center relative z-10 mb-2">
            <p className="text-xs sm:text-sm font-mono uppercase tracking-wider text-slate-300">
              With <span className="text-cyan-400 font-bold">Outlaw AI 4-Agent Autonomous Intelligence</span>, Incident MTTR drops by
            </p>
            <div className="relative inline-block mt-0.5">
              <span className="text-5xl sm:text-7xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 drop-shadow-[0_0_35px_rgba(56,189,248,0.9)]">
                94%
              </span>
            </div>
          </div>

          {/* Full-Width Glowing Telemetry Sine Wave with Nodes & Drop Rays */}
          <div className="relative w-full h-24 sm:h-28 my-1">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 120" preserveAspectRatio="none">
              <defs>
                <linearGradient id="neonWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.3" />
                  <stop offset="25%" stopColor="#38bdf8" stopOpacity="1" />
                  <stop offset="50%" stopColor="#00e5ff" stopOpacity="1" />
                  <stop offset="75%" stopColor="#2dd4bf" stopOpacity="1" />
                  <stop offset="100%" stopColor="#00ff88" stopOpacity="0.8" />
                </linearGradient>

                <linearGradient id="rayDropGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>

                <filter id="waveGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Vertical Guide Rays */}
              {[120, 280, 480, 680, 880].map((rx, idx) => {
                const ry = idx % 2 === 0 ? 70 : 45;
                return (
                  <line
                    key={idx}
                    x1={rx}
                    y1={ry}
                    x2={rx}
                    y2={120}
                    stroke="url(#rayDropGrad)"
                    strokeWidth="1.5"
                    strokeDasharray="2 3"
                  />
                );
              })}

              {/* Dynamic Wave Curve */}
              <path
                d="M 0,85 Q 160,25 280,45 T 560,75 T 780,45 Q 890,25 1000,55"
                fill="none"
                stroke="url(#neonWaveGrad)"
                strokeWidth="3.5"
                filter="url(#waveGlowFilter)"
              />

              {/* Luminous Pulsing Nodes */}
              {[
                { cx: 120, cy: 70 },
                { cx: 280, cy: 45 },
                { cx: 480, cy: 68 },
                { cx: 680, cy: 62 },
                { cx: 880, cy: 40 },
              ].map((node, i) => (
                <g key={i}>
                  <circle cx={node.cx} cy={node.cy} r="8" fill="#38bdf8" opacity="0.3" className="animate-ping" />
                  <circle cx={node.cx} cy={node.cy} r="5" fill="#ffffff" stroke="#00e5ff" strokeWidth="2.5" filter="url(#waveGlowFilter)" />
                </g>
              ))}
            </svg>
          </div>

          {/* Multi-Agent Live Readiness Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800/80 text-[11px] font-mono">
            <div className="flex items-center space-x-2 text-slate-300">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <span>Agent 1: 30m Radar</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span>Agent 2: TF-IDF RCA</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-300">
              <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
              <span>Agent 3: Blast Radius</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-300">
              <Shield className="w-3.5 h-3.5 text-teal-400" />
              <span>Agent 4: Safe Self-Heal</span>
            </div>
          </div>
        </div>

        {/* Big Glow Call To Action */}
        <div className="mt-5">
          <button
            onClick={handleEnterPlatform}
            className="px-10 py-3.5 rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 hover:from-sky-300 hover:to-teal-300 text-slate-950 font-mono text-sm font-black tracking-widest uppercase transition-all duration-300 shadow-[0_0_40px_rgba(56,189,248,0.7)] hover:shadow-[0_0_60px_rgba(56,189,248,0.9)] hover:scale-105 active:scale-95 flex items-center space-x-3 group"
          >
            <span>ENTER PLATFORM</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

