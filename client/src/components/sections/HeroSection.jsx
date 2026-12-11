import { Suspense, lazy } from 'react';
import { ArrowDownRight, Briefcase, Code2, Globe, Layers, Mail, Server, Sparkles } from 'lucide-react';
import { getLocalizedFallbackSnapshot } from '../../data/fallbackSnapshot';
import { getUiCopy } from '../../i18n/uiCopy';
import { WebGLFallbackCard } from '../common/WebGLFallbackCard';

const LazyPortfolioCanvas = lazy(() => import('../../three/PortfolioCanvas'));
const LazyHeroNeuralCore = lazy(() => import('../../three/HeroNeuralCore'));

const DOMAIN_ITEMS = [
  {
    id: 'ai-ml',
    accent: 'border-cyan-400/55 bg-cyan-400/15 text-cyan-200',
    icon: Sparkles,
  },
  {
    id: 'software-dev',
    accent: 'border-amber-400/55 bg-amber-500/15 text-amber-200',
    icon: Code2,
  },
  {
    id: 'react',
    accent: 'border-sky-400/55 bg-sky-500/15 text-sky-200',
    icon: Layers,
  },
  {
    id: 'nodejs',
    accent: 'border-emerald-400/55 bg-emerald-500/15 text-emerald-200',
    icon: Server,
  },
];

export function HeroSection({
  profile,
  activeDomain = 'ai-ml',
  onSelectDomain,
  is3DEnabled = true,
  supportsWebGL = true,
  prefersReducedMotion = false,
  fallbackReason = null,
  onEnable3D,
  onExploreProjects,
  onContactClick,
  lang = 'en',
}) {
  const copy = getUiCopy(lang).hero;
  const resolvedProfile = profile || getLocalizedFallbackSnapshot(lang).profile;
  const domainItems = DOMAIN_ITEMS.map((item) => ({
    ...item,
    label: copy.domains[item.id]?.label || item.id,
    fullTitle: copy.domains[item.id]?.fullTitle || item.id,
  }));
  const activeDomainMeta =
    domainItems.find((item) => item.id === activeDomain) || domainItems[0];

  const fallbackElement = (
    <WebGLFallbackCard
      lang={lang}
      title={copy.fallbackTitle}
      subtitle={`${copy.fallbackFocusPrefix}: ${activeDomainMeta.fullTitle}`}
      preset={activeDomainMeta.id}
      reason={fallbackReason || 'user-eco-mode'}
      supportsWebGL={supportsWebGL}
      onEnable3D={onEnable3D}
      metrics={[
        { label: copy.focusLabel.replace(':', ''), value: activeDomainMeta.fullTitle },
        { label: copy.fallbackThesisLabel, value: copy.fallbackThesisValue },
        { label: copy.fallbackStackLabel, value: copy.fallbackStackValue },
      ]}
      className="h-full min-h-[380px]"
    />
  );

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-slate-800/70 bg-[#060913] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="telemetry-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Profile & Controls */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/35 bg-[#0D1324]/90 px-4 py-1.5 font-mono text-sm text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-telemetry-pulse" />
            <span>{copy.badge}</span>
          </div>

          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              {resolvedProfile.name}
            </h1>
            <p className="mt-4 text-xl font-medium text-gradient-cyber sm:text-2xl">
              {copy.subheadline}
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {resolvedProfile.summary}
            </p>
          </div>

          {/* Availability & Work Mode Badges */}
          <div className="flex flex-wrap items-center gap-3">
            {resolvedProfile.availability && (
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-4 py-1.5 font-mono text-sm font-medium text-emerald-200">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-400 animate-telemetry-pulse"
                />
                <Briefcase className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>{resolvedProfile.availability}</span>
              </span>
            )}
            {resolvedProfile.workMode && (
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-indigo-500/12 px-4 py-1.5 font-mono text-sm font-medium text-indigo-200">
                <Globe className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                <span>{copy.workModeLabel}: {resolvedProfile.workMode}</span>
              </span>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              onClick={() => onExploreProjects?.()}
              className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] transition hover:brightness-110"
            >
              <span>{copy.viewProjects}</span>
              <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href="#contact"
              onClick={() => onContactClick?.()}
              className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0D1324]/90 px-6 py-3.5 text-base font-semibold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <Mail className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              <span>{copy.contactMe}</span>
            </a>
          </div>

          {/* 4 Roomy Pill Buttons Synced with HeroNeuralCore */}
          <div className="space-y-3 pt-1">
            <p className="font-mono text-sm text-slate-300">{copy.focusLabel}</p>
            <div className="flex flex-wrap gap-3">
              {domainItems.map((domain) => {
                const Icon = domain.icon;
                const isSelected = activeDomain === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectDomain?.(domain.id)}
                    className={`cyber-focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                      isSelected
                        ? domain.accent
                        : 'border-slate-700 bg-[#0D1324] text-slate-200 hover:border-slate-600 hover:text-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{domain.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Interactive / Standard Viewport */}
        <div className="lg:col-span-6">
          <div className="glass-panel relative h-[390px] w-full overflow-hidden rounded-3xl sm:h-[450px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 z-20 h-4 w-4 rounded-tl border-l-2 border-t-2 border-cyan-400/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 z-20 h-4 w-4 rounded-tr border-r-2 border-t-2 border-cyan-400/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 rounded-bl border-b-2 border-l-2 border-indigo-400/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 z-20 h-4 w-4 rounded-br border-b-2 border-r-2 border-indigo-400/45"
            />
            {is3DEnabled ? (
              <Suspense fallback={fallbackElement}>
                <LazyPortfolioCanvas
                  cameraPosition={[0, 0.35, 6.2]}
                  fallback={fallbackElement}
                >
                  <LazyHeroNeuralCore
                    activeDomain={activeDomain}
                    onSelectDomain={onSelectDomain}
                    reducedMotion={prefersReducedMotion}
                  />
                </LazyPortfolioCanvas>
              </Suspense>
            ) : (
              fallbackElement
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#060913]/85 px-4 py-2 font-mono text-sm text-slate-200 backdrop-blur">
              <span>{is3DEnabled ? copy.canvasHint3D : copy.canvasHint2D}</span>
              <span className="text-cyan-300">{activeDomainMeta.fullTitle}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
