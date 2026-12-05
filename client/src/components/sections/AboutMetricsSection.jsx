import { Award, BookOpen, GraduationCap, MapPin } from 'lucide-react';
import {
  fallbackAnalyticsSummary,
  fallbackEducation,
  fallbackProfile,
  fallbackSkillsMatrix,
} from '../../data/fallbackSnapshot';
import { CompetencyRadarChart } from '../analytics/CompetencyRadarChart';
import { TelemetryStatsBar } from '../analytics/TelemetryStatsBar';
import { TimelineImpactChart } from '../analytics/TimelineImpactChart';

export function AboutMetricsSection({
  profile = fallbackProfile,
  education = fallbackEducation,
  skillsMatrix = fallbackSkillsMatrix,
  analyticsSummary = fallbackAnalyticsSummary,
  analyticsLoading = false,
  activeAxis = null,
  onSelectAxis,
}) {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl space-y-12 px-4 py-20 sm:px-6 lg:px-8"
    >
      {/* Header + Education & Profile Summary */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/12 px-3 py-1 font-mono text-sm uppercase tracking-wider text-indigo-200">
            Academic &amp; Telemetry Profile
          </span>
          <h2 className="font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            About &amp; <span className="text-gradient-cyber">Engineering Metrics</span>
          </h2>
          <p className="text-base leading-relaxed text-slate-200">
            {profile.summary}
          </p>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-cyan-300">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>{profile.location}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(profile.highlights || fallbackProfile.highlights || []).map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-800 bg-[#060913]/85 p-3"
                >
                  <p className="font-mono text-sm text-slate-300">
                    {item.label}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-slate-100">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Education Timeline Cards */}
        <div className="space-y-4 lg:col-span-7">
          {education.map((edu, index) => {
            const isPrimary = index === 0;
            return (
              <article
                key={edu.id || edu.institution}
                className="glass-panel glass-panel-hover rounded-2xl p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isPrimary
                          ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                          : 'border-indigo-400/40 bg-indigo-500/10 text-indigo-300'
                      }`}
                    >
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-50">
                        {edu.institution}
                      </h3>
                      <p className="text-sm font-medium text-cyan-300">
                        {edu.degree}
                        {edu.title ? ` (${edu.title})` : ''}
                      </p>
                      {edu.location && (
                        <p className="mt-0.5 font-mono text-sm text-slate-300">{edu.location}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <span className="rounded-full border border-slate-700 bg-[#060913] px-3 py-1 font-mono text-sm text-slate-200">
                      {edu.period}
                    </span>
                    {edu.gpa && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-sm font-semibold text-emerald-300">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        GPA {edu.gpa}
                      </span>
                    )}
                    {edu.averageScore && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/35 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-sm font-semibold text-indigo-300">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        Average Score {edu.averageScore}
                      </span>
                    )}
                  </div>
                </div>

                {edu.thesis && (
                  <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3.5">
                    <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-cyan-300">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>Undergraduate Thesis</span>
                    </div>
                    <p className="mt-1.5 text-base leading-relaxed text-slate-200">{edu.thesis}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Live Analytics Telemetry Bar */}
      <TelemetryStatsBar summary={analyticsSummary} loading={analyticsLoading} />

      {/* Competency Radar & Impact Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <CompetencyRadarChart
            scores={skillsMatrix?.radarScores || fallbackSkillsMatrix.radarScores}
            activeAxis={activeAxis}
            onSelectAxis={onSelectAxis}
            methodologyNote={
              skillsMatrix?.methodologyNote || fallbackSkillsMatrix.methodologyNote
            }
          />
        </div>
        <div className="lg:col-span-6">
          <TimelineImpactChart
            series={skillsMatrix?.timelineSeries || fallbackSkillsMatrix.timelineSeries}
          />
        </div>
      </div>
    </section>
  );
}

export default AboutMetricsSection;
