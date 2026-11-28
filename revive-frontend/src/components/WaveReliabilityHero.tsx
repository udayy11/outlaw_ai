import React, { useState } from 'react';
import { Sparkles, Shield, Cpu, Activity, Zap, CheckCircle2 } from 'lucide-react';

interface WavePoint {
  xPercent: number;
  yPercent: number; // 0 is top, 100 is bottom
  label: string;
  metric: string;
  subtext: string;
}

interface WaveReliabilityHeroProps {
  onExploreTopology?: () => void;
  onExploreFailures?: () => void;
}

export const WaveReliabilityHero: React.FC<WaveReliabilityHeroProps> = ({
  onExploreTopology,
  onExploreFailures,
}) => {
  const [activeMetric, setActiveMetric] = useState<'uptime' | 'recovery' | 'automation'>('uptime');
  const [hoveredDot, setHoveredDot] = useState<number | null>(null);

  const metricConfigs = {
    uptime: {
      headline: 'With Outlaw AI autonomous healing your system reliability increases to',
      bigNumber: '99.98%',
      subtitle: 'Continuous anomaly mitigation prevents cascading service crashes before user impact.',
      color: '#00e5ff',
      glowClass: 'drop-shadow-[0_0_25px_rgba(0,229,255,0.6)]',
      points: [
        { xPercent: 12, yPercent: 62, label: 'Ingress Traffic', metric: '10.4k req/s', subtext: 'Nominal HTTP load' },
        { xPercent: 28, yPercent: 48, label: 'Microservice Cluster', metric: '0 deadlocks', subtext: 'Order & Payment nodes' },
        { xPercent: 48, yPercent: 60, label: 'Autonomous Circuit', metric: '18ms trip time', subtext: 'Fast retry fallback' },
        { xPercent: 68, yPercent: 66, label: 'Memory Buffer', metric: '64% saturation', subtext: 'Zero paging faults' },
        { xPercent: 92, yPercent: 48, label: 'Host Hardware', metric: '100% nominal', subtext: 'Safe thread margins' },
      ],
    },
    recovery: {
      headline: 'With Outlaw AI automated circuit breakers your MTTR decreases by',
      bigNumber: '84%',
      subtitle: 'Mean-Time-To-Recovery drops from 18 minutes of manual triage to sub-second remediation.',
      color: '#00ff88',
      glowClass: 'drop-shadow-[0_0_25px_rgba(0,255,136,0.6)]',
      points: [
        { xPercent: 12, yPercent: 66, label: 'Telemetry Ingress', metric: '1.0s sample', subtext: 'SQLite continuous store' },
        { xPercent: 30, yPercent: 44, label: 'Anomaly Detected', metric: 'Isolation Forest', subtext: 'Uncertainty < 0.05' },
        { xPercent: 50, yPercent: 62, label: 'Policy Verification', metric: 'Invariant check', subtext: 'Zero data loss guard' },
        { xPercent: 70, yPercent: 68, label: 'Recovery Triggered', metric: 'Pod redeploy', subtext: 'Non-destructive drain' },
        { xPercent: 92, yPercent: 42, label: 'SLO Restored', metric: '82ms p95', subtext: 'Golden signals nominal' },
      ],
    },
    automation: {
      headline: 'With Outlaw AI guarded execution manual engineering toil drops by',
      bigNumber: '78%',
      subtitle: 'Routine cache bloating, thread pile-ups, and stale locks are pruned autonomously.',
      color: '#38bdf8',
      glowClass: 'drop-shadow-[0_0_25px_rgba(56,189,248,0.6)]',
      points: [
        { xPercent: 12, yPercent: 60, label: 'Cache Scanner', metric: '3.2 GB Stale', subtext: 'Allowlisted paths only' },
        { xPercent: 28, yPercent: 50, label: 'Pre-flight Dry Run', metric: 'Catalog verified', subtext: 'Zero source deletion' },
        { xPercent: 48, yPercent: 62, label: 'Guarded Purge', metric: '1,420 files', subtext: 'Reclaimed in 420ms' },
        { xPercent: 68, yPercent: 65, label: 'Post-Verification', metric: 'Drive C: OK', subtext: 'Headroom unlocked' },
        { xPercent: 92, yPercent: 46, label: 'Audit Trail', metric: 'SHA-256 logged', subtext: 'Non-repudiable log' },
      ],
    },
  };

  const current = metricConfigs[activeMetric];

  // SVG viewBox coordinates: 1000 x 300
  const width = 1000;
  const height = 300;

  // Generate smooth cubic bezier curve
  // Points: (0, 240) -> pt1 -> pt2 -> pt3 -> pt4 -> pt5 -> (1000, 100)
  const pts = [
    { x: 0, y: 240 },
    ...current.points.map(p => ({
      x: (p.xPercent / 100) * width,
      y: (p.yPercent / 100) * height,
    })),
    { x: 1000, y: 90 },
  ];

  // Build SVG path
  let pathD = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpX1 = prev.x + (curr.x - prev.x) * 0.5;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (curr.x - prev.x) * 0.5;
    const cpY2 = curr.y;
    pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
  }

  // Area path for gradient fill
  const areaD = `${pathD} L 1000 300 L 0 300 Z`;

  return (
    <div className="relative w-full rounded-3xl bg-black border border-white/10 overflow-hidden shadow-2xl py-10 px-4 sm:px-8 select-none transition-all">
      
      {/* Background Subtle Star/Noise Texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(14,23,42,0.8),transparent_70%)] pointer-events-none" />

      {/* Top Headline - Matching exact reference design typography */}
      <div className="relative z-20 text-center max-w-2xl mx-auto space-y-2 mb-2">
        <p className="text-sm sm:text-base md:text-lg font-medium text-slate-200 tracking-normal font-sans">
          {current.headline}
        </p>

        {/* Metric Selector Pills */}
        <div className="inline-flex items-center space-x-1 p-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-mono mt-1">
          <button
            onClick={() => setActiveMetric('uptime')}
            className={`px-3 py-1 rounded-full transition-all ${
              activeMetric === 'uptime'
                ? 'bg-cyan-500/20 text-[#00e5ff] font-bold border border-[#00e5ff]/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Reliability 99.98%
          </button>
          <button
            onClick={() => setActiveMetric('recovery')}
            className={`px-3 py-1 rounded-full transition-all ${
              activeMetric === 'recovery'
                ? 'bg-emerald-500/20 text-[#00ff88] font-bold border border-[#00ff88]/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            MTTR -84%
          </button>
          <button
            onClick={() => setActiveMetric('automation')}
            className={`px-3 py-1 rounded-full transition-all ${
              activeMetric === 'automation'
                ? 'bg-sky-500/20 text-sky-400 font-bold border border-sky-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Manual Toil -78%
          </button>
        </div>
      </div>

      {/* Primary Visual Stage (SVG Sine Wave with Giant Glowing Backdrop Number) */}
      <div className="relative w-full h-[260px] sm:h-[320px] flex items-center justify-center">
        
        {/* Giant Glowing Percentage Behind the Wave Curve (Exactly like reference image) */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0"
          style={{ transform: 'translateY(-10px)' }}
        >
          <span
            className="text-[100px] sm:text-[140px] md:text-[190px] font-black tracking-tighter opacity-70 transition-all duration-700"
            style={{
              color: current.color,
              filter: `drop-shadow(0 0 45px ${current.color}40)`,
              background: `linear-gradient(180deg, ${current.color} 20%, transparent 95%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {current.bigNumber}
          </span>
        </div>

        {/* SVG Wave Graphic with Vertical Stem Lines & Dots */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full relative z-10 overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            {/* Glowing Linear Gradient for Wave Fill */}
            <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={current.color} stopOpacity="0.25" />
              <stop offset="60%" stopColor={current.color} stopOpacity="0.08" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
            </linearGradient>

            {/* Glowing filter for main curve */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={current.color} floodOpacity="0.8" />
              <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={current.color} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Area under wave */}
          <path d={areaD} fill="url(#waveFill)" />

          {/* Vertical Stem Lines Dropping Down from Key Vertices */}
          {current.points.map((pt, idx) => {
            const x = (pt.xPercent / 100) * width;
            const y = (pt.yPercent / 100) * height;
            const isHovered = hoveredDot === idx;

            return (
              <g key={idx} className="transition-all duration-300">
                {/* Vertical stem line */}
                <line
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={height}
                  stroke={current.color}
                  strokeOpacity={isHovered ? 0.8 : 0.35}
                  strokeWidth={isHovered ? 1.5 : 1}
                  className="transition-all"
                />

                {/* Outer Glow Halo on Dot */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 10 : 7}
                  fill={current.color}
                  fillOpacity={isHovered ? 0.3 : 0.15}
                  className="transition-all"
                />

                {/* White Solid Center Dot (Exact visual match from ref image) */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 5 : 4}
                  fill="#ffffff"
                  stroke={current.color}
                  strokeWidth="2"
                  className="cursor-pointer transition-all hover:scale-125"
                  onMouseEnter={() => setHoveredDot(idx)}
                  onMouseLeave={() => setHoveredDot(null)}
                />
              </g>
            );
          })}

          {/* Smooth Sine Wave Path with Intense Glow */}
          <path
            d={pathD}
            fill="none"
            stroke={current.color}
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#glow)"
            className="transition-all duration-500"
          />
        </svg>

        {/* Floating Tooltip for Hovered Dot */}
        {hoveredDot !== null && (
          <div
            className="absolute z-30 pointer-events-none px-3 py-2 rounded-xl bg-slate-900/95 border border-white/20 shadow-2xl backdrop-blur-md text-xs font-mono"
            style={{
              left: `${current.points[hoveredDot].xPercent}%`,
              top: `${Math.max(10, current.points[hoveredDot].yPercent - 28)}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="font-bold text-white flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: current.color }} />
              <span>{current.points[hoveredDot].label}</span>
            </div>
            <div className="text-[11px] text-[#00ff88] mt-0.5">
              {current.points[hoveredDot].metric}
            </div>
            <div className="text-[10px] text-slate-400">
              {current.points[hoveredDot].subtext}
            </div>
          </div>
        )}

      </div>

      {/* Bottom Subtitle & Navigation Hints */}
      <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-white/[0.08] text-xs font-mono text-slate-400">
        <p className="max-w-xl font-sans text-slate-300">
          {current.subtitle}
        </p>

        <div className="flex items-center space-x-3">
          {onExploreTopology && (
            <button
              onClick={onExploreTopology}
              className="text-[#00e5ff] hover:underline flex items-center space-x-1"
            >
              <span>View Service Topology</span>
              <span>→</span>
            </button>
          )}
          {onExploreFailures && (
            <button
              onClick={onExploreFailures}
              className="text-[#00ff88] hover:underline flex items-center space-x-1"
            >
              <span>Explore 7 Failure Domains</span>
              <span>→</span>
            </button>
          )}
        </div>
      </div>

    </div>
  );
};

