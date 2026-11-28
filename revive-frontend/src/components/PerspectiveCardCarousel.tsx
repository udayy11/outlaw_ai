import React, { useState } from 'react';
import { Cpu, Activity, HardDrive, Zap, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

interface MetricCardData {
  id: string;
  name: string;
  tag: string;
  value: string;
  subtext: string;
  status: 'nominal' | 'warning' | 'alert';
  icon: React.ElementType;
  chartColor: string;
  points: number[];
  details: { label: string; val: string }[];
}

interface PerspectiveCardCarouselProps {
  cpuPercent: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  memoryPercent: number;
  diskUsedGb: number;
  diskTotalGb: number;
  diskPercent: number;
  onSelectComponent?: (id: string) => void;
}

export const PerspectiveCardCarousel: React.FC<PerspectiveCardCarouselProps> = ({
  cpuPercent = 28.4,
  memoryUsedGb = 10.2,
  memoryTotalGb = 16.0,
  memoryPercent = 64.2,
  diskUsedGb = 342,
  diskTotalGb = 512,
  diskPercent = 66.8,
  onSelectComponent,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const cards: MetricCardData[] = [
    {
      id: 'cpu',
      name: 'CPU & Processing',
      tag: 'Host Compute',
      value: `${cpuPercent.toFixed(1)}%`,
      subtext: 'All cores operating nominal. Zero thread starvation.',
      status: cpuPercent > 80 ? 'warning' : 'nominal',
      icon: Cpu,
      chartColor: '#00ff88',
      points: [24, 38, 29, 45, 34, cpuPercent],
      details: [
        { label: 'Cores', val: '8 Cores / 16 Threads' },
        { label: 'Frequency', val: '3.6 GHz Boost' },
        { label: 'Load Avg', val: '1.24 (Normal)' },
      ],
    },
    {
      id: 'memory',
      name: 'Physical RAM',
      tag: 'Memory Bus',
      value: `${memoryPercent.toFixed(1)}%`,
      subtext: `${memoryUsedGb} GB used of ${memoryTotalGb} GB total capacity.`,
      status: memoryPercent > 85 ? 'warning' : 'nominal',
      icon: Activity,
      chartColor: '#00e5ff',
      points: [60, 62, 64, 63, 65, memoryPercent],
      details: [
        { label: 'Free Memory', val: `${(memoryTotalGb - memoryUsedGb).toFixed(1)} GB` },
        { label: 'Memory Pressure', val: 'Low (0 Swaps)' },
        { label: 'Cache Buffer', val: '2.8 GB Active' },
      ],
    },
    {
      id: 'disk',
      name: 'Primary Storage',
      tag: 'Drive C: Volume',
      value: `${(100 - diskPercent).toFixed(1)}% Free`,
      subtext: `${(diskTotalGb - diskUsedGb).toFixed(0)} GB headroom available for paging and builds.`,
      status: diskPercent > 85 ? 'warning' : 'nominal',
      icon: HardDrive,
      chartColor: '#a855f7',
      points: [33, 33, 33, 33, 33, 100 - diskPercent],
      details: [
        { label: 'Used Storage', val: `${diskUsedGb} GB` },
        { label: 'Total Volume', val: `${diskTotalGb} GB` },
        { label: 'Reclaimable Cache', val: '3.2 GB Stale' },
      ],
    },
    {
      id: 'network',
      name: 'Network & Sockets',
      tag: 'Host & Telemetry Ingress',
      value: '< 2ms',
      subtext: 'Zero dropped telemetry packets across 10,000 samples.',
      status: 'nominal',
      icon: Zap,
      chartColor: '#38bdf8',
      points: [1.8, 1.9, 1.7, 2.1, 1.8, 1.9],
      details: [
        { label: 'Daemon Port', val: '127.0.0.1:8000' },
        { label: 'Packet Drop', val: '0.000%' },
        { label: 'Prometheus Scrape', val: '1.0s Interval' },
      ],
    },
  ];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? cards.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === cards.length - 1 ? 0 : prev + 1));
  };

  // Render the glowing wave graph inspired by reference image
  const renderWaveGraph = (points: number[], color: string) => {
    const width = 340;
    const height = 90;
    const padding = 16;
    const minVal = Math.min(...points) * 0.8;
    const maxVal = Math.max(...points) * 1.2 || 1;
    const range = maxVal - minVal;

    const coords = points.map((p, idx) => {
      const x = padding + (idx / (points.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((p - minVal) / range) * (height - 2 * padding);
      return { x, y, val: p };
    });

    const d = coords.reduce((acc, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x},${pt.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} Q ${prev.x},${prev.y} ${cx},${(prev.y + pt.y) / 2} T ${pt.x},${pt.y}`;
    }, '');

    return (
      <div className="relative w-full h-24 my-2 select-none">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          {/* Vertical stem lines with dots like in reference image */}
          {coords.map((c, i) => (
            <g key={i}>
              <line
                x1={c.x}
                y1={c.y}
                x2={c.x}
                y2={height}
                stroke={color}
                strokeOpacity={i === coords.length - 1 ? 0.4 : 0.15}
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={i === coords.length - 1 ? 4.5 : 3}
                fill={color}
                className={i === coords.length - 1 ? 'animate-pulse' : ''}
              />
            </g>
          ))}

          {/* Smooth Wave Curve */}
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            className="filter drop-shadow-[0_0_8px_rgba(0,255,136,0.5)]"
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="relative py-8 select-none">
      {/* Background Radial Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-[120px] pointer-events-none transition-all duration-700"
        style={{ backgroundColor: `${cards[activeIndex].chartColor}15` }}
      />

      {/* 3D Perspective Stage */}
      <div className="relative h-[380px] flex items-center justify-center [perspective:1400px]">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const diff = idx - activeIndex;
          const total = cards.length;
          // Normalize offset to -1, 0, 1
          let offset = diff;
          if (diff > total / 2) offset = diff - total;
          if (diff < -total / 2) offset = diff + total;

          const isActive = offset === 0;
          const isAdjacent = Math.abs(offset) === 1;

          let transform = '';
          let opacity = 0;
          let zIndex = 10;
          let pointerEvents: 'auto' | 'none' = 'none';

          if (isActive) {
            transform = 'translateX(0%) translateZ(80px) rotateY(0deg) scale(1.05)';
            opacity = 1;
            zIndex = 30;
            pointerEvents = 'auto';
          } else if (offset === -1) {
            transform = 'translateX(-70%) translateZ(-40px) rotateY(22deg) scale(0.85)';
            opacity = 0.55;
            zIndex = 20;
            pointerEvents = 'auto';
          } else if (offset === 1) {
            transform = 'translateX(70%) translateZ(-40px) rotateY(-22deg) scale(0.85)';
            opacity = 0.55;
            zIndex = 20;
            pointerEvents = 'auto';
          } else {
            transform = `translateX(${offset > 0 ? '110%' : '-110%'}) translateZ(-120px) scale(0.7)`;
            opacity = 0;
            zIndex = 5;
          }

          return (
            <div
              key={card.id}
              onClick={() => {
                if (!isActive) setActiveIndex(idx);
                if (isActive && onSelectComponent) onSelectComponent(card.id);
              }}
              className="absolute w-[360px] sm:w-[420px] rounded-3xl p-7 bg-[#0b0f19] border transition-all duration-500 ease-out cursor-pointer shadow-2xl backdrop-blur-xl flex flex-col justify-between"
              style={{
                transform,
                opacity,
                zIndex,
                pointerEvents,
                borderColor: isActive ? `${card.chartColor}60` : 'rgba(255,255,255,0.08)',
                boxShadow: isActive ? `0 20px 50px -15px ${card.chartColor}25` : 'none',
              }}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center transition-transform"
                      style={{
                        backgroundColor: `${card.chartColor}15`,
                        color: card.chartColor,
                        border: `1px solid ${card.chartColor}35`,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        {card.tag}
                      </div>
                      <h3 className="text-base font-bold text-white font-sans">{card.name}</h3>
                    </div>
                  </div>

                  <span
                    className="text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase font-bold"
                    style={{
                      backgroundColor: `${card.chartColor}15`,
                      color: card.chartColor,
                      border: `1px solid ${card.chartColor}35`,
                    }}
                  >
                    Nominal
                  </span>
                </div>

                {/* Primary Metric */}
                <div className="mb-2">
                  <div className="text-4xl font-extrabold text-white font-mono tracking-tight">
                    {card.value}
                  </div>
                  <p className="text-xs text-slate-400 font-sans mt-1 line-clamp-1">{card.subtext}</p>
                </div>

                {/* Fluid Wave Graph */}
                {renderWaveGraph(card.points, card.chartColor)}
              </div>

              {/* Card Specs Bottom */}
              <div className="pt-3 border-t border-white/[0.06] grid grid-cols-3 gap-2 font-mono text-[10px]">
                {card.details.map((d, i) => (
                  <div key={i} className="text-left">
                    <span className="text-slate-500 block truncate">{d.label}</span>
                    <span className="text-white font-semibold truncate block">{d.val}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center space-x-4 mt-6">
        <button
          onClick={handlePrev}
          className="p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 transition-colors shadow-lg"
          aria-label="Previous component"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex space-x-2">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeIndex === i ? 'w-8 bg-[#00ff88]' : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 transition-colors shadow-lg"
          aria-label="Next component"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
