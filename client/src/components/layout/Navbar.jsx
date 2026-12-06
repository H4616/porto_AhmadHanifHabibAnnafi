import { useState } from 'react';
import { Box, Cpu, Menu, X } from 'lucide-react';
import { getUiCopy } from '../../i18n/uiCopy';

export const NAV_LINKS = [
  { id: 'hero', label: 'Overview', href: '#hero' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({
  is3DEnabled = true,
  supportsWebGL = true,
  onToggle3D,
  activeSection = 'hero',
  onNavigate,
  lang = 'en',
  onChangeLang,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = getUiCopy(lang).nav;
  const localizedLinks = NAV_LINKS.map((item) => ({
    ...item,
    label: copy.links[item.id] || item.label,
  }));

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    if (typeof onNavigate === 'function') {
      onNavigate(sectionId);
    }
  };

  const handleModeToggle = () => {
    if (typeof onToggle3D === 'function') {
      onToggle3D();
    }
  };

  const handleLangSelect = (nextLang) => {
    if (typeof onChangeLang === 'function') {
      onChangeLang(nextLang);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <a
          href="#hero"
          onClick={() => handleNavClick('hero')}
          className="group cyber-focus-ring flex items-center gap-3 rounded-lg px-1 py-0.5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/40 bg-[#0D1324] font-mono text-sm font-bold text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.18)] transition group-hover:border-cyan-300">
            AH
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-slate-50">
            Ahmad Hanif
          </span>
        </a>

        {/* Desktop Nav Links (5 Clean Sections) */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1.5 lg:flex">
          {localizedLinks.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                className={`cyber-focus-ring rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/35'
                    : 'text-slate-200 hover:bg-slate-800/70 hover:text-slate-50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Language Switcher + 3D/2D Toggle + Mobile Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label={copy.langSwitchLabel}
            className="hidden items-center rounded-lg border border-slate-700/80 bg-[#0D1324] p-0.5 sm:inline-flex"
          >
            {['en', 'id'].map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLangSelect(code)}
                  aria-pressed={active}
                  className={`cyber-focus-ring rounded-md px-2.5 py-1.5 font-mono text-sm font-semibold uppercase transition ${
                    active
                      ? 'bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'text-slate-300 hover:text-slate-50'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleModeToggle}
            aria-pressed={Boolean(is3DEnabled)}
            title={
              !supportsWebGL
                ? copy.webglUnavailableTitle
                : is3DEnabled
                  ? copy.view2DTitle
                  : copy.view3DTitle
            }
            className={`cyber-focus-ring inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-medium transition ${
              is3DEnabled
                ? 'border-cyan-400/45 bg-cyan-400/12 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.16)] hover:bg-cyan-400/20'
                : 'border-indigo-400/40 bg-[#0D1324] text-slate-100 hover:border-cyan-400/40 hover:text-cyan-200'
            }`}
          >
            {is3DEnabled ? (
              <>
                <Box className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>{copy.view3D}</span>
              </>
            ) : (
              <>
                <Cpu className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                <span>{copy.view2D}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={copy.menuLabel}
            className="cyber-focus-ring inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0D1324] text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="space-y-3 border-t border-slate-800/80 bg-[#060913]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between sm:hidden">
            <span className="font-mono text-sm text-slate-300">{copy.langSwitchLabel}</span>
            <div
              role="group"
              aria-label={copy.langSwitchLabel}
              className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#0D1324] p-0.5"
            >
              {['en', 'id'].map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLangSelect(code)}
                    aria-pressed={active}
                    className={`cyber-focus-ring rounded-md px-3 py-1.5 font-mono text-sm font-semibold uppercase transition ${
                      active
                        ? 'bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-300 hover:text-slate-50'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {localizedLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleNavClick(item.id)}
                  className={`cyber-focus-ring rounded-lg px-3.5 py-2.5 text-base font-medium transition ${
                    isActive
                      ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/35'
                      : 'text-slate-200 hover:bg-[#0D1324] hover:text-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
