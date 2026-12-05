import React, { useId, useMemo, useState } from 'react';

const DOMAIN_COLORS = {
  'ai-ml': '#22D3EE',
  'software-dev': '#F59E0B',
  react: '#38BDF8',
  nodejs: '#10B981',
  'data-db': '#6366F1',
  // Legacy domain fallbacks
  'ai-cv': '#22D3EE',
  cloud: '#6366F1',
  fullstack: '#F59E0B',
  iot: '#10B981',
  mobile: '#38BDF8',
  systems: '#94A3B8',
};

const RING_LEVELS = [20, 40, 60, 80, 100];

const DEFAULT_METHODOLOGY_NOTE =
  'Scores (0–100) measure documented evidence depth across live systems (SAFIRE, YIA Care, Nawasena), thesis/capstone work, and CV milestones—never synthetic benchmarks.';

function clampRatio(score, maxScore) {
  const safeMax = Number(maxScore) > 0 ? Number(maxScore) : 100;
  const safeScore = Number.isFinite(Number(score)) ? Number(score) : 0;
  return Math.max(0, Math.min(1, safeScore / safeMax));
}

function getPolarPoint(cx, cy, radius, index, total) {
  const safeTotal = Math.max(total, 1);
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / safeTotal;
  return {
    angle,
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function getLabelAlignment(angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  let textAnchor = 'middle';
  if (cos > 0.25) textAnchor = 'start';
  else if (cos < -0.25) textAnchor = 'end';

  let dominantBaseline = 'middle';
  if (sin > 0.45) dominantBaseline = 'hanging';
  else if (sin < -0.45) dominantBaseline = 'auto';

  return { textAnchor, dominantBaseline };
}

export function CompetencyRadarChart({
  scores = [],
  activeAxis = null,
  onSelectAxis,
  methodologyNote = '',
}) {
  const gradientId = useId();
  const [hoveredId, setHoveredId] = useState(null);
  const [internalActiveId, setInternalActiveId] = useState(null);

  const safeScores = useMemo(
    () =>
      Array.isArray(scores)
        ? scores.filter((item) => item && typeof item === 'object' && item.id)
        : [],
    [scores],
  );

  const selectedId = activeAxis ?? internalActiveId;
  const inspectedId = hoveredId ?? selectedId ?? safeScores[0]?.id ?? null;

  const inspectedAxis = useMemo(
    () => safeScores.find((item) => item.id === inspectedId) ?? safeScores[0] ?? null,
    [safeScores, inspectedId],
  );

  const cx = 250;
  const cy = 205;
  const maxRadius = 110;
  const labelRadius = maxRadius + 24;

  const vertices = useMemo(() => {
    const total = safeScores.length;
    return safeScores.map((item, index) => {
      const ratio = clampRatio(item.score, item.maxScore);
      const safeMax = Number(item.maxScore) > 0 ? Number(item.maxScore) : 100;
      const outer = getPolarPoint(cx, cy, maxRadius, index, total);
      const data = getPolarPoint(cx, cy, maxRadius * ratio, index, total);
      const labelPos = getPolarPoint(cx, cy, labelRadius, index, total);
      const alignment = getLabelAlignment(outer.angle);
      return {
        ...item,
        maxScore: safeMax,
        ratio,
        color: item.color ?? DOMAIN_COLORS[item.id] ?? '#22D3EE',
        outer,
        data,
        labelPos,
        alignment,
      };
    });
  }, [safeScores]);

  const polygonPoints = useMemo(
    () => vertices.map((v) => `${v.data.x.toFixed(2)},${v.data.y.toFixed(2)}`).join(' '),
    [vertices],
  );

  const handleSelect = (axisId) => {
    setInternalActiveId(axisId);
    onSelectAxis?.(axisId);
  };

  if (safeScores.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800/80 bg-[#0D1324] p-6 text-slate-300">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <span className="font-mono text-sm uppercase tracking-widest text-cyan-400">
            Competency Radar
          </span>
          <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1 font-mono text-sm text-slate-300">
            No Data
          </span>
        </div>
        <p className="mt-4 text-base text-slate-300">
          No competency dimensions available to plot.
        </p>
      </div>
    );
  }

  const activeColor = inspectedAxis?.color ?? DOMAIN_COLORS[inspectedAxis?.id] ?? '#22D3EE';
  const noteText =
    typeof methodologyNote === 'string' && methodologyNote.trim().length > 0
      ? methodologyNote.trim()
      : DEFAULT_METHODOLOGY_NOTE;

  return (
    <section
      aria-label="Competency Radar Analysis"
      className="rounded-2xl border border-cyan-500/20 bg-[#0D1324]/95 p-5 shadow-[0_20px_50px_rgba(2,6,23,0.6)] backdrop-blur-md sm:p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.16em] text-cyan-400">
            Telemetry Matrix // Evidence-Weighted
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-slate-100 sm:text-xl">
            Multi-Domain Competency Radar
          </h3>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-sm text-cyan-300">
          <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden="true" />
          {safeScores.length} Axes Verified
        </span>
      </header>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Interactive Lightweight SVG Radar */}
        <div className="lg:col-span-7">
          <div className="relative mx-auto max-w-[500px] rounded-xl border border-slate-800/70 bg-[#060913]/75 p-2">
            <svg
              viewBox="0 0 500 410"
              role="img"
              aria-label="Interactive competency radar polygon chart"
              className="h-auto w-full select-none overflow-visible"
            >
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
                  <stop offset="55%" stopColor="#6366F1" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.18" />
                </linearGradient>
              </defs>

              {/* Concentric Grid Rings */}
              {RING_LEVELS.map((level) => {
                const r = (maxRadius * level) / 100;
                if (vertices.length >= 3) {
                  const ringPoints = vertices
                    .map((_, idx) => {
                      const pt = getPolarPoint(cx, cy, r, idx, vertices.length);
                      return `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
                    })
                    .join(' ');
                  return (
                    <g key={level}>
                      <polygon
                        points={ringPoints}
                        fill="none"
                        stroke={level === 100 ? 'rgba(34, 211, 238, 0.25)' : 'rgba(148, 163, 184, 0.16)'}
                        strokeWidth={level === 100 ? 1.25 : 1}
                        strokeDasharray={level === 100 ? undefined : '3 3'}
                      />
                      <text
                        x={cx + 5}
                        y={cy - r + 2}
                        fill="#CBD5E1"
                        fontSize="12"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {level}
                      </text>
                    </g>
                  );
                }
                return (
                  <circle
                    key={level}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.18)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Radial Spokes */}
              {vertices.map((axis) => {
                const isSelected = selectedId === axis.id || inspectedAxis?.id === axis.id;
                return (
                  <line
                    key={`spoke-${axis.id}`}
                    x1={cx}
                    y1={cy}
                    x2={axis.outer.x}
                    y2={axis.outer.y}
                    stroke={isSelected ? 'rgba(34, 211, 238, 0.55)' : 'rgba(148, 163, 184, 0.2)'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                );
              })}

              {/* Data Polygon */}
              {vertices.length >= 3 ? (
                <polygon
                  points={polygonPoints}
                  fill={`url(#${gradientId})`}
                  stroke="#22D3EE"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              ) : vertices.length === 2 ? (
                <line
                  x1={vertices[0].data.x}
                  y1={vertices[0].data.y}
                  x2={vertices[1].data.x}
                  y2={vertices[1].data.y}
                  stroke="#22D3EE"
                  strokeWidth="2"
                />
              ) : null}

              {/* Interactive Axis Nodes & Labels */}
              {vertices.map((axis) => {
                const isActive = selectedId === axis.id;
                const isInspected = inspectedAxis?.id === axis.id;
                const labelOffsetY =
                  axis.alignment.dominantBaseline === 'hanging'
                    ? 16
                    : axis.alignment.dominantBaseline === 'auto'
                      ? -16
                      : 0;

                return (
                  <g
                    key={axis.id}
                    role="button"
                    tabIndex={0}
                    data-axis-id={axis.id}
                    aria-label={`${axis.label} (${axis.score} of ${axis.maxScore})`}
                    aria-pressed={isActive}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => handleSelect(axis.id)}
                    onMouseEnter={() => setHoveredId(axis.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(axis.id)}
                    onBlur={() => setHoveredId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelect(axis.id);
                      }
                    }}
                  >
                    {/* Active / Focus Outer Halo */}
                    {isInspected && (
                      <circle
                        cx={axis.data.x}
                        cy={axis.data.y}
                        r="11"
                        fill="none"
                        stroke={axis.color}
                        strokeOpacity="0.6"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Generous Hit Area */}
                    <circle
                      cx={axis.data.x}
                      cy={axis.data.y}
                      r="18"
                      fill="transparent"
                    />

                    {/* Data Vertex Dot */}
                    <circle
                      cx={axis.data.x}
                      cy={axis.data.y}
                      r={isInspected ? 6 : 4.5}
                      fill={isInspected ? axis.color : '#0D1324'}
                      stroke={axis.color}
                      strokeWidth="2.2"
                    />

                    {/* Axis Label */}
                    <text
                      x={axis.labelPos.x}
                      y={axis.labelPos.y}
                      textAnchor={axis.alignment.textAnchor}
                      dominantBaseline={axis.alignment.dominantBaseline}
                      fill={isInspected ? '#F8FAFC' : '#E2E8F0'}
                      fontSize="13"
                      fontWeight={isInspected ? '600' : '500'}
                      fontFamily="Inter, system-ui, sans-serif"
                    >
                      {axis.label}
                    </text>
                    <text
                      x={axis.labelPos.x}
                      y={axis.labelPos.y + (labelOffsetY === 0 ? 16 : labelOffsetY)}
                      textAnchor={axis.alignment.textAnchor}
                      dominantBaseline={axis.alignment.dominantBaseline}
                      fill={isInspected ? axis.color : '#CBD5E1'}
                      fontSize="12"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {axis.score}/{axis.maxScore}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Active Axis Inspection Panel */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {inspectedAxis && (
            <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-sm uppercase tracking-wider text-slate-300">
                    {selectedId === inspectedAxis.id ? 'Selected Axis' : 'Active Telemetry Focus'}
                  </span>
                  <h4 className="mt-0.5 font-display text-base font-semibold text-slate-100">
                    {inspectedAxis.label}
                  </h4>
                </div>
                <div
                  className="rounded-lg border px-2.5 py-1 font-mono text-base font-semibold"
                  style={{
                    borderColor: `${activeColor}55`,
                    backgroundColor: `${activeColor}18`,
                    color: activeColor,
                  }}
                >
                  {inspectedAxis.score}
                  <span className="text-sm text-slate-300">/{inspectedAxis.maxScore || 100}</span>
                </div>
              </div>

              {/* Evidence Depth Progress Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(clampRatio(inspectedAxis.score, inspectedAxis.maxScore) * 100)}%`,
                    backgroundColor: activeColor,
                  }}
                />
              </div>

              {inspectedAxis.summary && (
                <p className="mt-3 text-base leading-relaxed text-slate-200">
                  {inspectedAxis.summary}
                </p>
              )}

              <div className="mt-4">
                <p className="font-mono text-sm uppercase tracking-wider text-slate-300">
                  Verified Evidence IDs ({Array.isArray(inspectedAxis.evidenceIds) ? inspectedAxis.evidenceIds.length : 0})
                </p>
                {Array.isArray(inspectedAxis.evidenceIds) && inspectedAxis.evidenceIds.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-2" aria-label="Verified evidence identifiers">
                    {inspectedAxis.evidenceIds.map((evId) => (
                      <li
                        key={evId}
                        className="rounded-md border border-cyan-500/25 bg-[#0D1324] px-2.5 py-1 font-mono text-sm text-cyan-300"
                      >
                        {evId}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-300">No evidence identifiers attached.</p>
                )}
              </div>
            </div>
          )}

          {/* Concise Methodology Note */}
          <aside className="rounded-xl border border-indigo-500/25 bg-indigo-950/20 p-4 text-sm leading-relaxed text-slate-200">
            <span className="font-mono text-sm font-semibold uppercase tracking-wider text-indigo-300">
              Methodology Note:{' '}
            </span>
            <span>{noteText}</span>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default CompetencyRadarChart;
