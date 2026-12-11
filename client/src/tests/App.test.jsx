import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getLocalizedFallbackSnapshot,
  fallbackAnalyticsSummary,
  fallbackSkillsMatrix,
} from '../data/fallbackSnapshot';

vi.mock('../three/PortfolioCanvas', () => ({
  PortfolioCanvas: ({ children, fallback }) => (
    <div data-testid="mock-portfolio-canvas">
      {children}
      {fallback ? <span data-testid="canvas-fallback-ready" /> : null}
    </div>
  ),
  default: ({ children, fallback }) => (
    <div data-testid="mock-portfolio-canvas">
      {children}
      {fallback ? <span data-testid="canvas-fallback-ready" /> : null}
    </div>
  ),
}));

vi.mock('../three/HeroNeuralCore', () => ({
  HeroNeuralCore: ({ activeDomain }) => (
    <div data-testid="mock-hero-neural-core" data-domain={activeDomain} />
  ),
  default: ({ activeDomain }) => (
    <div data-testid="mock-hero-neural-core" data-domain={activeDomain} />
  ),
}));

vi.mock('../three/DomainShowcase3D', () => ({
  DomainShowcase3D: ({ preset }) => (
    <div data-testid="mock-domain-showcase" data-preset={preset} />
  ),
  default: ({ preset }) => (
    <div data-testid="mock-domain-showcase" data-preset={preset} />
  ),
}));

import App from '../App';

function jsonEnvelope(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: vi.fn().mockResolvedValue({ success: true, data, error: null }),
  };
}

describe('App full integration (Wave S2 — 5 Clean Sections + Pop-ups)', () => {
  const originalFetch = globalThis.fetch;
  const originalMatchMedia = window.matchMedia;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  let recordedAnalytics;

  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    recordedAnalytics = [];

    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    HTMLCanvasElement.prototype.getContext = vi.fn((ctx) =>
      ctx === 'webgl2' ? { mockWebGL: true } : null
    );

    globalThis.fetch = vi.fn((url, init) => {
      const parsed = new URL(url, 'http://localhost');
      const lang = parsed.searchParams.get('lang') === 'id' ? 'id' : 'en';
      const snap = getLocalizedFallbackSnapshot(lang);

      if (parsed.pathname === '/api/portfolio') {
        return Promise.resolve(
          jsonEnvelope({
            profile: snap.profile,
            education: snap.education,
            skills: snap.skills,
            experiences: snap.experiences,
            organizations: snap.organizations,
          })
        );
      }
      if (parsed.pathname === '/api/projects') {
        const cat = parsed.searchParams.get('category');
        const filtered =
          !cat || cat === 'all'
            ? snap.projects
            : snap.projects.filter((p) => p.category === cat);
        return Promise.resolve(jsonEnvelope(filtered));
      }
      if (parsed.pathname === '/api/skills/matrix') {
        return Promise.resolve(jsonEnvelope(fallbackSkillsMatrix));
      }
      if (parsed.pathname === '/api/ai-showcase/pipeline') {
        return Promise.resolve(jsonEnvelope(snap.aiPipeline));
      }
      if (parsed.pathname === '/api/analytics/summary') {
        return Promise.resolve(jsonEnvelope(fallbackAnalyticsSummary));
      }
      if (parsed.pathname === '/api/analytics/events') {
        recordedAnalytics.push(JSON.parse(init.body));
        return Promise.resolve(jsonEnvelope({ recorded: true }, 201));
      }
      if (parsed.pathname === '/api/contact') {
        return Promise.resolve(jsonEnvelope({ id: 'msg-500', status: 'received' }, 201));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${url}`));
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.matchMedia = originalMatchMedia;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it('renders 5 clean sections without clutter, KPPS/KPU, or internal jargon, and toggles 3D View / 2D View', async () => {
    const { container } = render(<App />);

    await waitFor(() =>
      expect(screen.getByTestId('mock-hero-neural-core')).toHaveAttribute(
        'data-domain',
        'ai-ml'
      )
    );

    // Exactly 5 main sections
    expect(document.querySelectorAll('main > section')).toHaveLength(5);
    expect(document.getElementById('hero')).toBeInTheDocument();
    expect(document.getElementById('skills')).toBeInTheDocument();
    expect(document.getElementById('projects')).toBeInTheDocument();
    expect(document.getElementById('experience')).toBeInTheDocument();
    expect(document.getElementById('contact')).toBeInTheDocument();

    // Removed heavy widgets must not render on main page
    expect(screen.queryByLabelText(/live telemetry summary/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/ai & cloud-ml architecture lab/i)).not.toBeInTheDocument();

    // Clean UI without KPPS/KPU, Download CV, raw thesis scores, 3D/2D labels, or internal dev jargon
    expect(container.textContent).not.toMatch(/\b(?:kpps|kpu)\b/i);
    expect(container.textContent).not.toMatch(/download cv|print ats/i);
    expect(container.textContent).not.toMatch(/0\.781|0\.613/);
    expect(container.textContent).not.toMatch(/live api|snapshot mode|endpoint: post/i);
    expect(container.textContent).not.toMatch(/\b(3D|2D)\b/);

    await waitFor(() =>
      expect(recordedAnalytics.some((e) => e.eventType === 'page_view')).toBe(true)
    );

    // Toggle Interactive -> Standard
    fireEvent.click(screen.getByRole('button', { name: /^interactive$/i }));

    await waitFor(() =>
      expect(screen.queryByTestId('mock-hero-neural-core')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: /^standard$/i })).toBeInTheDocument();

    expect(
      recordedAnalytics.some(
        (e) =>
          e.eventType === '3d_toggle' &&
          e.target === '2d' &&
          e.metadata?.mode === '2d'
      )
    ).toBe(true);
  });

  it('shows 4 featured projects, toggles to 8, opens ProjectDetailModal with 3D showcase, and opens AI Architecture pop-up', async () => {
    render(<App />);

    await waitFor(() =>
      expect(screen.getByTestId('mock-hero-neural-core')).toBeInTheDocument()
    );

    // AI Architecture Pop-up from SkillsSection
    const skillsSection = document.getElementById('skills');
    fireEvent.click(within(skillsSection).getByRole('button', { name: /view ai architecture/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    // ProjectsSection: 4 featured by default, expand to 8, open YIA Care pop-up
    const projectsSection = document.getElementById('projects');
    expect(
      within(projectsSection).getAllByRole('button', { name: /^view details$/i })
    ).toHaveLength(4);

    fireEvent.click(
      within(projectsSection).getByRole('button', { name: /show earlier projects \(4\)/i })
    );
    expect(
      within(projectsSection).getAllByRole('button', { name: /^view details$/i })
    ).toHaveLength(8);

    const detailButtons = within(projectsSection).getAllByRole('button', {
      name: /^view details$/i,
    });
    // Second flagship card is YIA Care
    fireEvent.click(detailButtons[1]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Operational & Financial Cost Impact')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /open live app/i })).toHaveAttribute(
      'href',
      'https://care.yia.co.id'
    );
    expect(await screen.findByTestId('mock-domain-showcase')).toHaveAttribute(
      'data-preset',
      'service-ticket'
    );

    expect(
      recordedAnalytics.some(
        (e) => e.eventType === 'project_select' && e.target === 'yia-care-complaints'
      )
    ).toBe(true);

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('submits contact form cleanly', async () => {
    render(<App />);

    await waitFor(() =>
      expect(screen.getByTestId('mock-hero-neural-core')).toBeInTheDocument()
    );

    const contactSection = document.getElementById('contact');
    fireEvent.change(within(contactSection).getByLabelText(/full name/i), {
      target: { value: 'Dina Putri' },
    });
    fireEvent.change(within(contactSection).getByLabelText(/email address/i), {
      target: { value: 'dina@example.com' },
    });
    fireEvent.change(within(contactSection).getByLabelText(/subject/i), {
      target: { value: 'AI / ML & Full-Stack Opportunity' },
    });
    fireEvent.change(within(contactSection).getByLabelText(/message/i), {
      target: { value: 'Let us discuss an engineering position at our team.' },
    });

    fireEvent.click(within(contactSection).getByRole('button', { name: /send message/i }));

    expect(
      await within(contactSection).findByText(/message transmitted successfully/i)
    ).toBeInTheDocument();
  });

  it('switches language EN | ID cleanly and persists portfolio_lang', async () => {
    render(<App />);

    await waitFor(() =>
      expect(screen.getByTestId('mock-hero-neural-core')).toBeInTheDocument()
    );
    expect(document.documentElement.lang).toBe('en');

    const idButtons = screen.getAllByRole('button', { name: 'ID' });
    fireEvent.click(idButtons[0]);

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('id');
      expect(localStorage.getItem('portfolio_lang')).toBe('id');
      expect(screen.getByRole('link', { name: /lihat proyek/i })).toBeInTheDocument();
    });
  });
});
