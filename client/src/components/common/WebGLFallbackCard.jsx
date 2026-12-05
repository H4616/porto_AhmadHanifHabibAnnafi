import { Box, Cpu, Layers, ShieldAlert } from 'lucide-react';

const REASON_COPY = {
  'webgl-unavailable':
    'WebGL rendering context is unavailable on this device. Showing the clean 2D architecture view instead.',
  'reduced-motion':
    'System reduced-motion preference is active. Switched to calm 2D view for comfortable reading.',
  'user-eco-mode':
    '2D View is active to keep performance lightweight while keeping all architecture details readable.',
};

const PRESET_BADGES = {
  'airport-radar': { label: 'SAFIRE ARFF Radar', accent: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10' },
  'service-ticket': { label: 'YIA Care Complaint Flow', accent: 'text-amber-300 border-amber-400/40 bg-amber-500/10' },
  'perimeter-security': { label: 'Nawasena AVSEC Perimeter', accent: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10' },
  'cv-pothole': { label: 'YOLO + ViT + StyleGAN3', accent: 'text-indigo-300 border-indigo-400/40 bg-indigo-500/10' },
  'cloud-mesh': { label: 'TELABATIK GCP Mesh', accent: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10' },
  'iot-sensor': { label: 'Duwet IoT pH + Telegram', accent: 'text-amber-300 border-amber-400/40 bg-amber-500/10' },
  'mobile-node': { label: 'EMPAQ Kotlin Android', accent: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10' },
  'robotics-rover': { label: 'RUVY Wheeled Robotics', accent: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10' },
  'ai-ml': { label: 'AI / ML Engineer', accent: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10' },
  'software-dev': { label: 'Software Developer', accent: 'text-amber-300 border-amber-400/40 bg-amber-500/10' },
  react: { label: 'React Ecosystem', accent: 'text-sky-300 border-sky-400/40 bg-sky-500/10' },
  nodejs: { label: 'Node.js & Backend', accent: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10' },
};

export function WebGLFallbackCard({
  title = 'Architecture Overview',
  subtitle = '2D View Mode',
  reason = 'user-eco-mode',
  preset = 'ai-ml',
  metrics = [],
  supportsWebGL = true,
  onEnable3D,
  className = '',
}) {
  const effectiveReason = !supportsWebGL ? 'webgl-unavailable' : reason;
  const reasonDescription = REASON_COPY[effectiveReason] || REASON_COPY['user-eco-mode'];
  const presetMeta = PRESET_BADGES[preset] || {
    label: 'Architecture Schematic',
    accent: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10',
  };

  return (
    <div
      className={`glass-panel telemetry-grid relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 ${className}`}
      role="region"
      aria-label={title}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-indigo-500/12 blur-3xl"
      />

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-sm font-medium ${presetMeta.accent}`}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            {presetMeta.label}
          </span>

          <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#060913]/85 px-3 py-1 font-mono text-sm text-slate-200">
            {supportsWebGL ? (
              <Cpu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-amber-300" aria-hidden="true" />
            )}
            2D View
          </span>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-slate-50">{title}</h3>
          <p className="mt-1 font-mono text-sm text-cyan-300">{subtitle}</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-4">
          <svg viewBox="0 0 380 104" className="h-24 w-full" aria-hidden="true">
            <line
              x1="44"
              y1="52"
              x2="138"
              y2="52"
              stroke="#22D3EE"
              strokeOpacity="0.5"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="138"
              y1="52"
              x2="242"
              y2="52"
              stroke="#6366F1"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="242"
              y1="52"
              x2="336"
              y2="52"
              stroke="#10B981"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <circle cx="44" cy="52" r="22" fill="#0D1324" stroke="#22D3EE" strokeWidth="2" />
            <circle cx="138" cy="52" r="24" fill="#0D1324" stroke="#6366F1" strokeWidth="2" />
            <circle cx="242" cy="52" r="24" fill="#0D1324" stroke="#10B981" strokeWidth="2" />
            <circle cx="336" cy="52" r="22" fill="#0D1324" stroke="#F59E0B" strokeWidth="2" />
            <text x="44" y="56" textAnchor="middle" fill="#22D3EE" fontSize="12" fontFamily="monospace">
              IN
            </text>
            <text x="138" y="56" textAnchor="middle" fill="#A5B4FC" fontSize="12" fontFamily="monospace">
              CORE
            </text>
            <text x="242" y="56" textAnchor="middle" fill="#6EE7B7" fontSize="12" fontFamily="monospace">
              CHECK
            </text>
            <text x="336" y="56" textAnchor="middle" fill="#FCD34D" fontSize="12" fontFamily="monospace">
              OUT
            </text>
          </svg>
          <p className="mt-2 text-base leading-relaxed text-slate-200">{reasonDescription}</p>
        </div>

        {metrics.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {metrics.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-800 bg-[#0D1324]/85 px-3.5 py-2.5"
              >
                <p className="font-mono text-sm text-slate-300">{item.label}</p>
                <p className="mt-0.5 text-base font-semibold text-slate-100">{item.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {supportsWebGL && typeof onEnable3D === 'function' && (
        <div className="relative z-10 mt-5 flex justify-end">
          <button
            type="button"
            onClick={onEnable3D}
            className="cyber-focus-ring inline-flex items-center gap-2 rounded-lg border border-cyan-400/45 bg-cyan-400/12 px-4 py-2.5 font-mono text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
          >
            <Box className="h-4 w-4" aria-hidden="true" />
            Enable 3D View
          </button>
        </div>
      )}
    </div>
  );
}

export default WebGLFallbackCard;
