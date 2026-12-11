import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Filter,
  Layers,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { getLocalizedFallbackSnapshot } from '../../data/fallbackSnapshot';
import { getUiCopy } from '../../i18n/uiCopy';

export const PROJECT_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'ai-cv', label: 'AI & CV' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'iot', label: 'IoT & Robotics' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'mobile', label: 'Mobile' },
];

const CATEGORY_ACCENTS = {
  'ai-cv': 'border-indigo-400/35 bg-indigo-500/12 text-indigo-200',
  cloud: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  iot: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  fullstack: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-200',
  mobile: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
};

export function ProjectsSection({
  projects,
  selectedCategory = 'all',
  onSelectCategory,
  onSelectProject,
  loading = false,
  lang = 'en',
}) {
  const [showEarlier, setShowEarlier] = useState(false);
  const copy = getUiCopy(lang).projects;
  const resolvedProjects = Array.isArray(projects)
    ? projects
    : getLocalizedFallbackSnapshot(lang).projects;

  const isAllCategory = selectedCategory === 'all';
  const featuredProjects = resolvedProjects.filter((p) => p.featured !== false);
  const earlierCount = Math.max(0, resolvedProjects.length - featuredProjects.length);
  const canToggleEarlier = isAllCategory && earlierCount > 0 && featuredProjects.length > 0;

  const visibleProjects =
    canToggleEarlier && !showEarlier ? featuredProjects : resolvedProjects;

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 font-mono text-sm uppercase tracking-wider text-cyan-300">
            <Layers className="h-4 w-4" aria-hidden="true" />
            {copy.badge}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            {copy.headingLead} <span className="text-gradient-cyber">{copy.headingAccent}</span>
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-200">
            {copy.subtitle}
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          role="group"
          aria-label="Project category filters"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-sm text-slate-300">
            <Filter className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            {copy.filterLabel}
          </span>
          {PROJECT_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedCategory === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory?.(option.id)}
                className={`cyber-focus-ring rounded-xl border px-3.5 py-2 font-mono text-sm font-medium transition ${
                  isSelected
                    ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                    : 'border-slate-800 bg-[#0D1324] text-slate-200 hover:border-slate-700 hover:text-slate-50'
                }`}
              >
                {copy.filters[option.id] || option.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="glass-panel h-72 animate-pulse rounded-2xl p-6" />
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-base text-slate-200">
          {copy.emptyState}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleProjects.map((project) => {
              const categoryBadge =
                CATEGORY_ACCENTS[project.category] ||
                'border-slate-700 bg-slate-800/70 text-slate-200';
              const isPrivateEnterprise = project.enterpriseAccess === 'private-internal';
              const statusLower = String(project.status || '').toLowerCase();
              const isOnDevelop =
                statusLower === 'on develop' ||
                statusLower === 'sedang dikembangkan' ||
                (String(project.period || '').toLowerCase().includes('in progress') &&
                  !project.links?.live);

              return (
                <article
                  key={project.id || project.slug}
                  className="glass-panel glass-panel-hover group relative flex flex-col justify-between rounded-2xl p-6 sm:p-7"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 font-mono text-sm font-medium uppercase ${categoryBadge}`}
                        >
                          {project.category}
                        </span>
                        {isPrivateEnterprise && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/12 px-3 py-1 font-mono text-sm text-indigo-200">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.privateBadge}</span>
                          </span>
                        )}
                        {isOnDevelop && (
                          <span className="rounded-full border border-amber-400/40 bg-amber-500/12 px-3 py-1 font-mono text-sm text-amber-200">
                            {copy.onDevelopBadge}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-sm text-slate-300">{project.period}</span>
                    </div>

                    {project.organization && (
                      <p className="mt-3 font-mono text-sm text-cyan-300">{project.organization}</p>
                    )}

                    <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-slate-50">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 text-base leading-relaxed text-slate-200">
                      {project.subtitle || project.summary}
                    </p>

                    {project.financialImpact?.headline && (
                      <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                        <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-emerald-300">
                          <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{copy.costImpactLabel}</span>
                        </div>
                        <p className="mt-1 text-base font-medium leading-snug text-emerald-100">
                          {project.financialImpact.headline}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(project.techStack || []).slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-slate-800 bg-[#060913]/85 px-3 py-1 font-mono text-sm text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800/80 pt-5">
                    {project.links?.live && (
                      <a
                        href={project.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cyber-focus-ring inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/12 px-4 py-2.5 font-mono text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/22"
                      >
                        <span>{copy.openLiveApp}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectProject?.(project)}
                      className="cyber-focus-ring inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-400/14 px-4 py-2.5 font-mono text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/24"
                    >
                      <span>{copy.viewDetails3D}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {canToggleEarlier && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowEarlier((prev) => !prev)}
                className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0D1324] px-5 py-3 font-mono text-sm font-semibold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
              >
                {showEarlier ? (
                  <>
                    <ChevronUp className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    <span>{copy.showFeaturedOnly(featuredProjects.length)}</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    <span>{copy.showEarlier(earlierCount)}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ProjectsSection;
