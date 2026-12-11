import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  fallbackAiShowcasePipeline,
  fallbackProfile,
  fallbackProjects,
  fallbackSkills,
} from '../data/fallbackSnapshot';

vi.mock('../three/PortfolioCanvas', () => ({
  PortfolioCanvas: ({ children, fallback }) => (
    <div data-testid="mock-portfolio-canvas">
      {children}
      <div data-testid="mock-canvas-fallback-slot">{fallback}</div>
    </div>
  ),
  default: ({ children, fallback }) => (
    <div data-testid="mock-portfolio-canvas">
      {children}
      <div data-testid="mock-canvas-fallback-slot">{fallback}</div>
    </div>
  ),
}));

vi.mock('../three/HeroNeuralCore', () => ({
  HeroNeuralCore: ({ activeDomain, onSelectDomain }) => (
    <div data-testid="mock-hero-neural-core" data-domain={activeDomain}>
      <button type="button" onClick={() => onSelectDomain?.('nodejs')}>
        3D Select Node.js
      </button>
    </div>
  ),
  default: ({ activeDomain, onSelectDomain }) => (
    <div data-testid="mock-hero-neural-core" data-domain={activeDomain}>
      <button type="button" onClick={() => onSelectDomain?.('nodejs')}>
        3D Select Node.js
      </button>
    </div>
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

import { HeroSection } from '../components/sections/HeroSection';
import { SkillsSection } from '../components/sections/SkillsSection';
import { ProjectsSection } from '../components/sections/ProjectsSection';
import { ProjectDetailModal } from '../components/common/ProjectDetailModal';

describe('Wave S2 Section Components', () => {
  describe('HeroSection', () => {
    it('renders simplified hero, 2 CTAs, 4 roomy domain pills, and syncs HeroNeuralCore', async () => {
      const onSelectDomain = vi.fn();
      const onExploreProjects = vi.fn();
      const onContactClick = vi.fn();

      render(
        <HeroSection
          profile={fallbackProfile}
          activeDomain="ai-ml"
          onSelectDomain={onSelectDomain}
          is3DEnabled={true}
          supportsWebGL={true}
          prefersReducedMotion={false}
          onExploreProjects={onExploreProjects}
          onContactClick={onContactClick}
        />
      );

      expect(
        screen.getByRole('heading', { name: /ahmad hanif habib annafi/i, level: 1 })
      ).toBeInTheDocument();
      expect(screen.getByText(fallbackProfile.availability)).toBeInTheDocument();
      expect(screen.getByText(/onsite · hybrid · remote/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('link', { name: /view projects/i }));
      expect(onExploreProjects).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('link', { name: /contact me/i }));
      expect(onContactClick).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /software dev/i }));
      expect(onSelectDomain).toHaveBeenCalledWith('software-dev');

      const core = await screen.findByTestId('mock-hero-neural-core');
      expect(core).toHaveAttribute('data-domain', 'ai-ml');

      fireEvent.click(screen.getByRole('button', { name: /3d select node\.js/i }));
      expect(onSelectDomain).toHaveBeenCalledWith('nodejs');
    });

    it('renders WebGLFallbackCard when Standard mode is active', () => {
      const { container } = render(
        <HeroSection
          profile={fallbackProfile}
          activeDomain="ai-ml"
          onSelectDomain={vi.fn()}
          is3DEnabled={false}
          supportsWebGL={true}
          fallbackReason="user-eco-mode"
          onEnable3D={vi.fn()}
        />
      );

      expect(screen.queryByTestId('mock-portfolio-canvas')).not.toBeInTheDocument();
      expect(container.textContent).not.toMatch(/\b(3D|2D)\b/);
      expect(screen.getByRole('button', { name: /enable interactive view/i })).toBeInTheDocument();
    });
  });

  describe('SkillsSection (2D + Compact AI Thesis Strip + Pop-up)', () => {
    it('renders 2 roles, Node.js & React frameworks, 3-step thesis strip, and opens AI Architecture pop-up', () => {
      const onOpenAiArchitecture = vi.fn();
      const { container } = render(
        <SkillsSection
          skills={fallbackSkills}
          aiPipeline={fallbackAiShowcasePipeline}
          onOpenAiArchitecture={onOpenAiArchitecture}
        />
      );

      expect(screen.getByRole('heading', { name: 'AI Engineer / ML Engineer' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Software Developer' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Node.js' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'React' })).toBeInTheDocument();

      // Excluded skills must not appear
      for (const excluded of ['PHP', 'Laravel', 'Flutter', 'Android Studio', 'Telegram', 'Figma']) {
        expect(container.textContent).not.toContain(excluded);
      }

      // Compact 3-step strip
      expect(screen.getByRole('heading', { name: 'StyleGAN3-ADA' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'YOLOv8m' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'ViT Fusion' })).toBeInTheDocument();

      // Open AI Architecture Pop-up
      fireEvent.click(screen.getByRole('button', { name: /view ai architecture/i }));
      expect(onOpenAiArchitecture).toHaveBeenCalledWith('research-pipeline-modal');

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByText('Interactive Architecture Simulation')).toBeInTheDocument();
      expect(within(dialog).getByText(/verified thesis performance gains/i)).toBeInTheDocument();
      for (const pct of ['+27.4%', '+55.0%', '+8.49%', '+8.19%', '+39.9%']) {
        expect(within(dialog).getByText(pct)).toBeInTheDocument();
      }
      expect(dialog.textContent).not.toMatch(/0\.781|0\.613/);
      expect(within(dialog).getByText(/engineering & financial efficiency impact/i)).toBeInTheDocument();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('ProjectsSection (4 Featured Default + Toggle to 8) and ProjectDetailModal', () => {
    it('displays 4 flagship projects by default and toggles to all 8 projects', () => {
      const onSelectProject = vi.fn();

      render(
        <ProjectsSection
          projects={fallbackProjects}
          selectedCategory="all"
          onSelectCategory={vi.fn()}
          onSelectProject={onSelectProject}
        />
      );

      // Default 4 featured flagship projects
      expect(screen.getAllByRole('article')).toHaveLength(4);
      expect(screen.getByText(/safire \(arff yia\)/i)).toBeInTheDocument();
      expect(screen.getByText(/yia care/i)).toBeInTheDocument();
      expect(screen.getByText(/nawasena/i)).toBeInTheDocument();
      expect(screen.getByText(/hybrid pothole detection/i)).toBeInTheDocument();
      expect(screen.queryByText(/telabatik/i)).not.toBeInTheDocument();
      expect(screen.getAllByText('Cost & Operational Impact')).toHaveLength(4);
      expect(screen.getAllByText('Private / Internal Enterprise')).toHaveLength(3);
      expect(screen.getByText('On Develop')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /github|view repository/i })).not.toBeInTheDocument();

      // Toggle Show Earlier Projects (4) -> 8 projects
      fireEvent.click(screen.getByRole('button', { name: /show earlier projects \(4\)/i }));
      expect(screen.getAllByRole('article')).toHaveLength(8);
      expect(screen.getByText(/telabatik/i)).toBeInTheDocument();

      // Toggle back to Show Featured Only (4)
      fireEvent.click(screen.getByRole('button', { name: /show featured only \(4\)/i }));
      expect(screen.getAllByRole('article')).toHaveLength(4);

      const liveLinks = screen.getAllByRole('link', { name: /open live app/i });
      expect(liveLinks).toHaveLength(3);
      expect(liveLinks[0]).toHaveAttribute('href', 'https://safire.yia.co.id');
      expect(liveLinks[1]).toHaveAttribute('href', 'https://care.yia.co.id');
      expect(liveLinks[2]).toHaveAttribute('href', 'https://nawasena.yia.co.id');

      const detailButtons = screen.getAllByRole('button', { name: /^view details$/i });
      fireEvent.click(detailButtons[0]);
      expect(onSelectProject).toHaveBeenCalledWith(fallbackProjects[0]);
    });

    it('renders ProjectDetailModal without internal Preset label, with Financial & Cost Impact and DomainShowcase3D', async () => {
      const onClose = vi.fn();
      const yiaCare = fallbackProjects.find((p) => p.slug === 'yia-care-complaints');
      const nawasena = fallbackProjects.find((p) => p.slug === 'nawasena-avsec-ecosystem');

      const { rerender } = render(
        <ProjectDetailModal
          project={yiaCare}
          isOpen={true}
          onClose={onClose}
          is3DEnabled={true}
          supportsWebGL={true}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog.textContent).not.toMatch(/\bpreset:/i);
      expect(within(dialog).getByText('Operational & Financial Cost Impact')).toBeInTheDocument();
      expect(within(dialog).getByText('Private / Internal Enterprise')).toBeInTheDocument();
      expect(within(dialog).getAllByText(/yia_complaints/i).length).toBeGreaterThan(0);
      expect(within(dialog).getByRole('link', { name: /open live app/i })).toHaveAttribute(
        'href',
        'https://care.yia.co.id'
      );
      expect(within(dialog).queryByRole('link', { name: /view repository/i })).not.toBeInTheDocument();
      expect(await screen.findByTestId('mock-domain-showcase')).toHaveAttribute(
        'data-preset',
        'service-ticket'
      );

      rerender(
        <ProjectDetailModal
          project={nawasena}
          isOpen={true}
          onClose={onClose}
          is3DEnabled={true}
          supportsWebGL={true}
        />
      );

      const nawasenaDialog = screen.getByRole('dialog');
      expect(within(nawasenaDialog).getByText('On Develop')).toBeInTheDocument();
      expect(
        within(nawasenaDialog).getByText('Private / Internal Enterprise')
      ).toBeInTheDocument();
      expect(
        within(nawasenaDialog).getByRole('link', { name: /open live app/i })
      ).toHaveAttribute('href', 'https://nawasena.yia.co.id');
      expect(await screen.findByTestId('mock-domain-showcase')).toHaveAttribute(
        'data-preset',
        'perimeter-security'
      );

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
