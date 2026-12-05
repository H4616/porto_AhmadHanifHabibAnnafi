import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  Server,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { fallbackAiShowcasePipeline, fallbackSkills } from '../../data/fallbackSnapshot';

const DEFAULT_COMPACT_STAGES = [
  {
    id: 'stylegan3-ada',
    label: 'StyleGAN3-ADA',
    summary:
      'Menghasilkan citra lubang jalan sintetis untuk menyeimbangkan variasi data latih yang langka.',
  },
  {
    id: 'yolo-detector',
    label: 'YOLO',
    summary:
      'Mendeteksi kandidat lokasi lubang jalan pada frame secara cepat dan real-time.',
  },
  {
    id: 'vit-verifier',
    label: 'ViT',
    summary:
      'Memverifikasi setiap kandidat untuk menyaring false positive seperti bayangan atau tambalan aspal.',
  },
];

function normalizeSkillsData(skillsProp) {
  if (
    skillsProp &&
    !Array.isArray(skillsProp) &&
    Array.isArray(skillsProp.roles) &&
    Array.isArray(skillsProp.frameworks)
  ) {
    return {
      roles: skillsProp.roles,
      frameworks: skillsProp.frameworks,
    };
  }
  return fallbackSkills;
}

export function SkillsSection({
  skills = fallbackSkills,
  aiPipeline = fallbackAiShowcasePipeline,
  activeCategory = null,
  onSelectCategory,
  onOpenAiArchitecture,
}) {
  const { roles, frameworks } = normalizeSkillsData(skills);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const closeButtonRef = useRef(null);
  const triggerButtonRef = useRef(null);

  const research =
    aiPipeline?.researchShowcase || fallbackAiShowcasePipeline.researchShowcase;
  const compactStages =
    Array.isArray(research?.compactStages) && research.compactStages.length > 0
      ? research.compactStages
      : DEFAULT_COMPACT_STAGES;
  const fullStages =
    Array.isArray(research?.stages) && research.stages.length > 0
      ? research.stages
      : fallbackAiShowcasePipeline.researchShowcase.stages;
  const costEfficiency =
    research?.costEfficiency || fallbackAiShowcasePipeline.researchShowcase.costEfficiency;

  useEffect(() => {
    if (!aiModalOpen) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAiModalOpen(false);
        triggerButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [aiModalOpen]);

  const handleOpenModal = () => {
    setAiModalOpen(true);
    onOpenAiArchitecture?.('research-pipeline-modal');
  };

  const handleCloseModal = () => {
    setAiModalOpen(false);
    triggerButtonRef.current?.focus();
  };

  return (
    <section
      id="skills"
      className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 font-mono text-sm uppercase tracking-wider text-cyan-300">
          Core Competencies
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
          Roles &amp; <span className="text-gradient-cyber">Core Frameworks</span>
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-200">
          Focused engineering capabilities across AI/ML Computer Vision and full-stack Node.js &amp;
          React software delivery.
        </p>
      </div>

      {/* 2 Role Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {roles.map((role) => {
          const isAi = role.id === 'ai-ml';
          const isSelected = activeCategory === role.id;
          return (
            <article
              key={role.id}
              onClick={() => onSelectCategory?.(isSelected ? null : role.id)}
              className={`glass-panel glass-panel-hover cursor-pointer rounded-2xl p-6 transition ${
                isSelected ? 'border-cyan-400/60 shadow-[0_0_24px_rgba(34,211,238,0.16)]' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isAi
                      ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                      : 'border-amber-400/40 bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {isAi ? (
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Code2 className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-50">
                    {role.title}
                  </h3>
                  <p className="mt-1.5 text-base leading-relaxed text-slate-200">
                    {role.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {(role.items || []).map((item) => (
                  <span
                    key={item}
                    className={`rounded-lg border px-3.5 py-1.5 font-mono text-sm font-medium ${
                      isAi
                        ? 'border-cyan-400/35 bg-cyan-400/10 text-cyan-100'
                        : 'border-amber-400/35 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* 2 Core Frameworks Cards (Node.js & React) */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {frameworks.map((fw) => {
          const isNode = fw.id === 'nodejs';
          const isSelected = activeCategory === fw.id;
          return (
            <article
              key={fw.id}
              onClick={() => onSelectCategory?.(isSelected ? null : fw.id)}
              className={`glass-panel glass-panel-hover cursor-pointer rounded-2xl p-6 transition ${
                isSelected ? 'border-emerald-400/60 shadow-[0_0_24px_rgba(16,185,129,0.16)]' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    isNode
                      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-sky-400/40 bg-sky-500/10 text-sky-300'
                  }`}
                >
                  {isNode ? (
                    <Server className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Cpu className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-50">
                    {fw.name}
                  </h3>
                  <p className="font-mono text-sm text-slate-300">{fw.role}</p>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-base leading-relaxed text-slate-200">
                {(fw.highlights || []).map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`mt-1 h-4 w-4 shrink-0 ${
                        isNode ? 'text-emerald-400' : 'text-sky-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Compact 3-Step Thesis Pipeline Strip (StyleGAN3-ADA -> YOLO -> ViT) */}
      <div className="glass-panel mt-8 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-sm uppercase tracking-wider text-cyan-300">
              AI / ML Thesis Pipeline
            </span>
            <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
              StyleGAN3-ADA → YOLO → Vision Transformer (ViT)
            </h3>
          </div>

          <button
            ref={triggerButtonRef}
            type="button"
            onClick={handleOpenModal}
            className="cyber-focus-ring inline-flex items-center gap-2 self-start rounded-xl border border-cyan-400/45 bg-cyan-400/15 px-4 py-2.5 font-mono text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/25 sm:self-auto"
          >
            <span>View AI Architecture</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {compactStages.map((stage, idx) => (
            <div
              key={stage.id || stage.label}
              className="rounded-xl border border-slate-800 bg-[#060913]/80 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-cyan-300">
                  Step 0{idx + 1}
                </span>
                {idx < compactStages.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 text-slate-400 md:block" aria-hidden="true" />
                )}
              </div>
              <h4 className="mt-2 font-display text-lg font-semibold text-slate-50">
                {stage.label}
              </h4>
              <p className="mt-2 text-base leading-relaxed text-slate-200">{stage.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Lightweight Pop-up Modal Detail AI Pipeline */}
      {aiModalOpen && (
        <div
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseModal();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/85 p-4 backdrop-blur-md sm:p-6"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-architecture-modal-title"
            className="glass-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-cyan-400/35 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.85)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/12 px-3 py-1 font-mono text-sm text-amber-200">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  {research.badge || 'Interactive Architecture Simulation'}
                </span>
                <h2
                  id="ai-architecture-modal-title"
                  className="mt-3 font-display text-2xl font-bold text-slate-50 sm:text-3xl"
                >
                  {research.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseModal}
                aria-label="Close AI architecture modal"
                className="cyber-focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#060913] text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {research.disclaimer && (
              <div
                role="note"
                className="mt-5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-100"
              >
                {research.disclaimer}
              </div>
            )}

            <div className="mt-6 space-y-4">
              {fullStages.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-2xl border border-slate-800 bg-[#060913]/80 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-cyan-200">
                      0{stage.order} · {stage.name}
                    </h3>
                    <span className="font-mono text-sm text-slate-300">{stage.role}</span>
                  </div>
                  <p className="mt-3 text-base leading-relaxed text-slate-200">
                    <strong className="text-slate-50">Input:</strong> {stage.inputDescription}
                  </p>
                  <p className="mt-2 text-base leading-relaxed text-slate-200">
                    <strong className="text-slate-50">Output:</strong> {stage.outputDescription}
                  </p>
                  <p className="mt-2 text-base leading-relaxed text-slate-300">
                    <strong className="text-slate-100">Architecture:</strong>{' '}
                    {stage.architectureNotes}
                  </p>
                </div>
              ))}
            </div>

            {costEfficiency && (
              <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-emerald-300">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                  <span>{costEfficiency.title}</span>
                </div>
                <p className="mt-2 text-base leading-relaxed text-slate-100">
                  {costEfficiency.summary}
                </p>
                <ul className="mt-3 space-y-2 text-base leading-relaxed text-slate-200">
                  {(costEfficiency.points || []).map((pt) => (
                    <li key={pt.id || pt.label}>
                      <strong className="text-emerald-200">{pt.label}:</strong> {pt.detail}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default SkillsSection;
