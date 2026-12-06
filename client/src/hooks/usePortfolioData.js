import { useCallback, useEffect, useState } from 'react';
import { getLocalizedFallbackSnapshot } from '../data/fallbackSnapshot';
import {
  fetchAiShowcasePipeline,
  fetchPortfolioBundle,
  fetchProjects,
  fetchSkillsMatrix,
} from '../services/apiClient';

function unwrapSettled(settledResult, fallbackValue) {
  if (settledResult.status === 'fulfilled' && settledResult.value?.data !== undefined) {
    return {
      data: settledResult.value.data,
      isFallback: Boolean(settledResult.value.isFallback),
      error: null,
    };
  }
  return {
    data: fallbackValue,
    isFallback: true,
    error:
      settledResult.status === 'rejected'
        ? settledResult.reason?.message || 'Failed to load data'
        : null,
  };
}

export function usePortfolioData({
  initialCategory = 'all',
  lang = 'en',
  autoLoad = true,
} = {}) {
  const initialSnap = getLocalizedFallbackSnapshot(lang);

  const [bundle, setBundle] = useState(() => ({
    profile: initialSnap.profile,
    education: initialSnap.education,
    skills: initialSnap.skills,
    experiences: initialSnap.experiences,
    organizations: initialSnap.organizations,
    projects: initialSnap.projects,
  }));
  const [projects, setProjects] = useState(initialSnap.projects);
  const [skillsMatrix, setSkillsMatrix] = useState(initialSnap.skillsMatrix);
  const [aiPipeline, setAiPipeline] = useState(initialSnap.aiShowcasePipeline);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(autoLoad);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(
    async (categoryToLoad = selectedCategory, langToLoad = lang) => {
      setLoading(true);
      setError(null);
      const snap = getLocalizedFallbackSnapshot(langToLoad);

      const [bundleRes, projectsRes, skillsRes, aiRes] = await Promise.allSettled([
        fetchPortfolioBundle({ lang: langToLoad }),
        fetchProjects(categoryToLoad, { lang: langToLoad }),
        fetchSkillsMatrix({ lang: langToLoad }),
        fetchAiShowcasePipeline({ lang: langToLoad }),
      ]);

      const resolvedBundle = unwrapSettled(bundleRes, {
        profile: snap.profile,
        education: snap.education,
        skills: snap.skills,
        experiences: snap.experiences,
        organizations: snap.organizations,
        projects: snap.projects,
      });
      const resolvedProjects = unwrapSettled(projectsRes, snap.projects);
      const resolvedSkills = unwrapSettled(skillsRes, snap.skillsMatrix);
      const resolvedAi = unwrapSettled(aiRes, snap.aiShowcasePipeline);

      setBundle(resolvedBundle.data);
      setProjects(
        Array.isArray(resolvedProjects.data) ? resolvedProjects.data : snap.projects
      );
      setSkillsMatrix(resolvedSkills.data);
      setAiPipeline(resolvedAi.data);

      setIsFallback(
        resolvedBundle.isFallback ||
          resolvedProjects.isFallback ||
          resolvedSkills.isFallback ||
          resolvedAi.isFallback
      );
      setError(
        resolvedBundle.error ||
          resolvedProjects.error ||
          resolvedSkills.error ||
          resolvedAi.error
      );
      setLoading(false);
    },
    [selectedCategory, lang]
  );

  useEffect(() => {
    if (!autoLoad) {
      return undefined;
    }
    let active = true;
    const snap = getLocalizedFallbackSnapshot(lang);

    (async () => {
      const [bundleRes, projectsRes, skillsRes, aiRes] = await Promise.allSettled([
        fetchPortfolioBundle({ lang }),
        fetchProjects(selectedCategory, { lang }),
        fetchSkillsMatrix({ lang }),
        fetchAiShowcasePipeline({ lang }),
      ]);

      if (!active) return;

      const resolvedBundle = unwrapSettled(bundleRes, {
        profile: snap.profile,
        education: snap.education,
        skills: snap.skills,
        experiences: snap.experiences,
        organizations: snap.organizations,
        projects: snap.projects,
      });
      const resolvedProjects = unwrapSettled(projectsRes, snap.projects);
      const resolvedSkills = unwrapSettled(skillsRes, snap.skillsMatrix);
      const resolvedAi = unwrapSettled(aiRes, snap.aiShowcasePipeline);

      setBundle(resolvedBundle.data);
      setProjects(
        Array.isArray(resolvedProjects.data) ? resolvedProjects.data : snap.projects
      );
      setSkillsMatrix(resolvedSkills.data);
      setAiPipeline(resolvedAi.data);
      setIsFallback(
        resolvedBundle.isFallback ||
          resolvedProjects.isFallback ||
          resolvedSkills.isFallback ||
          resolvedAi.isFallback
      );
      setError(
        resolvedBundle.error ||
          resolvedProjects.error ||
          resolvedSkills.error ||
          resolvedAi.error
      );
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [autoLoad, lang, selectedCategory]);

  const filterProjectsByCategory = useCallback(
    async (category) => {
      const nextCategory = category || 'all';
      setSelectedCategory(nextCategory);
      try {
        const res = await fetchProjects(nextCategory, { lang });
        setProjects(Array.isArray(res.data) ? res.data : []);
        if (res.isFallback) {
          setIsFallback(true);
        }
        return res;
      } catch (err) {
        setError(err?.message || 'Failed to filter projects');
        return null;
      }
    },
    [lang]
  );

  const fallbackCurrent = getLocalizedFallbackSnapshot(lang);

  return {
    bundle,
    profile: bundle.profile || fallbackCurrent.profile,
    education: bundle.education || fallbackCurrent.education,
    skills: bundle.skills || fallbackCurrent.skills,
    experiences: bundle.experiences || fallbackCurrent.experiences,
    organizations: bundle.organizations || fallbackCurrent.organizations,
    projects,
    skillsMatrix,
    aiPipeline,
    selectedCategory,
    loading,
    isFallback,
    error,
    filterProjectsByCategory,
    refresh: () => loadAll(selectedCategory, lang),
  };
}

export default usePortfolioData;
