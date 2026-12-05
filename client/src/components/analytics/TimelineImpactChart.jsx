import React, { useId, useMemo, useState } from 'react';

const PRIMARY_DOMAIN_META = {
  'ai-ml': { label: 'AI / ML', color: '#22D3EE' },
  'software-dev': { label: 'Software Dev', color: '#F59E0B' },
  react: { label: 'React', color: '#38BDF8' },
  nodejs: { label: 'Node.js / BE', color: '#10B981' },
  'data-db': { label: 'Data & DB', color: '#6366F1' },
};

const DOMAIN_META = {
  ...PRIMARY_DOMAIN_META,
  // Legacy domain fallbacks
  'ai-cv': { label: 'AI / CV', color: '#22D3EE' },
  cloud: { label: 'Cloud / Linux', color: '#6366F1' },
  fullstack: { label: 'Full-Stack', color: '#F59E0B' },
  iot: { label: 'IoT / Robotics', color: '#10B981' },
  mobile: { label: 'Mobile / UI', color: '#38BDF8' },
  systems: { label: 'Systems / Ops', color: '#94A3B8' },
};

function getDomainMeta(domainId) {
  return (
    DOMAIN_META[domainId] ?? {
      label: String(domainId || 'General'),
      color: '#22D3EE',
    }
  );
}

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const ctrlX = ((curr.x + next.x) / 2).toFixed(2);
    path += ` C ${ctrlX} ${curr.y.toFixed(2)}, ${ctrlX} ${next.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }
  return path;
}

export function TimelineImpactChart({ series = [] }) {
  const areaGradientId = useId();
  const lineGradientId = useId();

  const safeSeries = useMemo(
    () =>
      Array.isArray(series)
        ? series.filter((item) => item && typeof item === 'object' && item.year !== undefined)
        : [],
    [series],
  );

  const [selectedIndex, setSelectedIndex] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const defaultIndex = safeSeries.length > 0 ? safeSeries.length - 1 : 0;
  const activeIndex = hoveredIndex ?? selectedIndex ?? defaultIndex;
  const clampedActiveIndex =
    safeSeries.length > 0 ? Math.min(Math.max(activeIndex, 0), safeSeries.length - 1) : -1;

  const chartDimensions = {
    width: 680,
    height: 256,
    padLeft: 48,
    padRight: 42,
    padTop: 34,
    padBottom: 62,
  };

  const plotWidth = chartDimensions.width - chartDimensions.padLeft - chartDimensions.padRight;
  const plotHeight = chartDimensions.height - chartDimensions.padTop - chartDimensions.padBottom;
  const baselineY = chartDimensions.padTop + plotHeight;

  const maxCount = useMemo(() => {
    const counts = safeSeries.map((d) => (Number.isFinite(Number(d.itemsCount)) ? Number(d.itemsCount) : 0));
    return Math.max(1, ...counts);
  }, [safeSeries]);

  const points = useMemo(() => {
    const n = safeSeries.length;
    return safeSeries.map((item, idx) => {
      const count = Math.max(0, Number.isFinite(Number(item.itemsCount)) ? Number(item.itemsCount) : 0);
      const x =
        n === 1
          ? chartDimensions.padLeft + plotWidth / 2
          : chartDimensions.padLeft + (idx / (n - 1)) * plotWidth;
      const y = chartDimensions.padTop + plotHeight * (1 - count / maxCount);
      const domains = Array.isArray(item.domains) ? item.domains : [];
      const highlights = Array.isArray(item.highlights) ? item.highlights : [];
      return {
        ...item,
        index: idx,
        count,
        domains,
        highlights,
        x,
        y,
      };
    });
  }, [safeSeries, plotWidth, plotHeight, maxCount, chartDimensions.padLeft, chartDimensions.padTop]);

  const curvePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) {
      const p = points[0];
      return `M ${p.x - 16} ${baselineY} L ${p.x - 16} ${p.y} L ${p.x + 16} ${p.y} L ${p.x + 16} ${baselineY} Z`;
    }
    const first = points[0];
    const last = points[points.length - 1];
    return `${curvePath} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
  }, [points, curvePath, baselineY]);

  const yTicks = useMemo(() => {
    const step = Math.max(1, Math.ceil(maxCount / 4));
    const ticks = [];
    for (let v = 0; v <= maxCount; v += step) {
      ticks.push(v);
    }
    if (ticks[ticks.length - 1] !== maxCount) {
      ticks.push(maxCount);
    }
    return ticks;
  }, [maxCount]);

  const legendEntries = useMemo(() => {
    const seen = new Set();
    const collected = [];
    for (const item of safeSeries) {
      if (Array.isArray(item.domains)) {
        for (const domainId of item.domains) {
          if (domainId && !seen.has(domainId)) {
            seen.add(domainId);
            collected.push([domainId, getDomainMeta(domainId)]);
          }
        }
      }
    }
    return collected.length > 0 ? collected : Object.entries(PRIMARY_DOMAIN_META);
  }, [safeSeries]);

  if (safeSeries.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800/80 bg-[#0D1324] p-6 text-slate-300">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <span className="font-mono text-sm uppercase tracking-widest text-cyan-400">
            Timeline Impact
          </span>
          <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1 font-mono text-sm text-slate-300">
            No Data
          </span>
        </div>
        <p className="mt-4 text-base text-slate-300">
          No chronological CV milestones available to display.
        </p>
      </div>
    );
  }

  const activePoint = points[clampedActiveIndex] ?? points[0];

  return (
    <section
      aria-label="Chronological Impact Timeline"
      className="rounded-2xl border border-cyan-500/20 bg-[#0D1324]/95 p-5 shadow-[0_20px_50px_rgba(2,6,23,0.6)] backdrop-blur-md sm:p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.16em] text-indigo-300">
            Chronological Progression // {String(points[0].year)} – {String(points[points.length - 1].year)}
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-slate-100 sm:text-xl">
            Domain Expansion &amp; Milestone Cadence
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {legendEntries.map(([key, meta]) => (
            <span
              key={key}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-[#060913]/80 px-2.5 py-1 font-mono text-sm text-slate-200"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              {meta.label}
            </span>
          ))}
        </div>
      </header>

      {/* Lightweight Interactive SVG Timeline */}
      <div className="mt-5 rounded-xl border border-slate-800/70 bg-[#060913]/75 p-3">
        <svg
          viewBox={`0 0 ${chartDimensions.width} ${chartDimensions.height}`}
          role="img"
          aria-label="Chronological milestone progression SVG chart from 2021 to 2026+"
          className="h-auto w-full select-none overflow-visible"
        >
          <defs>
            <linearGradient id={areaGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#6366F1" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#060913" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={lineGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="45%" stopColor="#6366F1" />
              <stop offset="75%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>

          {/* Horizontal Y-Axis Gridlines */}
          {yTicks.map((tick) => {
            const ty = chartDimensions.padTop + plotHeight * (1 - tick / maxCount);
            return (
              <g key={`tick-${tick}`}>
                <line
                  x1={chartDimensions.padLeft}
                  y1={ty}
                  x2={chartDimensions.width - chartDimensions.padRight}
                  y2={ty}
                  stroke={tick === 0 ? 'rgba(148, 163, 184, 0.3)' : 'rgba(148, 163, 184, 0.14)'}
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={chartDimensions.padLeft - 10}
                  y={ty + 4}
                  textAnchor="end"
                  fill="#CBD5E1"
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Area & Trajectory Curve */}
          {areaPath && <path d={areaPath} fill={`url(#${areaGradientId})`} />}
          {points.length >= 2 && (
            <path
              d={curvePath}
              fill="none"
              stroke={`url(#${lineGradientId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Year Milestone Nodes */}
          {points.map((pt) => {
            const isActive = pt.index === clampedActiveIndex;
            const leadDomainColor = getDomainMeta(pt.domains[0]).color;

            return (
              <g
                key={String(pt.year)}
                role="button"
                tabIndex={0}
                data-year={String(pt.year)}
                aria-label={`${pt.year}: ${pt.label} (${pt.count} milestones)`}
                aria-pressed={selectedIndex === pt.index}
                className="cursor-pointer focus:outline-none"
                onClick={() => setSelectedIndex(pt.index)}
                onMouseEnter={() => setHoveredIndex(pt.index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(pt.index)}
                onBlur={() => setHoveredIndex(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIndex(pt.index);
                  }
                }}
              >
                {/* Vertical Guide */}
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={baselineY}
                  stroke={isActive ? 'rgba(34, 211, 238, 0.5)' : 'rgba(148, 163, 184, 0.15)'}
                  strokeDasharray="3 3"
                  strokeWidth={isActive ? 1.4 : 1}
                />

                {/* Active Halo */}
                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="none"
                    stroke={leadDomainColor}
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                  />
                )}

                {/* Generous Hit Area */}
                <circle cx={pt.x} cy={pt.y} r="20" fill="transparent" />

                {/* Data Node */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 4.5}
                  fill={isActive ? leadDomainColor : '#0D1324'}
                  stroke={leadDomainColor}
                  strokeWidth="2.2"
                />

                {/* Items Count Callout */}
                <text
                  x={pt.x}
                  y={pt.y - 14}
                  textAnchor="middle"
                  fill={isActive ? '#F8FAFC' : '#E2E8F0'}
                  fontSize="12"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pt.count}
                </text>

                {/* Year Label */}
                <text
                  x={pt.x}
                  y={baselineY + 20}
                  textAnchor="middle"
                  fill={isActive ? '#22D3EE' : '#E2E8F0'}
                  fontSize="13"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {String(pt.year)}
                </text>

                {/* Domain Indicator Dots under Year */}
                {pt.domains.map((domainId, dIdx) => {
                  const totalDots = pt.domains.length;
                  const dotOffset = (dIdx - (totalDots - 1) / 2) * 8;
                  return (
                    <circle
                      key={`${pt.year}-${domainId}`}
                      cx={pt.x + dotOffset}
                      cy={baselineY + 36}
                      r="2.8"
                      fill={getDomainMeta(domainId).color}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Milestone Inspector / Tooltip Card */}
      {activePoint && (
        <div
          aria-live="polite"
          className="mt-4 rounded-xl border border-slate-800/90 bg-[#060913]/85 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 font-mono text-sm font-semibold text-cyan-300">
                {String(activePoint.year)}
              </span>
              <h4 className="font-display text-base font-semibold text-slate-100">
                {activePoint.label}
              </h4>
            </div>
            <span className="font-mono text-sm text-slate-300">
              {activePoint.count} documented milestone{activePoint.count === 1 ? '' : 's'}
            </span>
          </div>

          {activePoint.domains.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {activePoint.domains.map((domainId) => {
                const meta = getDomainMeta(domainId);
                return (
                  <span
                    key={domainId}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-sm"
                    style={{
                      borderColor: `${meta.color}40`,
                      backgroundColor: `${meta.color}14`,
                      color: meta.color,
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meta.color }}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </span>
                );
              })}
            </div>
          )}

          {activePoint.highlights.length > 0 && (
            <ul className="mt-3 space-y-2 text-base leading-relaxed text-slate-200">
              {activePoint.highlights.map((item, idx) => (
                <li key={`${activePoint.year}-hl-${idx}`} className="flex items-start gap-2.5">
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default TimelineImpactChart;
