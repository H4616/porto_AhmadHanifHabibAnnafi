import { Suspense, lazy, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { getUiCopy } from '../../i18n/uiCopy';
import { WebGLFallbackCard } from './WebGLFallbackCard';

const LazyPortfolioCanvas = lazy(() => import('../../three/PortfolioCanvas'));
const LazyDomainShowcase3D = lazy(() => import('../../three/DomainShowcase3D'));

const ACCENT_BY_CATEGORY = {
  'ai-cv': '#22D3EE',
  cloud: '#6366F1',
  iot: '#10B981',
  fullstack: '#F59E0B',
  mobile: '#38BDF8',
};

export function ProjectDetailModal({
  project = null,
  isOpen = Boolean(project),
  onClose,
  is3DEnabled = true,
  supportsWebGL = true,
  prefersReducedMotion = false,
  fallbackReason = null,
  onEnable3D,
  lang = 'en',
}) {
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const allCopy = getUiCopy(lang);
  const copy = allCopy.modal;
  const projectBadges = allCopy.projects;

  useEffect(() => {
    if (!isOpen || !project) {
      return undefined;
    }

    previousFocusRef.current = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, project, onClose]);

  if (!isOpen || !project) {
    return null;
  }

  const accentColor =
    project.accentColor || ACCENT_BY_CATEGORY[project.category] || '#22D3EE';
  const isPrivateEnterprise = project.enterpriseAccess === 'private-internal';
  const statusLower = String(project.status || '').toLowerCase();
  const isOnDevelop =
    statusLower === 'on develop' ||
    statusLower === 'sedang dikembangkan' ||
    (String(project.period || '').toLowerCase().includes('in progress') &&
      !project.links?.live);

  const fallbackElement = (
    <WebGLFallbackCard
      lang={lang}
      title={project.title}
      subtitle={project.organization}
      preset={project.scenePreset || 'cv-pothole'}
      reason={fallbackReason || 'user-eco-mode'}
      supportsWebGL={supportsWebGL}
      onEnable3D={onEnable3D}
      metrics={(project.impactMetrics || []).slice(0, 3).map((item, idx) => ({
        label: `0${idx + 1}`,
        value: item,
      }))}
      className="h-full min-h-[300px]"
    />
  );

  return (
    <div
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/85 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="glass-panel relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-cyan-400/35 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.85)] sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
              <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-0.5 uppercase text-cyan-200">
                {project.category}
              </span>
              <span className="rounded-full border border-slate-700 bg-[#060913] px-3 py-0.5 text-slate-200">
                {project.period}
              </span>
              {isPrivateEnterprise && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-indigo-500/12 px-3 py-0.5 text-indigo-200">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{projectBadges.privateBadge}</span>
                </span>
              )}
              {isOnDevelop && (
                <span className="rounded-full border border-amber-400/40 bg-amber-500/12 px-3 py-0.5 text-amber-200">
                  {projectBadges.onDevelopBadge}
                </span>
              )}
              <span className="text-slate-300">{project.organization}</span>
            </div>
            <h2
              id="project-modal-title"
              className="mt-3 font-display text-2xl font-bold text-slate-50 sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-base text-cyan-300">{project.role}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => onClose?.()}
            aria-label={copy.closeLabel}
            className="cyber-focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#060913] text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Showcase + Summary */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#060913] sm:h-[340px]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-3.5 w-3.5 rounded-tl border-l-2 border-t-2 border-cyan-400/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 z-20 h-3.5 w-3.5 rounded-tr border-r-2 border-t-2 border-cyan-400/45"
              />
              {is3DEnabled ? (
                <Suspense fallback={fallbackElement}>
                  <LazyPortfolioCanvas
                    cameraPosition={[0, 1.35, 5.4]}
                    fallback={fallbackElement}
                  >
                    <LazyDomainShowcase3D
                      preset={project.scenePreset || 'cv-pothole'}
                      accentColor={accentColor}
                      reducedMotion={prefersReducedMotion}
                    />
                  </LazyPortfolioCanvas>
                </Suspense>
              ) : (
                fallbackElement
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#060913]/85 px-3.5 py-1.5 font-mono text-sm text-slate-200 backdrop-blur">
                <span>{copy.interactive3D}</span>
                <span>{is3DEnabled ? copy.dragToRotate : copy.view2D}</span>
              </div>
            </div>

            {isPrivateEnterprise && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10 p-4 text-sm leading-relaxed text-indigo-100">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                <span>{copy.privateScaleNote}</span>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-5">
              <p className="font-mono text-sm uppercase tracking-wider text-cyan-300">
                {copy.executiveSummary}
              </p>
              <p className="mt-2 text-base leading-relaxed text-slate-100">{project.summary}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-4">
                <p className="font-mono text-sm uppercase tracking-wider text-amber-300">
                  {copy.problemContext}
                </p>
                <p className="mt-2 text-base leading-relaxed text-slate-200">{project.problem}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-4">
                <p className="font-mono text-sm uppercase tracking-wider text-emerald-300">
                  {copy.engineeredSolution}
                </p>
                <p className="mt-2 text-base leading-relaxed text-slate-200">{project.solution}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Operational & Financial Cost Impact Block */}
        {project.financialImpact && (
          <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 sm:p-6">
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-emerald-300">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              <span>{copy.costImpactHeading}</span>
            </div>
            <p className="mt-2 font-mono text-sm text-emerald-200">{copy.costEfficiencySublabel}</p>
            <h3 className="mt-1 font-display text-lg font-semibold text-emerald-50">
              {project.financialImpact.headline}
            </h3>
            {project.financialImpact.summary && (
              <p className="mt-1.5 text-base leading-relaxed text-slate-100">
                {project.financialImpact.summary}
              </p>
            )}
            {Array.isArray(project.financialImpact.levers) &&
              project.financialImpact.levers.length > 0 && (
                <ul className="mt-3 space-y-2 text-base leading-relaxed text-emerald-100">
                  {project.financialImpact.levers.map((lever, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                      />
                      <span>{lever}</span>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        )}

        {/* Architecture Highlights & Operational Outcomes */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-5">
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-indigo-300">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>{copy.architectureHighlights}</span>
            </div>
            <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-200">
              {(project.architectureHighlights || []).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-5">
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{copy.operationalSublabel}</span>
            </div>
            <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-200">
              {(project.impactMetrics || []).map((metric, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-1 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{metric}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Full Tech Stack & Links Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
          <div className="flex flex-wrap gap-2">
            {(project.techStack || []).map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-slate-800 bg-[#060913] px-3 py-1 font-mono text-sm text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.links?.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2.5 font-mono text-sm font-semibold text-slate-950 transition hover:brightness-110"
              >
                <span>{copy.openLiveApp}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetailModal;
