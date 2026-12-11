import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneErrorBoundary } from './SceneErrorBoundary.jsx';

const DEFAULT_GL_CONFIG = Object.freeze({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: true,
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.08,
});

const DEFAULT_DPR = [1, 1.75];

/**
 * Viewport-aware, WebGL-resilient R3F Canvas wrapper.
 * Pauses rendering when scrolled out of view and switches to `fallback`
 * on WebGL errors or `webglcontextlost` events.
 */
export function PortfolioCanvas({
  children,
  className = '',
  frameloop = 'always',
  cameraPosition = [0, 0, 6],
  fallback = null,
  dpr = DEFAULT_DPR,
  cameraFov = 45,
  onCreated,
  style,
}) {
  const containerRef = useRef(null);
  const boundCanvasRef = useRef(null);
  const [isInViewport, setIsInViewport] = useState(true);
  const [isContextLost, setIsContextLost] = useState(false);

  const handleContextLost = useCallback((event) => {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    setIsContextLost(true);
  }, []);

  const attachCanvasContextListener = useCallback(
    (canvasElement) => {
      if (!canvasElement || boundCanvasRef.current === canvasElement) {
        return;
      }

      if (boundCanvasRef.current) {
        boundCanvasRef.current.removeEventListener('webglcontextlost', handleContextLost);
      }

      canvasElement.addEventListener('webglcontextlost', handleContextLost, false);
      boundCanvasRef.current = canvasElement;
    },
    [handleContextLost]
  );

  // Observe container visibility so offscreen 3D scenes do not waste GPU frames.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Ensure a webglcontextlost listener is attached even before or without R3F onCreated.
  useEffect(() => {
    if (isContextLost) return undefined;

    const container = containerRef.current;
    const canvasElement = container?.querySelector('canvas');
    if (canvasElement) {
      attachCanvasContextListener(canvasElement);
    }

    return () => {
      if (boundCanvasRef.current) {
        boundCanvasRef.current.removeEventListener('webglcontextlost', handleContextLost);
        boundCanvasRef.current = null;
      }
    };
  }, [attachCanvasContextListener, handleContextLost, isContextLost]);

  const handleCanvasCreated = useCallback(
    (state) => {
      const domElement = state?.gl?.domElement;
      if (domElement) {
        attachCanvasContextListener(domElement);
      }
      if (typeof onCreated === 'function') {
        onCreated(state);
      }
    },
    [attachCanvasContextListener, onCreated]
  );

  const cameraConfig = useMemo(
    () => ({
      position: cameraPosition,
      fov: cameraFov,
      near: 0.1,
      far: 100,
    }),
    [cameraPosition, cameraFov]
  );

  const effectiveFrameloop = isInViewport ? frameloop : 'never';

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`.trim()}
      style={style}
    >
      {isContextLost ? (
        fallback
      ) : (
        <SceneErrorBoundary fallback={fallback}>
          <Canvas
            dpr={dpr}
            gl={DEFAULT_GL_CONFIG}
            frameloop={effectiveFrameloop}
            camera={cameraConfig}
            onCreated={handleCanvasCreated}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <fog attach="fog" args={['#060913', 9, 24]} />
            {children}
          </Canvas>
        </SceneErrorBoundary>
      )}
    </div>
  );
}

export default PortfolioCanvas;
