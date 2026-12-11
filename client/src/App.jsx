import { useCallback, useEffect, useRef, useState } from 'react';
import { getLocalizedFallbackSnapshot } from './data/fallbackSnapshot';
import { useAnalytics } from './hooks/useAnalytics';
import { useDeviceCapability } from './hooks/useDeviceCapability';
import { usePortfolioData } from './hooks/usePortfolioData';
import { fetchProjectBySlug } from './services/apiClient';
import { ProjectDetailModal } from './components/common/ProjectDetailModal';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceTimeline } from './components/sections/ExperienceTimeline';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';

const HERO_DOMAIN_IDS = new Set(['ai-ml', 'software-dev', 'react', 'nodejs']);
const TRACKED_SECTION_IDS = ['hero', 'skills', 'projects', 'experience', 'contact'];
const LANG_STORAGE_KEY = 'portfolio_lang';

function getInitialLanguage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'id' || saved === 'en') {
      return saved;
    }
  }
  return 'en';
}

export function App() {
  const [lang, setLang] = useState(getInitialLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  }, [lang]);

  const {
    profile,
    education,
    skills,
    experiences,
    organizations,
    projects,
    aiPipeline,
    selectedCategory,
    loading: portfolioLoading,
    filterProjectsByCategory,
  } = usePortfolioData({ lang });

  const {
    trackSectionView,
    trackProjectSelect,
    trackDomainFocus,
    track3DToggle,
    trackAiStageSelect,
    refreshSummary,
  } = useAnalytics();

  const {
    supportsWebGL,
    prefersReducedMotion,
    is3DEnabled,
    fallbackReason,
    set3DEnabled,
    toggle3DMode,
  } = useDeviceCapability();

  const [activeDomain, setActiveDomain] = useState('ai-ml');
  const [activeSkillCategory, setActiveSkillCategory] = useState(null);
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProject, setSelectedProject] = useState(null);
  const seenSectionsRef = useRef(new Set(['hero']));

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target?.id) {
            const sectionId = entry.target.id;
            setActiveSection(sectionId);
            if (!seenSectionsRef.current.has(sectionId)) {
              seenSectionsRef.current.add(sectionId);
              trackSectionView(sectionId);
            }
          }
        }
      },
      { threshold: 0.25 }
    );

    for (const id of TRACKED_SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [trackSectionView]);

  const handleToggle3D = useCallback(async () => {
    const nextEnabled = toggle3DMode();
    await track3DToggle(nextEnabled);
    refreshSummary();
  }, [toggle3DMode, track3DToggle, refreshSummary]);

  const handleEnable3D = useCallback(async () => {
    const nextEnabled = set3DEnabled(true);
    await track3DToggle(nextEnabled);
    refreshSummary();
  }, [set3DEnabled, track3DToggle, refreshSummary]);

  const handleNavigateSection = useCallback(
    async (sectionId) => {
      setActiveSection(sectionId);
      seenSectionsRef.current.add(sectionId);
      await trackSectionView(sectionId);
    },
    [trackSectionView]
  );

  const handleDomainSelect = useCallback(
    async (domainId) => {
      if (HERO_DOMAIN_IDS.has(domainId)) {
        setActiveDomain(domainId);
      }
      await trackDomainFocus(domainId);
    },
    [trackDomainFocus]
  );

  const handleSkillCategorySelect = useCallback(
    async (categoryId) => {
      setActiveSkillCategory(categoryId);
      if (categoryId) {
        if (HERO_DOMAIN_IDS.has(categoryId)) {
          setActiveDomain(categoryId);
        }
        await trackDomainFocus(categoryId, { category: categoryId });
      }
    },
    [trackDomainFocus]
  );

  const handleProjectCategoryFilter = useCallback(
    async (category) => {
      await filterProjectsByCategory(category);
      await trackDomainFocus(category || 'all', { category: category || 'all' });
    },
    [filterProjectsByCategory, trackDomainFocus]
  );

  const handleOpenProject = useCallback(
    async (projectOrSlug) => {
      const localizedFallbackProjects = getLocalizedFallbackSnapshot(lang).projects;
      let projectObj =
        typeof projectOrSlug === 'string'
          ? projects.find((item) => item.slug === projectOrSlug) ||
            localizedFallbackProjects.find((item) => item.slug === projectOrSlug)
          : projectOrSlug;

      if (!projectObj && typeof projectOrSlug === 'string') {
        try {
          const res = await fetchProjectBySlug(projectOrSlug, { lang });
          projectObj = res.data;
        } catch {
          return;
        }
      }

      if (!projectObj) return;

      setSelectedProject(projectObj);
      await trackProjectSelect(projectObj.slug, { category: projectObj.category });
    },
    [projects, lang, trackProjectSelect]
  );

  const activeSelectedProject = selectedProject
    ? projects.find((item) => item.slug === selectedProject.slug) || selectedProject
    : null;

  const handleAiArchitectureOpen = useCallback(
    async (stageId) => {
      await trackAiStageSelect(stageId || 'stylegan3-ada', { category: 'research' });
    },
    [trackAiStageSelect]
  );

  const handleContactSuccess = useCallback(() => {
    refreshSummary();
  }, [refreshSummary]);

  return (
    <div className="min-h-screen bg-[#060913] text-[#F8FAFC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to content
      </a>

      <Navbar
        is3DEnabled={is3DEnabled}
        supportsWebGL={supportsWebGL}
        onToggle3D={handleToggle3D}
        activeSection={activeSection}
        onNavigate={handleNavigateSection}
        lang={lang}
        onChangeLang={setLang}
      />

      <main id="main-content">
        <HeroSection
          profile={profile}
          activeDomain={activeDomain}
          onSelectDomain={handleDomainSelect}
          is3DEnabled={is3DEnabled}
          supportsWebGL={supportsWebGL}
          prefersReducedMotion={prefersReducedMotion}
          fallbackReason={fallbackReason}
          onEnable3D={handleEnable3D}
          onExploreProjects={() => handleNavigateSection('projects')}
          onContactClick={() => handleNavigateSection('contact')}
          lang={lang}
        />

        <div aria-hidden="true" className="section-hairline" />

        <SkillsSection
          skills={skills}
          aiPipeline={aiPipeline}
          activeCategory={activeSkillCategory}
          onSelectCategory={handleSkillCategorySelect}
          onOpenAiArchitecture={handleAiArchitectureOpen}
          lang={lang}
        />

        <div aria-hidden="true" className="section-hairline" />

        <ProjectsSection
          projects={projects}
          selectedCategory={selectedCategory}
          onSelectCategory={handleProjectCategoryFilter}
          onSelectProject={handleOpenProject}
          loading={portfolioLoading && projects.length === 0}
          lang={lang}
        />

        <div aria-hidden="true" className="section-hairline" />

        <ExperienceTimeline
          education={education}
          experiences={experiences}
          organizations={organizations}
          onSelectProject={handleOpenProject}
          lang={lang}
        />

        <div aria-hidden="true" className="section-hairline" />

        <ContactSection profile={profile} onSuccess={handleContactSuccess} lang={lang} />
      </main>

      <Footer profile={profile} lang={lang} />

      <ProjectDetailModal
        project={activeSelectedProject}
        isOpen={Boolean(activeSelectedProject)}
        onClose={() => setSelectedProject(null)}
        is3DEnabled={is3DEnabled}
        supportsWebGL={supportsWebGL}
        prefersReducedMotion={prefersReducedMotion}
        fallbackReason={fallbackReason}
        onEnable3D={handleEnable3D}
        lang={lang}
      />
    </div>
  );
}

export default App;
