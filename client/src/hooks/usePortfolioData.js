import { useCallback, useEffect, useState } from 'react';
import { fallbackSnapshot } from '../data/fallbackSnapshot';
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

export function usePortfolioData({ initialCategory = 'all', autoLoad = true } = {}) {
  const [bundle, setBundle] = useState(() => ({
    profile: fallbackSnapshot.profile,
    education: fallbackSnapshot.education,
    skills: fallbackSnapshot.skills,
    experiences: fallbackSnapshot.experiences,
    organizations: fallbackSnapshot.organizations,
    projects: fallbackSnapshot.projects,
  }));
  const [projects, setProjects] = useState(fallbackSnapshot.projects);
  const [skillsMatrix, setSkillsMatrix] = useState(fallbackSnapshot.skillsMatrix);
  const [aiPipeline, setAiPipeline] = useState(fallbackSnapshot.aiShowcasePipeline);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(autoLoad);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(
    async (categoryToLoad = selectedCategory) => {
      setLoading(true);
      setError(null);

      const [bundleRes, projectsRes, skillsRes, aiRes] = await Promise.allSettled([
        fetchPortfolioBundle(),
        fetchProjects(categoryToLoad),
        fetchSkillsMatrix(),
        fetchAiShowcasePipeline(),
      ]);

      const resolvedBundle = unwrapSettled(bundleRes, {
        profile: fallbackSnapshot.profile,
        education: fallbackSnapshot.education,
        skills: fallbackSnapshot.skills,
        experiences: fallbackSnapshot.experiences,
        organizations: fallbackSnapshot.organizations,
        projects: fallbackSnapshot.projects,
      });
      const resolvedProjects = unwrapSettled(projectsRes, fallbackSnapshot.projects);
      const resolvedSkills = unwrapSettled(skillsRes, fallbackSnapshot.skillsMatrix);
      const resolvedAi = unwrapSettled(aiRes, fallbackSnapshot.aiShowcasePipeline);

      setBundle(resolvedBundle.data);
      setProjects(
        Array.isArray(resolvedProjects.data)
          ? resolvedProjects.data
          : fallbackSnapshot.projects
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
    [selectedCategory]
  );

  useEffect(() => {
    if (!autoLoad) {
      return undefined;
    }
    let active = true;
    (async () => {
      const [bundleRes, projectsRes, skillsRes, aiRes] = await Promise.allSettled([
        fetchPortfolioBundle(),
        fetchProjects(initialCategory),
        fetchSkillsMatrix(),
        fetchAiShowcasePipeline(),
      ]);

      if (!active) return;

      const resolvedBundle = unwrapSettled(bundleRes, {
        profile: fallbackSnapshot.profile,
        education: fallbackSnapshot.education,
        skills: fallbackSnapshot.skills,
        experiences: fallbackSnapshot.experiences,
        organizations: fallbackSnapshot.organizations,
        projects: fallbackSnapshot.projects,
      });
      const resolvedProjects = unwrapSettled(projectsRes, fallbackSnapshot.projects);
      const resolvedSkills = unwrapSettled(skillsRes, fallbackSnapshot.skillsMatrix);
      const resolvedAi = unwrapSettled(aiRes, fallbackSnapshot.aiShowcasePipeline);

      setBundle(resolvedBundle.data);
      setProjects(
        Array.isArray(resolvedProjects.data)
          ? resolvedProjects.data
          : fallbackSnapshot.projects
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
  }, [autoLoad, initialCategory]);

  const filterProjectsByCategory = useCallback(async (category) => {
    const nextCategory = category || 'all';
    setSelectedCategory(nextCategory);
    try {
      const res = await fetchProjects(nextCategory);
      setProjects(Array.isArray(res.data) ? res.data : []);
      if (res.isFallback) {
        setIsFallback(true);
      }
      return res;
    } catch (err) {
      setError(err?.message || 'Failed to filter projects');
      return null;
    }
  }, []);

  return {
    bundle,
    profile: bundle.profile || fallbackSnapshot.profile,
    education: bundle.education || fallbackSnapshot.education,
    skills: bundle.skills || fallbackSnapshot.skills,
    experiences: bundle.experiences || fallbackSnapshot.experiences,
    organizations: bundle.organizations || fallbackSnapshot.organizations,
    projects,
    skillsMatrix,
    aiPipeline,
    selectedCategory,
    loading,
    isFallback,
    error,
    filterProjectsByCategory,
    refresh: () => loadAll(selectedCategory),
  };
}

export default usePortfolioData;
