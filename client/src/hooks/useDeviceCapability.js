import { useCallback, useEffect, useState } from 'react';

const MODE_STORAGE_KEY = 'portfolio_render_mode';

function detectWebGLSupport() {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') {
      return false;
    }
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function readStoredMode(storageKey) {
  try {
    const value = window.localStorage.getItem(storageKey);
    if (value === '3d') return true;
    if (value === 'eco2d') return false;
    return null;
  } catch {
    return null;
  }
}

export function useDeviceCapability({ storageKey = MODE_STORAGE_KEY } = {}) {
  const [supportsWebGL] = useState(() => detectWebGLSupport());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => detectReducedMotion());
  const [desired3D, setDesired3D] = useState(() => {
    const stored = readStoredMode(storageKey);
    if (stored !== null) {
      return stored;
    }
    return supportsWebGL && !detectReducedMotion();
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      setPrefersReducedMotion(Boolean(event.matches));
      if (event.matches) {
        setDesired3D(false);
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
    return undefined;
  }, []);

  const is3DEnabled = Boolean(supportsWebGL && desired3D);
  const mode = is3DEnabled ? '3d' : 'eco2d';

  let fallbackReason = null;
  if (!supportsWebGL) {
    fallbackReason = 'webgl-unavailable';
  } else if (!desired3D) {
    fallbackReason = prefersReducedMotion ? 'reduced-motion' : 'user-eco-mode';
  }

  const set3DEnabled = useCallback(
    (nextValue) => {
      const normalized = supportsWebGL ? Boolean(nextValue) : false;
      setDesired3D(normalized);
      try {
        window.localStorage.setItem(storageKey, normalized ? '3d' : 'eco2d');
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
      return normalized;
    },
    [storageKey, supportsWebGL]
  );

  const toggle3DMode = useCallback(() => {
    return set3DEnabled(!is3DEnabled);
  }, [is3DEnabled, set3DEnabled]);

  return {
    supportsWebGL,
    prefersReducedMotion,
    is3DEnabled,
    mode,
    fallbackReason,
    set3DEnabled,
    toggle3DMode,
  };
}

export default useDeviceCapability;
