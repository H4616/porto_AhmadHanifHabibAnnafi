import { Mail, Phone } from 'lucide-react';
import { fallbackProfile } from '../../data/fallbackSnapshot';
import { getUiCopy } from '../../i18n/uiCopy';
import { NAV_LINKS } from './Navbar';

function LinkedInMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function GitHubMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export function Footer({ profile = fallbackProfile, lang = 'en' }) {
  const currentYear = new Date().getFullYear();
  const copy = getUiCopy(lang);
  const navLinks = NAV_LINKS.map((item) => ({
    ...item,
    label: copy.nav.links[item.id] || item.label,
  }));

  return (
    <footer className="border-t border-slate-800/80 bg-[#060913] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Branding Summary */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/40 bg-[#0D1324] font-mono text-sm font-bold text-cyan-300">
                AH
              </span>
              <span className="font-display text-lg font-semibold text-slate-50">
                {profile.name}
              </span>
            </div>
            <p className="text-base leading-relaxed text-slate-300">
              {profile.title}. {copy.footer.summarySuffix}
            </p>
          </div>

          {/* Navigation Sections */}
          <div>
            <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-cyan-300">
              {copy.footer.navigationTitle}
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="cyber-focus-ring rounded text-slate-300 transition hover:text-cyan-300"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct & Social Links */}
          <div>
            <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-cyan-300">
              {copy.footer.connectTitle}
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  className="cyber-focus-ring inline-flex items-center gap-2.5 rounded text-slate-200 transition hover:text-cyan-300"
                >
                  <Mail className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.whatsappUrl || `tel:${profile.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Phone and WhatsApp"
                  className="cyber-focus-ring inline-flex items-center gap-2.5 rounded text-slate-200 transition hover:text-emerald-300"
                >
                  <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>{profile.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="cyber-focus-ring inline-flex items-center gap-2.5 rounded text-slate-200 transition hover:text-indigo-300"
                >
                  <LinkedInMark className="h-4 w-4 text-indigo-400" />
                  <span>linkedin.com/in/habib-annafi</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="cyber-focus-ring inline-flex items-center gap-2.5 rounded text-slate-200 transition hover:text-cyan-300"
                >
                  <GitHubMark className="h-4 w-4 text-slate-100" />
                  <span>github.com/H4616</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800/80 pt-6 text-sm text-slate-300 sm:flex-row sm:items-center">
          <p>
            © {currentYear} {profile.name}. {copy.footer.rights}
          </p>
          <p className="font-mono text-slate-300">{copy.footer.location}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
