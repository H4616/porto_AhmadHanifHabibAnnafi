import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import * as THREE from 'three';

const frameCallbacks = new Set();
const mockCanvasPropsHistory = [];
const originalConsoleError = console.error;

vi.mock('@react-three/fiber', async () => {
  const ReactMod = await import('react');
  return {
    Canvas: ({ children, dpr, gl, frameloop, camera, style }) => {
      mockCanvasPropsHistory.push({ dpr, gl, frameloop, camera });
      return (
        <div
          data-testid="r3f-canvas-mock"
          data-frameloop={frameloop}
          data-dpr={JSON.stringify(dpr)}
          data-gl={JSON.stringify(gl)}
          data-camera={JSON.stringify(camera)}
          style={style}
        >
          <canvas data-testid="webgl-dom-canvas" />
          {children}
        </div>
      );
    },
    useFrame: (cb) => {
      const cbRef = ReactMod.useRef(cb);
      cbRef.current = cb;
      ReactMod.useEffect(() => {
        const wrapper = (state, delta) => cbRef.current(state, delta);
        frameCallbacks.add(wrapper);
        return () => {
          frameCallbacks.delete(wrapper);
        };
      }, []);
    },
    useThree: () => ({
      clock: { elapsedTime: 1.0 },
      camera: new THREE.PerspectiveCamera(),
      gl: { domElement: document.createElement('canvas') },
    }),
  };
});

vi.mock('@react-three/drei', () => ({
  Html: ({ children }) => <div data-testid="drei-html">{children}</div>,
  Line: ({ color, points }) => (
    <div data-testid="drei-line" data-color={color} data-points={JSON.stringify(points)} />
  ),
  OrbitControls: ({ autoRotate }) => (
    <div data-testid="drei-orbit-controls" data-autorotate={String(autoRotate)} />
  ),
}));

import SceneErrorBoundaryDefault, { SceneErrorBoundary } from '../SceneErrorBoundary.jsx';
import PortfolioCanvasDefault, { PortfolioCanvas } from '../PortfolioCanvas.jsx';
import HeroNeuralCoreDefault, { HeroNeuralCore, HERO_DOMAINS } from '../HeroNeuralCore.jsx';
import DomainShowcase3DDefault, {
  DomainShowcase3D,
  SHOWCASE_PRESETS,
} from '../DomainShowcase3D.jsx';
import SkillConstellation3DDefault, {
  SkillConstellation3D,
  DEFAULT_SKILL_CLUSTERS,
  MAX_CONSTELLATION_INSTANCES,
} from '../SkillConstellation3D.jsx';
import holographicGridDefault, {
  TELEMETRY_PALETTE,
  createHolographicGridMaterial,
  createHolographicFresnelMaterial,
  disposeObject3DResources,
} from '../shaders/holographicGrid.js';

function isExpectedR3FDomWarning(args) {
  const text = args.map((arg) => String(arg)).join(' ');
  return (
    text.includes('is unrecognized in this browser') ||
    text.includes('is using incorrect casing') ||
    text.includes('React does not recognize the') ||
    text.includes('non-boolean attribute') ||
    text.includes('Received `true` for a non-boolean') ||
    text.includes('for the attribute `args`')
  );
}

describe('3D Web Portfolio Modules (client/src/three/*)', () => {
  beforeEach(() => {
    frameCallbacks.clear();
    mockCanvasPropsHistory.length = 0;
    document.body.style.cursor = 'auto';
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      if (!isExpectedR3FDomWarning(args)) {
        originalConsoleError(...args);
      }
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('exports both named and default symbols from every module', () => {
    expect(SceneErrorBoundary).toBe(SceneErrorBoundaryDefault);
    expect(PortfolioCanvas).toBe(PortfolioCanvasDefault);
    expect(HeroNeuralCore).toBe(HeroNeuralCoreDefault);
    expect(DomainShowcase3D).toBe(DomainShowcase3DDefault);
    expect(SkillConstellation3D).toBe(SkillConstellation3DDefault);
    expect(holographicGridDefault.createHolographicGridMaterial).toBe(
      createHolographicGridMaterial
    );
  });

  it('creates lightweight GLSL shader materials and disposes Object3D resources cleanly', () => {
    const gridMat = createHolographicGridMaterial({ color: TELEMETRY_PALETTE.aiCyan });
    const fresnelMat = createHolographicFresnelMaterial({
      color: TELEMETRY_PALETTE.cloudIndigo,
      reducedMotion: true,
    });

    expect(gridMat).toBeInstanceOf(THREE.ShaderMaterial);
    expect(fresnelMat).toBeInstanceOf(THREE.ShaderMaterial);
    expect(fresnelMat.uniforms.uReducedMotion.value).toBe(1.0);

    const group = new THREE.Group();
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const geoDisposeSpy = vi.spyOn(geo, 'dispose');
    const gridDisposeSpy = vi.spyOn(gridMat, 'dispose');
    const fresnelDisposeSpy = vi.spyOn(fresnelMat, 'dispose');

    group.add(new THREE.Mesh(geo, [gridMat, fresnelMat]));
    disposeObject3DResources(group);

    expect(geoDisposeSpy).toHaveBeenCalledTimes(1);
    expect(gridDisposeSpy).toHaveBeenCalledTimes(1);
    expect(fresnelDisposeSpy).toHaveBeenCalledTimes(1);
  });

  it('SceneErrorBoundary catches runtime errors and renders fallback safely', () => {
    console.error.mockImplementation(() => {});
    function Broken3DScene() {
      throw new Error('WebGL context initialization failed');
    }

    render(
      <SceneErrorBoundary fallback={<div data-testid="webgl-fallback">Fallback Active</div>}>
        <Broken3DScene />
      </SceneErrorBoundary>
    );

    expect(screen.getByTestId('webgl-fallback')).toHaveTextContent('Fallback Active');
  });

  it('PortfolioCanvas configures dpr, gl, IntersectionObserver pause, and webglcontextlost fallback', () => {
    let observerCallback = null;
    const disconnectSpy = vi.fn();
    class MockIntersectionObserver {
      constructor(cb) {
        observerCallback = cb;
      }
      observe() {}
      disconnect() {
        disconnectSpy();
      }
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    render(
      <PortfolioCanvas
        className="h-96"
        frameloop="always"
        cameraPosition={[0, 1, 8]}
        fallback={<div data-testid="canvas-fallback">WebGL Lost</div>}
      >
        <group />
      </PortfolioCanvas>
    );

    const canvasWrapper = screen.getByTestId('r3f-canvas-mock');
    expect(canvasWrapper).toHaveAttribute('data-frameloop', 'always');
    expect(JSON.parse(canvasWrapper.getAttribute('data-dpr'))).toEqual([1, 1.75]);
    expect(JSON.parse(canvasWrapper.getAttribute('data-gl'))).toEqual({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    expect(JSON.parse(canvasWrapper.getAttribute('data-camera')).position).toEqual([0, 1, 8]);

    // Scroll outside viewport -> pauses frameloop to "never"
    act(() => {
      observerCallback([{ isIntersecting: false }]);
    });
    expect(screen.getByTestId('r3f-canvas-mock')).toHaveAttribute('data-frameloop', 'never');

    // Scroll back into viewport -> restores frameloop to "always"
    act(() => {
      observerCallback([{ isIntersecting: true }]);
    });
    expect(screen.getByTestId('r3f-canvas-mock')).toHaveAttribute('data-frameloop', 'always');

    // Trigger webglcontextlost -> preventDefault() + switch to fallback
    const domCanvas = screen.getByTestId('webgl-dom-canvas');
    const contextLostEvent = new Event('webglcontextlost', { cancelable: true });
    act(() => {
      domCanvas.dispatchEvent(contextLostEvent);
    });

    expect(contextLostEvent.defaultPrevented).toBe(true);
    expect(screen.getByTestId('canvas-fallback')).toHaveTextContent('WebGL Lost');

    cleanup();
    expect(disconnectSpy).toHaveBeenCalled();
  });

  it('HeroNeuralCore exposes 4 updated domain IDs, triggers onSelectDomain, and handles reducedMotion', () => {
    expect(HERO_DOMAINS.map((d) => d.id)).toEqual(['ai-ml', 'software-dev', 'react', 'nodejs']);
    expect(HERO_DOMAINS.map((d) => d.color)).toEqual([
      '#22D3EE',
      '#F59E0B',
      '#38BDF8',
      '#10B981',
    ]);

    const onSelectDomain = vi.fn();
    const { container, rerender, unmount } = render(
      <HeroNeuralCore activeDomain="ai-ml" onSelectDomain={onSelectDomain} reducedMotion={false} />
    );

    const instanced = container.querySelector('instancedMesh, instancedmesh');
    expect(instanced).toBeTruthy();
    const instanceCount = Number(String(instanced.getAttribute('args')).split(',').pop());
    expect(instanceCount).toBe(48);
    expect(instanceCount).toBeLessThanOrEqual(250);

    expect(screen.getByText('AI / ML')).toBeInTheDocument();
    expect(screen.getByText('SOFTWARE DEV')).toBeInTheDocument();
    expect(screen.getByText('REACT')).toBeInTheDocument();
    expect(screen.getByText('NODE.JS')).toBeInTheDocument();

    for (const domain of HERO_DOMAINS) {
      const badge = screen.getByTestId(`hero-node-label-${domain.id}`);
      expect(parseInt(badge.style.fontSize, 10)).toBeGreaterThanOrEqual(13);
      expect(badge.style.fontWeight).toBe('600');
      expect(badge.style.background).toContain('rgba(13, 19, 36, 0.94)');
    }

    const clickableHitMeshes = Array.from(container.querySelectorAll('mesh')).filter(
      (el) =>
        el.querySelector('sphereGeometry, spheregeometry') !== null &&
        el.querySelector('meshBasicMaterial, meshbasicmaterial') !== null
    );
    expect(clickableHitMeshes.length).toBeGreaterThanOrEqual(4);

    clickableHitMeshes.slice(0, 4).forEach((mesh) => {
      fireEvent.click(mesh);
    });
    expect(onSelectDomain).toHaveBeenCalledWith('ai-ml');
    expect(onSelectDomain).toHaveBeenCalledWith('software-dev');
    expect(onSelectDomain).toHaveBeenCalledWith('react');
    expect(onSelectDomain).toHaveBeenCalledWith('nodejs');

    // Run registered frame callbacks safely
    act(() => {
      frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 2.2 } }, 0.016));
    });

    // Hover sets pointer cursor and reducedMotion toggle works cleanly
    fireEvent.pointerOver(clickableHitMeshes[0]);
    expect(document.body.style.cursor).toBe('pointer');

    rerender(
      <HeroNeuralCore activeDomain="react" onSelectDomain={onSelectDomain} reducedMotion={true} />
    );

    unmount();
    expect(document.body.style.cursor).toBe('auto');
  });

  it('DomainShowcase3D renders all 8 presets including service-ticket & perimeter-security and disposes resources', () => {
    expect(SHOWCASE_PRESETS).toEqual([
      'airport-radar',
      'cv-pothole',
      'cloud-mesh',
      'iot-sensor',
      'mobile-node',
      'robotics-rover',
      'service-ticket',
      'perimeter-security',
    ]);
    expect(SHOWCASE_PRESETS).toHaveLength(8);

    const geoDisposeSpy = vi.spyOn(THREE.BufferGeometry.prototype, 'dispose');
    const matDisposeSpy = vi.spyOn(THREE.ShaderMaterial.prototype, 'dispose');

    const { container, rerender, unmount } = render(
      <DomainShowcase3D preset="airport-radar" accentColor="#22D3EE" reducedMotion={false} />
    );

    expect(screen.getByTestId('drei-orbit-controls')).toHaveAttribute('data-autorotate', 'true');

    for (const preset of SHOWCASE_PRESETS) {
      rerender(
        <DomainShowcase3D preset={preset} accentColor="#6366F1" reducedMotion={preset !== 'airport-radar'} />
      );
      container.querySelectorAll('instancedMesh, instancedmesh').forEach((inst) => {
        const count = Number(String(inst.getAttribute('args')).split(',').pop());
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThanOrEqual(250);
      });
      act(() => {
        frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 1.5 } }, 0.016));
      });
    }
    expect(screen.getByTestId('drei-orbit-controls')).toHaveAttribute('data-autorotate', 'false');

    // Verify new presets also render cleanly with reducedMotion=false
    rerender(
      <DomainShowcase3D preset="service-ticket" accentColor="#F59E0B" reducedMotion={false} />
    );
    act(() => {
      frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 2.0 } }, 0.016));
    });

    rerender(
      <DomainShowcase3D preset="perimeter-security" accentColor="#10B981" reducedMotion={false} />
    );
    expect(container.querySelectorAll('[data-testid="drei-line"]').length).toBeGreaterThanOrEqual(5);
    act(() => {
      frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 2.4 } }, 0.016));
    });

    // Unknown preset safely falls back without throwing
    rerender(
      <DomainShowcase3D preset="non-existent-preset" accentColor="#10B981" reducedMotion={false} />
    );
    act(() => {
      frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 1.5 } }, 0.016));
    });

    expect(geoDisposeSpy).toHaveBeenCalled();

    unmount();
    expect(matDisposeSpy).toHaveBeenCalled();
  });

  it('SkillConstellation3D exposes updated 4 default clusters, enforces <= 250 instances, and handles clicks', () => {
    expect(DEFAULT_SKILL_CLUSTERS.map((c) => c.id)).toEqual([
      'ai-ml',
      'software-dev',
      'react',
      'nodejs',
    ]);
    expect(DEFAULT_SKILL_CLUSTERS.map((c) => c.label)).toEqual([
      'AI / ML Engineer',
      'Software Developer',
      'React',
      'Node.js',
    ]);
    expect(DEFAULT_SKILL_CLUSTERS.map((c) => c.color)).toEqual([
      '#22D3EE',
      '#F59E0B',
      '#38BDF8',
      '#10B981',
    ]);

    const onSelectCategory = vi.fn();

    const { rerender } = render(
      <SkillConstellation3D
        clusters={[]}
        activeCategory={null}
        onSelectCategory={onSelectCategory}
        reducedMotion={false}
      />
    );
    DEFAULT_SKILL_CLUSTERS.forEach((cluster) => {
      expect(screen.getByText(cluster.label)).toBeInTheDocument();
      const badge = screen.getByTestId(`skill-node-label-${cluster.id}`);
      expect(parseInt(badge.style.fontSize, 10)).toBeGreaterThanOrEqual(13);
      expect(badge.style.fontWeight).toBe('600');
    });

    const customClusters = [
      { id: 'ai', label: 'AI Engineering', color: '#22D3EE', skillCount: 200, skills: ['PyTorch'] },
      { id: 'cloud', label: 'Cloud Systems', color: '#6366F1', skillCount: 200, skills: ['GCP'] },
    ];

    const { container } = render(
      <SkillConstellation3D
        clusters={customClusters}
        activeCategory="ai"
        onSelectCategory={onSelectCategory}
        reducedMotion={true}
      />
    );

    const activeBadge = screen.getByTestId('skill-node-label-ai');
    expect(parseInt(activeBadge.style.fontSize, 10)).toBeGreaterThanOrEqual(13);
    const previewEl = screen.getByText('PyTorch');
    expect(parseInt(previewEl.style.fontSize, 10)).toBeGreaterThanOrEqual(13);

    expect(MAX_CONSTELLATION_INSTANCES).toBe(250);
    expect(screen.getByText('AI Engineering')).toBeInTheDocument();
    expect(screen.getByText('Cloud Systems')).toBeInTheDocument();

    const instanced = container.querySelector('instancedMesh, instancedmesh');
    expect(instanced).toBeTruthy();
    const constellationCount = Number(String(instanced.getAttribute('args')).split(',').pop());
    expect(constellationCount).toBeLessThanOrEqual(250);

    const clickableHitMeshes = Array.from(container.querySelectorAll('mesh')).filter(
      (el) =>
        el.querySelector('sphereGeometry, spheregeometry') !== null &&
        el.querySelector('meshBasicMaterial, meshbasicmaterial') !== null
    );
    expect(clickableHitMeshes.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(clickableHitMeshes[0]);
    expect(onSelectCategory).toHaveBeenCalledWith('ai');

    rerender(
      <SkillConstellation3D
        clusters={customClusters}
        activeCategory="cloud"
        onSelectCategory={onSelectCategory}
        reducedMotion={false}
      />
    );
    act(() => {
      frameCallbacks.forEach((cb) => cb({ clock: { elapsedTime: 3.1 } }, 0.016));
    });
  });
});
