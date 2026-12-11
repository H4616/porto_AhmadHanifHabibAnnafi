import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  TELEMETRY_PALETTE,
  createHolographicFresnelMaterial,
  createHolographicGridMaterial,
  disposeObject3DResources,
} from './shaders/holographicGrid.js';

export const HERO_DOMAINS = Object.freeze([
  {
    id: 'ai-ml',
    label: 'AI / ML Engineer',
    shortLabel: 'AI / ML',
    color: TELEMETRY_PALETTE.aiCyan,
    angle: 0,
  },
  {
    id: 'software-dev',
    label: 'Software Developer',
    shortLabel: 'SOFTWARE DEV',
    color: TELEMETRY_PALETTE.telemetryAmber,
    angle: Math.PI * 0.5,
  },
  {
    id: 'react',
    label: 'React',
    shortLabel: 'REACT',
    color: TELEMETRY_PALETTE.skyMobile,
    angle: Math.PI,
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    shortLabel: 'NODE.JS',
    color: TELEMETRY_PALETTE.iotEmerald,
    angle: Math.PI * 1.5,
  },
]);

const ORBIT_RADIUS = 2.15;
const PARTICLE_COUNT = 48; // Simplified ambient field, strictly <= 250 instances

function buildParticleSeeds(count) {
  const seeds = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const radius = 1.2 + (i % 7) * 0.19;
    const speed = (0.18 + (i % 5) * 0.06) * (i % 2 === 0 ? 1 : -1);
    const phase = t * Math.PI * 2;
    const tilt = ((i % 9) - 4) * 0.18;
    const scale = 0.02 + (i % 4) * 0.008;
    seeds.push({ radius, speed, phase, tilt, scale });
  }
  return seeds;
}

function OrbitalDomainNode({
  domain,
  displayLabel,
  isActive,
  isHovered,
  onHover,
  onSelect,
  reducedMotion,
}) {
  const nodeGroupRef = useRef(null);
  const meshRef = useRef(null);
  const ringRef = useRef(null);

  const localPosition = useMemo(
    () => [
      Math.cos(domain.angle) * ORBIT_RADIUS,
      Math.sin(domain.angle * 2) * 0.24,
      Math.sin(domain.angle) * ORBIT_RADIUS,
    ],
    [domain.angle]
  );

  const targetScale = isActive ? 1.28 : isHovered ? 1.18 : 1.0;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (nodeGroupRef.current?.scale) {
      const s = THREE.MathUtils.lerp(nodeGroupRef.current.scale.x, targetScale, 0.14);
      nodeGroupRef.current.scale.setScalar(s);
    }

    if (!reducedMotion && meshRef.current?.rotation && ringRef.current?.rotation && nodeGroupRef.current?.position) {
      meshRef.current.rotation.y += delta * (isActive ? 1.4 : 0.7);
      meshRef.current.rotation.x += delta * 0.45;
      ringRef.current.rotation.z -= delta * 0.9;
      nodeGroupRef.current.position.y =
        localPosition[1] + Math.sin(state.clock.elapsedTime * 1.6 + domain.angle) * 0.06;
    } else if (nodeGroupRef.current?.position) {
      nodeGroupRef.current.position.y = localPosition[1];
    }
  });

  const emissiveIntensity = isActive ? 2.1 : isHovered ? 1.6 : 0.95;

  return (
    <group>
      {/* Telemetry tether linking central neural core to orbital domain node */}
      <Line
        points={[[0, 0, 0], localPosition]}
        color={domain.color}
        lineWidth={isActive ? 1.8 : 1.0}
        transparent
        opacity={isActive ? 0.8 : isHovered ? 0.6 : 0.28}
      />

      <group ref={nodeGroupRef} position={localPosition}>
        {/* Generous invisible hit sphere for smooth pointer picking */}
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover(domain.id);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(domain.id);
          }}
        >
          <sphereGeometry args={[0.42, 14, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Core octahedral domain crystal */}
        <mesh ref={meshRef}>
          <octahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.surface}
            emissive={domain.color}
            emissiveIntensity={emissiveIntensity}
            metalness={0.65}
            roughness={0.22}
          />
        </mesh>

        {/* Orbital telemetry halo */}
        <mesh ref={ringRef} rotation={[Math.PI * 0.35, 0, 0]}>
          <torusGeometry args={[0.31, 0.014, 10, 40]} />
          <meshStandardMaterial
            color={domain.color}
            emissive={domain.color}
            emissiveIntensity={isActive ? 1.8 : 0.85}
            transparent
            opacity={isActive || isHovered ? 0.95 : 0.55}
          />
        </mesh>

        {/* High-contrast Obsidian Glassmorphism HUD tag */}
        <Html
          position={[0, 0.48, 0]}
          center
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            data-testid={`hero-node-label-${domain.id}`}
            style={{
              background: 'rgba(13, 19, 36, 0.94)',
              border: `1.5px solid ${isActive || isHovered ? domain.color : 'rgba(148, 163, 184, 0.45)'}`,
              boxShadow: isActive
                ? `0 0 18px ${domain.color}55, 0 4px 14px rgba(2, 6, 23, 0.7)`
                : '0 4px 14px rgba(2, 6, 23, 0.65)',
              color: '#F8FAFC',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 600,
              lineHeight: 1.2,
              fontFamily: 'JetBrains Mono, monospace',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: domain.color,
                boxShadow: `0 0 8px ${domain.color}`,
                display: 'inline-block',
              }}
            />
            <span>{displayLabel || domain.shortLabel}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}

/**
 * Interactive procedural 3D Neural Core with 4 clickable orbital domain nodes.
 */
export function HeroNeuralCore({
  activeDomain = 'ai-ml',
  onSelectDomain,
  reducedMotion = false,
  domainLabels = {},
}) {
  const rootGroupRef = useRef(null);
  const coreMeshRef = useRef(null);
  const wireframeRef = useRef(null);
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const orbitGroupRef = useRef(null);
  const keyLightRef = useRef(null);
  const particlesRef = useRef(null);

  const [hoveredDomain, setHoveredDomain] = useState(null);

  const activeConfig = useMemo(
    () => HERO_DOMAINS.find((d) => d.id === activeDomain) ?? HERO_DOMAINS[0],
    [activeDomain]
  );

  // Pre-allocated scratch helpers to avoid per-frame allocations inside useFrame.
  const targetColor = useMemo(() => new THREE.Color(activeConfig.color), [activeConfig.color]);
  const liveColor = useMemo(() => new THREE.Color(activeConfig.color), []);
  const dummyObject = useMemo(() => new THREE.Object3D(), []);
  const particleSeeds = useMemo(() => buildParticleSeeds(PARTICLE_COUNT), []);

  const fresnelMaterial = useMemo(
    () =>
      createHolographicFresnelMaterial({
        color: activeConfig.color,
        secondaryColor: TELEMETRY_PALETTE.cloudIndigo,
        opacity: 0.72,
        fresnelPower: 2.3,
        reducedMotion,
      }),
    []
  );

  const floorGridMaterial = useMemo(
    () =>
      createHolographicGridMaterial({
        color: activeConfig.color,
        secondaryColor: TELEMETRY_PALETTE.cloudIndigo,
        opacity: 0.36,
        gridScale: 24,
        scanSpeed: 0.9,
        pulseIntensity: 0.5,
        reducedMotion,
      }),
    []
  );

  // Sync cursor state cleanly with hover changes and unmount.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.body.style.cursor = hoveredDomain ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredDomain]);

  // Sync reducedMotion uniform immediately when toggled.
  useEffect(() => {
    const rm = reducedMotion ? 1.0 : 0.0;
    fresnelMaterial.uniforms.uReducedMotion.value = rm;
    floorGridMaterial.uniforms.uReducedMotion.value = rm;
  }, [reducedMotion, fresnelMaterial, floorGridMaterial]);

  // Initialize static particle transforms immediately for initial & reducedMotion states.
  useEffect(() => {
    const instanced = particlesRef.current;
    if (!instanced || typeof instanced.setMatrixAt !== 'function') return;

    for (let i = 0; i < particleSeeds.length; i += 1) {
      const seed = particleSeeds[i];
      const angle = seed.phase;
      dummyObject.position.set(
        Math.cos(angle) * seed.radius,
        Math.sin(angle * 1.5 + seed.tilt) * 0.55,
        Math.sin(angle) * seed.radius
      );
      dummyObject.scale.setScalar(seed.scale);
      dummyObject.updateMatrix();
      instanced.setMatrixAt(i, dummyObject.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  }, [particleSeeds, dummyObject]);

  // Explicit disposal of custom shaders & scene geometries/materials on unmount.
  useEffect(() => {
    const root = rootGroupRef.current;
    return () => {
      fresnelMaterial.dispose();
      floorGridMaterial.dispose();
      disposeObject3DResources(root);
    };
  }, [fresnelMaterial, floorGridMaterial]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    liveColor.lerp(targetColor, 0.08);

    fresnelMaterial.uniforms.uTime.value = elapsed;
    fresnelMaterial.uniforms.uColor.value.copy(liveColor);
    floorGridMaterial.uniforms.uTime.value = elapsed;
    floorGridMaterial.uniforms.uColor.value.copy(liveColor);

    if (keyLightRef.current?.color) {
      keyLightRef.current.color.copy(liveColor);
    }

    if (coreMeshRef.current?.material?.emissive) {
      coreMeshRef.current.material.emissive.copy(liveColor);
    }
    if (wireframeRef.current?.material?.color) {
      wireframeRef.current.material.color.copy(liveColor);
    }
    if (outerRingRef.current?.material?.color && outerRingRef.current?.material?.emissive) {
      outerRingRef.current.material.color.copy(liveColor);
      outerRingRef.current.material.emissive.copy(liveColor);
    }

    if (reducedMotion) {
      return;
    }

    if (coreMeshRef.current?.rotation) {
      coreMeshRef.current.rotation.y += delta * 0.35;
      coreMeshRef.current.rotation.x = Math.sin(elapsed * 0.4) * 0.14;
    }
    if (wireframeRef.current?.rotation) {
      wireframeRef.current.rotation.y -= delta * 0.24;
      wireframeRef.current.rotation.z += delta * 0.12;
    }
    if (outerRingRef.current?.rotation) {
      outerRingRef.current.rotation.z += delta * 0.22;
    }
    if (innerRingRef.current?.rotation) {
      innerRingRef.current.rotation.x -= delta * 0.28;
    }
    if (orbitGroupRef.current?.rotation) {
      // Slow orbital sweep on hover so clicking a node remains effortless.
      const orbitSpeed = hoveredDomain ? 0.03 : 0.14;
      orbitGroupRef.current.rotation.y += delta * orbitSpeed;
    }

    const instanced = particlesRef.current;
    if (instanced && typeof instanced.setMatrixAt === 'function') {
      for (let i = 0; i < particleSeeds.length; i += 1) {
        const seed = particleSeeds[i];
        const angle = seed.phase + elapsed * seed.speed;
        dummyObject.position.set(
          Math.cos(angle) * seed.radius,
          Math.sin(angle * 1.5 + seed.tilt) * 0.58,
          Math.sin(angle) * seed.radius
        );
        dummyObject.rotation.set(angle * 0.5, angle, 0);
        dummyObject.scale.setScalar(seed.scale);
        dummyObject.updateMatrix();
        instanced.setMatrixAt(i, dummyObject.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* Calibrated 3-point + hemisphere rim-lighting (Obsidian Cyber-Telemetry) */}
      <hemisphereLight args={[TELEMETRY_PALETTE.skyMobile, TELEMETRY_PALETTE.base, 0.65]} />
      <ambientLight intensity={0.28} color={TELEMETRY_PALETTE.surface} />
      <pointLight
        ref={keyLightRef}
        position={[3.6, 3.4, 4.4]}
        intensity={34}
        color={activeConfig.color}
        distance={18}
        decay={2}
      />
      <pointLight
        position={[-4.2, -1.8, 2.8]}
        intensity={20}
        color={TELEMETRY_PALETTE.cloudIndigo}
        distance={16}
        decay={2}
      />
      <directionalLight
        position={[-2.5, 4.8, -4.5]}
        intensity={1.35}
        color={TELEMETRY_PALETTE.telemetryAmber}
      />
      <directionalLight position={[2.2, 5.2, -3.2]} intensity={0.95} color="#E2E8F0" />

      {/* Central Neural Crystal Core */}
      <group>
        <mesh ref={coreMeshRef}>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.surface}
            emissive={activeConfig.color}
            emissiveIntensity={0.44}
            metalness={0.88}
            roughness={0.16}
            flatShading
          />
        </mesh>

        {/* Geodesic neural wireframe cage */}
        <mesh ref={wireframeRef}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshBasicMaterial
            color={activeConfig.color}
            wireframe
            transparent
            opacity={0.52}
          />
        </mesh>

        {/* GLSL Fresnel holographic energy shell */}
        <mesh material={fresnelMaterial}>
          <sphereGeometry args={[1.08, 32, 32]} />
        </mesh>

        {/* Dual aerospace gimbal telemetry rings */}
        <mesh ref={outerRingRef} rotation={[Math.PI * 0.28, Math.PI * 0.14, 0]}>
          <torusGeometry args={[1.46, 0.016, 12, 96]} />
          <meshStandardMaterial
            color={activeConfig.color}
            emissive={activeConfig.color}
            emissiveIntensity={1.1}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh ref={innerRingRef} rotation={[-Math.PI * 0.34, Math.PI * 0.22, 0]}>
          <torusGeometry args={[1.22, 0.013, 12, 80]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.cloudIndigo}
            emissive={TELEMETRY_PALETTE.cloudIndigo}
            emissiveIntensity={0.95}
            transparent
            opacity={0.68}
          />
        </mesh>
      </group>

      {/* Instanced neural telemetry particles (48 <= 250) */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color={activeConfig.color}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>

      {/* 4 Interactive Orbital Domain Nodes */}
      <group ref={orbitGroupRef} rotation={[0.24, 0, -0.12]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[ORBIT_RADIUS, 0.008, 8, 96]} />
          <meshBasicMaterial color="#334155" transparent opacity={0.45} />
        </mesh>

        {HERO_DOMAINS.map((domain) => (
          <OrbitalDomainNode
            key={domain.id}
            domain={domain}
            displayLabel={domainLabels?.[domain.id] || domain.shortLabel}
            isActive={activeDomain === domain.id}
            isHovered={hoveredDomain === domain.id}
            onHover={setHoveredDomain}
            onSelect={onSelectDomain}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>

      {/* Holographic projection grid floor */}
      <mesh position={[0, -1.75, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorGridMaterial}>
        <planeGeometry args={[7.2, 7.2]} />
      </mesh>
    </group>
  );
}

export default HeroNeuralCore;
