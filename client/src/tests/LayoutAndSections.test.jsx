import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { WebGLFallbackCard } from '../components/common/WebGLFallbackCard';
import { ExperienceTimeline } from '../components/sections/ExperienceTimeline';
import {
  fallbackEducation,
  fallbackExperiences,
  fallbackOrganizations,
} from '../data/fallbackSnapshot';

describe('Layout and Independent Sections (Wave S2)', () => {
  describe('Navbar', () => {
    it('renders Ahmad Hanif brand, 5 section links without Live API badge, and triggers 3D View / 2D View toggle', () => {
      const onToggle3D = vi.fn();
      const { container } = render(
        <Navbar
          is3DEnabled={true}
          supportsWebGL={true}
          onToggle3D={onToggle3D}
        />
      );

      expect(screen.getByText('Ahmad Hanif')).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/live api|snapshot mode/i);

      const expectedHrefs = ['#hero', '#skills', '#projects', '#experience', '#contact'];
      const links = screen.getAllByRole('link');
      for (const href of expectedHrefs) {
        expect(links.some((link) => link.getAttribute('href') === href)).toBe(true);
      }
      expect(links.some((link) => link.getAttribute('href') === '#about')).toBe(false);
      expect(links.some((link) => link.getAttribute('href') === '#ai-lab')).toBe(false);

      const toggleBtn = screen.getByRole('button', { name: /^interactive$/i });
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
      expect(container.textContent).not.toMatch(/\b(3D|2D)\b/);

      fireEvent.click(toggleBtn);
      expect(onToggle3D).toHaveBeenCalledTimes(1);
    });

    it('renders EN | ID language switcher and triggers onChangeLang', () => {
      const onChangeLang = vi.fn();
      render(
        <Navbar
          is3DEnabled={true}
          supportsWebGL={true}
          onToggle3D={vi.fn()}
          lang="en"
          onChangeLang={onChangeLang}
        />
      );

      const enBtn = screen.getByRole('button', { name: 'EN' });
      const idBtn = screen.getByRole('button', { name: 'ID' });
      expect(enBtn).toHaveAttribute('aria-pressed', 'true');
      expect(idBtn).toHaveAttribute('aria-pressed', 'false');

      fireEvent.click(idBtn);
      expect(onChangeLang).toHaveBeenCalledWith('id');
    });

    it('displays Standard label when interactive mode is disabled', () => {
      render(<Navbar is3DEnabled={false} supportsWebGL={false} onToggle3D={vi.fn()} />);

      const toggleBtn = screen.getByRole('button', { name: /^standard$/i });
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('ExperienceTimeline (Education + Experience + Organizations)', () => {
    it('displays Education, 5 merged Work & Programs items with 3 YIA highlights & 3 inspect buttons, zero KPPS/KPU, and switches to Organizations tab', () => {
      const onSelectProject = vi.fn();
      const { container } = render(
        <ExperienceTimeline
          education={fallbackEducation}
          experiences={fallbackExperiences}
          organizations={fallbackOrganizations}
          onSelectProject={onSelectProject}
        />
      );

      // Education records
      expect(
        screen.getByRole('heading', { name: /universitas pembangunan nasional/i })
      ).toBeInTheDocument();
      expect(screen.getByText('GPA 3.6')).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: /sma negeri 1 pengasih/i })
      ).toBeInTheDocument();
      expect(screen.getByText('Average Score 80.33')).toBeInTheDocument();

      const workTab = screen.getByRole('tab', { name: /work & programs/i });
      const orgTab = screen.getByRole('tab', { name: /organizations/i });
      expect(workTab).toHaveAttribute('aria-selected', 'true');
      expect(orgTab).toHaveAttribute('aria-selected', 'false');
      expect(within(workTab).getByText('5')).toBeInTheDocument();

      expect(
        screen.getByText('InJourney Airports – Yogyakarta International Airport (YIA)')
      ).toBeInTheDocument();
      expect(screen.getByText(/national gateball championship/i)).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/\b(?:kpps|kpu)\b/i);

      // InJourney Airports – Kacab YIA shows all 3 highlights (Nawasena, SAFIRE, YIA Care) directly without clicking Details
      expect(screen.getByText(/nawasena \(avsec ecosystem/i)).toBeInTheDocument();
      expect(screen.getByText(/safire \(arff yia/i)).toBeInTheDocument();
      expect(screen.getByText(/yia care \(customer complaint portal/i)).toBeInTheDocument();

      // Expand Details on first experience entry
      const detailButtons = screen.getAllByRole('button', { name: /^details$/i });
      expect(detailButtons[0]).toHaveAttribute('aria-expanded', 'false');
      fireEvent.click(detailButtons[0]);
      expect(screen.getByRole('button', { name: /hide details/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      );

      fireEvent.click(screen.getByRole('button', { name: /inspect nawasena/i }));
      expect(onSelectProject).toHaveBeenCalledWith('nawasena-avsec-ecosystem');
      fireEvent.click(screen.getByRole('button', { name: /inspect safire/i }));
      expect(onSelectProject).toHaveBeenCalledWith('safire-arff-yia');
      fireEvent.click(screen.getByRole('button', { name: /inspect yia care/i }));
      expect(onSelectProject).toHaveBeenCalledWith('yia-care-complaints');

      fireEvent.click(orgTab);
      expect(workTab).toHaveAttribute('aria-selected', 'false');
      expect(orgTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText(/linux study group \(ksl\)/i)).toBeInTheDocument();
      expect(screen.getByText(/robotics study group \(ruvy\)/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /inspect project/i }));
      expect(onSelectProject).toHaveBeenCalledWith('ruvy-wheel-robot');
    });
  });

  describe('WebGLFallbackCard', () => {
    it('shows WebGL unavailable reason and renders preset labels like service-ticket and perimeter-security', () => {
      const { rerender } = render(
        <WebGLFallbackCard
          title="YIA Care Telemetry"
          preset="service-ticket"
          supportsWebGL={false}
          reason="webgl-unavailable"
          onEnable3D={vi.fn()}
        />
      );

      expect(screen.getByText(/yia care complaint flow/i)).toBeInTheDocument();
      expect(screen.getByText(/webgl.*unavailable/i)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /enable interactive view/i })).not.toBeInTheDocument();

      rerender(
        <WebGLFallbackCard
          title="Nawasena Security Perimeter"
          preset="perimeter-security"
          supportsWebGL={true}
          reason="user-eco-mode"
          onEnable3D={vi.fn()}
        />
      );
      expect(screen.getByText(/nawasena avsec perimeter/i)).toBeInTheDocument();
    });

    it('offers Enable Interactive View button when supportsWebGL is true in Standard mode', () => {
      const onEnable3D = vi.fn();
      const { container } = render(
        <WebGLFallbackCard
          title="Interactive Core"
          preset="ai-ml"
          supportsWebGL={true}
          reason="user-eco-mode"
          onEnable3D={onEnable3D}
        />
      );

      expect(container.textContent).not.toMatch(/\b(3D|2D)\b/);
      const btn = screen.getByRole('button', { name: /enable interactive view/i });
      fireEvent.click(btn);
      expect(onEnable3D).toHaveBeenCalledTimes(1);
    });
  });

  describe('Footer', () => {
    it('renders Ahmad Hanif Habib Annafi branding and verified social links without internal render jargon', () => {
      const { container } = render(<Footer />);

      expect(screen.getByText('Ahmad Hanif Habib Annafi')).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/render:|live api|snapshot/i);
      expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
        'href',
        'https://github.com/H4616'
      );
      expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/habib-annafi'
      );
      expect(screen.getByRole('link', { name: /email/i })).toHaveAttribute(
        'href',
        'mailto:habibannafi40@gmail.com'
      );
    });
  });
});
