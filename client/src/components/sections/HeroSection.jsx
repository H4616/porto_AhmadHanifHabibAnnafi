import { Suspense, lazy } from 'react';
import { ArrowDownRight, Code2, Layers, Mail, Server, Sparkles } from 'lucide-react';
import { fallbackProfile } from '../../data/fallbackSnapshot';
import { WebGLFallbackCard } from '../common/WebGLFallbackCard';

const LazyPortfolioCanvas = lazy(() => import('../../three/PortfolioCanvas'));
const LazyHeroNeuralCore = lazy(() => import('../../three/HeroNeuralCore'));

const DOMAIN_ITEMS = [
  {
    id: 'ai-ml',
    label: 'AI / ML',
    fullTitle: 'AI / ML Engineer',
    accent: 'border-cyan-400/55 bg-cyan-400/15 text-cyan-200',
    icon: Sparkles,
  },
  {
    id: 'software-dev',
    label: 'Software Dev',
    fullTitle: 'Software Developer',
    accent: 'border-amber-400/55 bg-amber-500/15 text-amber-200',
    icon: Code2,
  },
  {
    id: 'react',
    label: 'React',
    fullTitle: 'React Ecosystem',
    accent: 'border-sky-400/55 bg-sky-500/15 text-sky-200',
    icon: Layers,
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    fullTitle: 'Node.js & Backend',
    accent: 'border-emerald-400/55 bg-emerald-500/15 text-emerald-200',
    icon: Server,
  },
];

export function HeroSection({
  profile = fallbackProfile,
  activeDomain = 'ai-ml',
  onSelectDomain,
  is3DEnabled = true,
  supportsWebGL = true,
  prefersReducedMotion = false,
  fallbackReason = null,
  onEnable3D,
  onExploreProjects,
  onContactClick,
}) {
  const activeDomainMeta =
    DOMAIN_ITEMS.find((item) => item.id === activeDomain) || DOMAIN_ITEMS[0];

  const fallbackElement = (
    <WebGLFallbackCard
      title="Interactive Core"
      subtitle={`Focus: ${activeDomainMeta.fullTitle}`}
      preset={activeDomainMeta.id}
      reason={fallbackReason || 'user-eco-mode'}
      supportsWebGL={supportsWebGL}
      onEnable3D={onEnable3D}
      metrics={[
        { label: 'Focus', value: activeDomainMeta.fullTitle },
        { label: 'Education', value: 'S.Kom · GPA 3.6' },
        { label: 'Core Stack', value: 'Node.js · React' },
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
            <span>AI / ML Engineer · Software Developer</span>
          </div>

          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              {profile.name}
            </h1>
            <p className="mt-4 text-xl font-medium text-gradient-cyber sm:text-2xl">
              Node.js &amp; React · Computer Vision (YOLO + ViT + StyleGAN3-ADA)
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {profile.summary}
            </p>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              onClick={() => onExploreProjects?.()}
              className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] transition hover:brightness-110"
            >
              <span>View Projects</span>
              <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href="#contact"
              onClick={() => onContactClick?.()}
              className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0D1324]/90 px-6 py-3.5 text-base font-semibold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <Mail className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              <span>Contact Me</span>
            </a>
          </div>

          {/* 4 Roomy Pill Buttons Synced with HeroNeuralCore */}
          <div className="space-y-3 pt-1">
            <p className="font-mono text-sm text-slate-300">Focus Area:</p>
            <div className="flex flex-wrap gap-3">
              {DOMAIN_ITEMS.map((domain) => {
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

        {/* Right 3D / 2D Viewport */}
        <div className="lg:col-span-6">
          <div className="glass-panel relative h-[390px] w-full overflow-hidden rounded-3xl sm:h-[450px]">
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
              <span>{is3DEnabled ? 'Drag or click 3D nodes' : '2D View Active'}</span>
              <span className="text-cyan-300">{activeDomainMeta.fullTitle}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
