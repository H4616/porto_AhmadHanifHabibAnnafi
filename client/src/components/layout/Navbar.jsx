import { useState } from 'react';
import { Box, Cpu, Menu, X } from 'lucide-react';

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
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
          {NAV_LINKS.map((item) => {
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

        {/* Right 3D View / 2D View Toggle + Mobile Menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleModeToggle}
            aria-pressed={Boolean(is3DEnabled)}
            title={
              !supportsWebGL
                ? 'WebGL is unavailable on this browser; 2D View is active'
                : is3DEnabled
                  ? 'Switch to 2D View'
                  : 'Switch to 3D View'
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
                <span>3D View</span>
              </>
            ) : (
              <>
                <Cpu className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                <span>2D View</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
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
        <div className="border-t border-slate-800/80 bg-[#060913]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {NAV_LINKS.map((item) => {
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
