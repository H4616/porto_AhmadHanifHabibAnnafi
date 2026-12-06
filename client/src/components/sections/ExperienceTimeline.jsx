import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { getLocalizedFallbackSnapshot } from '../../data/fallbackSnapshot';
import { getUiCopy } from '../../i18n/uiCopy';

const PROJECT_BY_ENTRY_ID = {
  'exp-injourney-yia': 'safire-arff-yia',
  'exp-kkn-duwet': 'duwet-iot-ph-monitoring',
  'exp-bangkit-2024-cc': 'telabatik-bangkit-gcp',
  'exp-bangkit-2023-md': 'empaq-bangkit-android',
  'org-ruvy': 'ruvy-wheel-robot',
};

const DOMAIN_BY_ENTRY_ID = {
  'exp-injourney-yia': 'Full-Stack',
  'exp-kkn-duwet': 'IoT & Robotics',
  'exp-bangkit-2024-cc': 'Cloud Computing',
  'exp-bangkit-2023-md': 'Mobile',
  'exp-gateball-upn': 'Data Operations',
};

const DOMAIN_BADGE_STYLES = {
  'Backend & DevOps': 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200',
  'Full-Stack': 'border-cyan-400/35 bg-cyan-400/10 text-cyan-200',
  'AI & Computer Vision': 'border-indigo-400/35 bg-indigo-500/12 text-indigo-200',
  'Cloud Computing': 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  'IoT & Robotics': 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  Mobile: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
  'Data Operations': 'border-slate-600/70 bg-slate-800/70 text-slate-200',
};

export function ExperienceTimeline({
  education,
  experiences,
  organizations,
  onSelectProject,
  onTabChange,
  lang = 'en',
}) {
  const [activeTab, setActiveTab] = useState('work');
  const [expandedIds, setExpandedIds] = useState({});
  const copy = getUiCopy(lang).experience;
  const localizedFallback = getLocalizedFallbackSnapshot(lang);
  const resolvedEducation = Array.isArray(education) ? education : localizedFallback.education;
  const resolvedExperiences = Array.isArray(experiences)
    ? experiences
    : localizedFallback.experiences;
  const resolvedOrganizations = Array.isArray(organizations)
    ? organizations
    : localizedFallback.organizations;

  const handleTabSwitch = (nextTab) => {
    setActiveTab(nextTab);
    if (typeof onTabChange === 'function') {
      onTabChange(nextTab);
    }
  };

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="experience" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Education Block */}
      <div className="mb-14">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/12 px-3.5 py-1 font-mono text-sm uppercase tracking-wider text-indigo-200">
          {copy.badge}
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
          {copy.headingLead} <span className="text-gradient-cyber">{copy.headingAccent}</span>
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {resolvedEducation.map((edu, index) => (
            <article
              key={edu.id || edu.institution}
              className="glass-panel glass-panel-hover rounded-2xl p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      index === 0
                        ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                        : 'border-indigo-400/40 bg-indigo-500/10 text-indigo-300'
                    }`}
                  >
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-50">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-base font-medium text-cyan-300">
                      {edu.degree}
                      {edu.title ? ` (${edu.title})` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                  <span className="rounded-full border border-slate-700 bg-[#060913] px-3 py-1 text-slate-200">
                    {edu.period}
                  </span>
                  {edu.gpa && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-200">
                      <Award className="h-4 w-4" aria-hidden="true" />
                      {copy.gpaLabel} {edu.gpa}
                    </span>
                  )}
                  {edu.averageScore && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/12 px-3 py-1 font-semibold text-indigo-200">
                      <Award className="h-4 w-4" aria-hidden="true" />
                      {copy.averageScoreLabel} {edu.averageScore}
                    </span>
                  )}
                </div>
              </div>

              {edu.thesis && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-[#060913]/80 p-4">
                  <div className="flex items-center gap-2 font-mono text-sm text-cyan-300">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.thesisLabel}</span>
                  </div>
                  <p className="mt-1.5 text-base leading-relaxed text-slate-100">{edu.thesis}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* Experience & Organizations Header + Tabs */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h3 className="font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            {copy.subHeading}
          </h3>
          <p className="mt-1.5 max-w-2xl text-base leading-relaxed text-slate-200">
            {copy.subDescription}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Experience categories"
          className="inline-flex self-start rounded-xl border border-slate-800 bg-[#0D1324] p-1.5"
        >
          <button
            type="button"
            role="tab"
            id="tab-work"
            aria-selected={activeTab === 'work'}
            aria-controls="panel-work"
            onClick={() => handleTabSwitch('work')}
            className={`cyber-focus-ring inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'work'
                ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/40'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>{copy.tabWork}</span>
            <span className="rounded-full bg-[#060913] px-2.5 py-0.5 font-mono text-sm text-cyan-300">
              {resolvedExperiences.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-organizations"
            aria-selected={activeTab === 'organizations'}
            aria-controls="panel-organizations"
            onClick={() => handleTabSwitch('organizations')}
            className={`cyber-focus-ring inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'organizations'
                ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{copy.tabOrgs}</span>
            <span className="rounded-full bg-[#060913] px-2.5 py-0.5 font-mono text-sm text-indigo-300">
              {resolvedOrganizations.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Panel 1: Work & Programs (Compact summary + Details toggle) */}
      {activeTab === 'work' && (
        <div
          role="tabpanel"
          id="panel-work"
          aria-labelledby="tab-work"
          className="mt-8 grid gap-5"
        >
          {resolvedExperiences.map((exp) => {
            const domain = exp.domain || DOMAIN_BY_ENTRY_ID[exp.id] || 'Engineering';
            const projectSlug = exp.projectSlug ?? PROJECT_BY_ENTRY_ID[exp.id] ?? null;
            const projectSlugs =
              Array.isArray(exp.projectSlugs) && exp.projectSlugs.length > 0
                ? exp.projectSlugs
                : projectSlug
                  ? [projectSlug]
                  : [];
            const domainBadge =
              DOMAIN_BADGE_STYLES[domain] ||
              'border-slate-700 bg-slate-800/60 text-slate-200';
            const highlights = Array.isArray(exp.highlights) ? exp.highlights : [];
            const isExpanded = Boolean(expandedIds[exp.id]);
            const defaultVisibleCount = exp.id === 'exp-injourney-yia' ? 3 : 1;
            const visibleHighlights = isExpanded
              ? highlights
              : highlights.slice(0, defaultVisibleCount);

            return (
              <article key={exp.id} className="glass-panel glass-panel-hover rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-3 py-0.5 font-mono text-sm font-medium ${domainBadge}`}
                    >
                      {domain}
                    </span>
                    <h4 className="mt-2.5 font-display text-xl font-semibold text-slate-50">
                      {exp.role}
                    </h4>
                    <p className="mt-1 text-base font-medium text-cyan-300">{exp.organization}</p>
                  </div>

                  <div className="flex flex-col items-start gap-1 font-mono text-sm text-slate-300 sm:items-end">
                    <span className="inline-flex items-center gap-1.5 text-slate-100">
                      <Calendar className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      {exp.period}
                    </span>
                    {exp.location && (
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        {exp.location}
                      </span>
                    )}
                  </div>
                </div>

                {visibleHighlights.length > 0 && (
                  <ul className="mt-4 space-y-2 text-base leading-relaxed text-slate-200">
                    {visibleHighlights.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {isExpanded && exp.techStack && exp.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {exp.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-slate-800 bg-[#060913]/85 px-3 py-1 font-mono text-sm text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800/80 pt-4">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpanded(exp.id)}
                    className="cyber-focus-ring inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#060913] px-3.5 py-2 font-mono text-sm font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    <span>{isExpanded ? copy.detailsHide : copy.detailsShow}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  {typeof onSelectProject === 'function' &&
                    projectSlugs.map((slug) => (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => onSelectProject(slug)}
                        className="cyber-focus-ring inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/12 px-3.5 py-2 font-mono text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/22"
                      >
                        <span>
                          {projectSlugs.length > 1
                            ? copy.projectInspectLabels?.[slug] || copy.inspectProject
                            : copy.inspectProject}
                        </span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab Panel 2: Organizations (KSL & RUVY) */}
      {activeTab === 'organizations' && (
        <div
          role="tabpanel"
          id="panel-organizations"
          aria-labelledby="tab-organizations"
          className="mt-8 grid gap-6 md:grid-cols-2"
        >
          {resolvedOrganizations.map((org) => {
            const orgTitle = org.organization || org.name;
            const projectSlug = org.projectSlug ?? PROJECT_BY_ENTRY_ID[org.id] ?? null;

            return (
              <article
                key={org.id}
                className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-indigo-400/40 bg-indigo-500/12 px-3 py-1 font-mono text-sm font-medium text-indigo-200">
                      {org.id === 'org-ksl' ? 'KSL' : org.id === 'org-ruvy' ? 'RUVY' : 'Org'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm text-slate-300">
                      <Calendar className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                      {org.period}
                    </span>
                  </div>

                  <h4 className="mt-4 font-display text-xl font-semibold text-slate-50">
                    {orgTitle}
                  </h4>
                  <p className="mt-1 text-base font-medium text-cyan-300">{org.role}</p>
                  {org.location && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-sm text-slate-300">
                      <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      {org.location}
                    </p>
                  )}

                  {org.summary && (
                    <p className="mt-4 text-base leading-relaxed text-slate-200">{org.summary}</p>
                  )}
                </div>

                {projectSlug && typeof onSelectProject === 'function' && (
                  <div className="mt-6 border-t border-slate-800/80 pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectProject(projectSlug)}
                      className="cyber-focus-ring inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/12 px-4 py-2 font-mono text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/22"
                    >
                      <span>{copy.inspectProject}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ExperienceTimeline;
