import React, { useMemo } from 'react';
import { Activity, Box, Eye, Layers, MessageSquare, Users } from 'lucide-react';

function normalizeSectionEngagement(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        name: String(item.section ?? item.name ?? item.id ?? 'unknown'),
        count: Number(item.count ?? item.views ?? item.hits ?? 0) || 0,
      }))
      .sort((a, b) => b.count - a.count);
  }
  if (typeof raw === 'object') {
    return Object.entries(raw)
      .map(([key, val]) => ({
        name: String(key),
        count: Number(val) || 0,
      }))
      .sort((a, b) => b.count - a.count);
  }
  return [];
}

function normalizeTopProjects(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') {
        return { id: item, label: item, views: null };
      }
      if (!item || typeof item !== 'object') return null;
      const id = String(item.id ?? item.slug ?? item.projectId ?? item.name ?? 'project');
      const label = String(item.title ?? item.shortTitle ?? item.name ?? item.slug ?? item.id ?? 'Project');
      const countVal = item.views ?? item.count ?? item.clicks ?? item.hits;
      const views = Number.isFinite(Number(countVal)) ? Number(countVal) : null;
      return { id, label, views };
    })
    .filter(Boolean);
}

function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('en-US').format(num);
}

export function TelemetryStatsBar({ summary = null, loading = false }) {
  const normalized = useMemo(() => {
    if (!summary || typeof summary !== 'object' || Array.isArray(summary)) {
      return null;
    }

    const hasKeys = Object.keys(summary).length > 0;
    if (!hasKeys) return null;

    const totalViews = Number(summary.totalViews ?? summary.totalPageViews ?? 0) || 0;
    const uniqueSessions = Number(summary.uniqueSessions ?? 0) || 0;
    const totalMessages = Number(summary.totalMessages ?? summary.messagesCount ?? 0) || 0;

    const rawMode = summary.modeUsage ?? summary.modeSplit ?? {};
    const interactive3D = Number(rawMode?.interactive3D ?? 0) || 0;
    const reduced2D = Number(rawMode?.reduced2D ?? rawMode?.eco2D ?? 0) || 0;
    const modeTotal = interactive3D + reduced2D;
    const pct3D = modeTotal > 0 ? Math.round((interactive3D / modeTotal) * 100) : 0;
    const pct2D = modeTotal > 0 ? 100 - pct3D : 0;

    const sections = normalizeSectionEngagement(
      summary.sectionEngagement ?? summary.eventsByType ?? null,
    );
    const projects = normalizeTopProjects(summary.topProjects);

    return {
      totalViews,
      uniqueSessions,
      totalMessages,
      interactive3D,
      reduced2D,
      modeTotal,
      pct3D,
      pct2D,
      sections,
      projects,
    };
  }, [summary]);

  if (loading) {
    return (
      <section
        aria-label="Live Telemetry Summary Loading"
        aria-busy="true"
        className="rounded-2xl border border-cyan-500/20 bg-[#0D1324]/95 p-4 shadow-[0_20px_50px_rgba(2,6,23,0.6)] sm:p-5"
      >
        <span className="sr-only">Loading live telemetry metrics</span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-xl border border-slate-800/80 bg-[#060913]/85 p-4"
            >
              <div className="h-3.5 w-24 rounded bg-slate-800" />
              <div className="mt-3 h-7 w-16 rounded bg-slate-700/80" />
              <div className="mt-2 h-3 w-32 rounded bg-slate-800/80" />
            </div>
          ))}
        </div>
        <div className="mt-3 grid animate-pulse grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="h-14 rounded-xl border border-slate-800/80 bg-[#060913]/85" />
          <div className="h-14 rounded-xl border border-slate-800/80 bg-[#060913]/85" />
        </div>
      </section>
    );
  }

  if (!normalized) {
    return (
      <section
        aria-label="Live Telemetry Summary Fallback"
        className="rounded-2xl border border-slate-800/90 bg-[#0D1324]/95 p-4 shadow-[0_20px_50px_rgba(2,6,23,0.55)] sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span className="font-mono text-sm uppercase tracking-widest text-slate-200">
              Runtime Telemetry Bar
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-sm text-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
            Standby / Offline Fallback
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Total Views', value: '—' },
            { label: 'Unique Sessions', value: '—' },
            { label: '3D / 2D Mode Split', value: '—' },
            { label: 'Contact Messages', value: '—' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800/80 bg-[#060913]/75 px-3.5 py-3"
            >
              <p className="font-mono text-sm uppercase tracking-wider text-slate-300">
                {stat.label}
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-slate-200">{stat.value}</p>
            </div>
          ))}
        </div>

        <p className="mt-3 text-sm text-slate-300">
          Telemetry summary is currently unavailable. Live counts will appear automatically once{' '}
          <code className="text-cyan-300">/api/analytics/summary</code> responds.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Live Telemetry Summary"
      className="rounded-2xl border border-cyan-500/20 bg-[#0D1324]/95 p-4 shadow-[0_20px_50px_rgba(2,6,23,0.6)] backdrop-blur-md sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <span className="font-mono text-sm uppercase tracking-[0.14em] text-cyan-300">
            Live Telemetry // /api/analytics/summary
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-sm text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          Telemetry Active
        </span>
      </div>

      {/* Primary KPI Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Views */}
        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center justify-between text-slate-300">
            <span className="font-mono text-sm uppercase tracking-wider">Total Views</span>
            <Eye className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100">
            {formatNumber(normalized.totalViews)}
          </p>
          <p className="mt-1 text-sm text-slate-300">Recorded portfolio view events</p>
        </div>

        {/* Unique Sessions */}
        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center justify-between text-slate-300">
            <span className="font-mono text-sm uppercase tracking-wider">Unique Sessions</span>
            <Users className="h-4 w-4 text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100">
            {formatNumber(normalized.uniqueSessions)}
          </p>
          <p className="mt-1 text-sm text-slate-300">Distinct visitor session IDs</p>
        </div>

        {/* 3D vs 2D Mode Usage */}
        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center justify-between text-slate-300">
            <span className="font-mono text-sm uppercase tracking-wider">3D vs 2D Mode</span>
            <Box className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-lg font-bold text-cyan-300">
              {normalized.modeTotal > 0 ? `${normalized.pct3D}%` : '0'}
              <span className="ml-1.5 text-sm font-normal text-slate-300">
                3D ({formatNumber(normalized.interactive3D)})
              </span>
            </span>
            <span className="font-mono text-base font-semibold text-indigo-300">
              {normalized.modeTotal > 0 ? `${normalized.pct2D}%` : '0'}
              <span className="ml-1.5 text-sm font-normal text-slate-300">
                2D ({formatNumber(normalized.reduced2D)})
              </span>
            </span>
          </div>
          <svg
            viewBox="0 0 100 6"
            role="img"
            aria-label={`3D mode ${normalized.interactive3D}, 2D mode ${normalized.reduced2D}`}
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800"
          >
            {normalized.modeTotal > 0 ? (
              <>
                <rect x="0" y="0" width={normalized.pct3D} height="6" fill="#22D3EE" />
                <rect
                  x={normalized.pct3D}
                  y="0"
                  width={normalized.pct2D}
                  height="6"
                  fill="#6366F1"
                />
              </>
            ) : (
              <rect x="0" y="0" width="100" height="6" fill="#1E293B" />
            )}
          </svg>
        </div>

        {/* Total Messages */}
        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center justify-between text-slate-300">
            <span className="font-mono text-sm uppercase tracking-wider">Messages</span>
            <MessageSquare className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100">
            {formatNumber(normalized.totalMessages)}
          </p>
          <p className="mt-1 text-sm text-slate-300">Persisted inquiry submissions</p>
        </div>
      </div>

      {/* Secondary Telemetry Strip: Section Engagement + Top Projects */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-slate-300">
            <Layers className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>Section Engagement</span>
          </div>
          {normalized.sections.length > 0 ? (
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {normalized.sections.slice(0, 5).map((sec) => (
                <li
                  key={sec.name}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0D1324] px-2.5 py-1 font-mono text-sm text-slate-200"
                >
                  <span className="text-slate-300">{sec.name}:</span>
                  <span className="font-semibold text-cyan-300">{formatNumber(sec.count)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-300">No section engagement recorded yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/85 p-3.5">
          <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-slate-300">
            <Activity className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Top Projects</span>
          </div>
          {normalized.projects.length > 0 ? (
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {normalized.projects.slice(0, 4).map((proj) => (
                <li
                  key={proj.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-[#0D1324] px-2.5 py-1 font-mono text-sm text-slate-200"
                >
                  <span className="max-w-[220px] truncate" title={proj.label}>
                    {proj.label}
                  </span>
                  {proj.views !== null && (
                    <span className="font-semibold text-emerald-300">
                      ({formatNumber(proj.views)})
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-300">No project interaction counts yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default TelemetryStatsBar;
