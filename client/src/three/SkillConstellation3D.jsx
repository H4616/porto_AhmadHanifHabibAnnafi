import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  TELEMETRY_PALETTE,
  createHolographicGridMaterial,
  disposeObject3DResources,
} from './shaders/holographicGrid.js';

export const MAX_CONSTELLATION_INSTANCES = 250;

export const DEFAULT_SKILL_CLUSTERS = Object.freeze([
  {
    id: 'ai-ml',
    label: 'AI / ML Engineer',
    color: TELEMETRY_PALETTE.aiCyan,
    skillCount: 7,
    skills: ['Computer Vision', 'YOLO', 'Vision Transformer (ViT)', 'StyleGAN3-ADA', 'Machine Learning', 'Python'],
  },
  {
    id: 'software-dev',
    label: 'Software Developer',
    color: TELEMETRY_PALETTE.telemetryAmber,
    skillCount: 8,
    skills: ['System Architecture', 'MySQL', 'PHP / Laravel', 'Linux / Nginx / PM2', 'GCP', 'Git / CI-CD'],
  },
  {
    id: 'react',
    label: 'React',
    color: TELEMETRY_PALETTE.skyMobile,
    skillCount: 6,
    skills: ['React', 'Three.js / R3F', 'Tailwind CSS', 'Vite', 'JavaScript', 'UI Architecture'],
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    color: TELEMETRY_PALETTE.iotEmerald,
    skillCount: 6,
    skills: ['Node.js', 'Express', 'RESTful APIs', 'PM2', 'Portal SSO', 'Telemetry Pipelines'],
  },
]);

function computeClusterPositions(clusters) {
  const count = clusters.length;
  if (count === 0) return [];
  if (count === 1) return [[0, 0.2, 0]];

  return clusters.map((cluster, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI * 0.5;
    const radius = 1.95;
    const elevation = idx % 2 === 0 ? 0.52 : -0.42;
    return [
      Math.cos(angle) * radius,
      elevation + Math.sin(angle * 2) * 0.22,
      Math.sin(angle) * (radius * 0.85),
    ];
  });
}

function buildConstellationParticles(clusters, positions, maxTotal) {
  const safeCap = Math.max(1, Math.min(maxTotal, MAX_CONSTELLATION_INSTANCES));
  const clusterCount = Math.max(1, clusters.length);
  const perClusterBudget = Math.max(4, Math.floor((safeCap * 0.72) / clusterCount));

  const particles = [];

  // Satellite skill micro-stars orbiting each cluster hub
  clusters.forEach((cluster, cIdx) => {
    const hub = positions[cIdx];
    const desired = Math.min(
      perClusterBudget,
      Math.max(4, (cluster.skillCount || cluster.skills?.length || 5) * 2)
    );
    for (let i = 0; i < desired && particles.length < safeCap; i += 1) {
      const phi = (i / desired) * Math.PI * 2;
      const orbitRadius = 0.42 + (i % 4) * 0.14;
      const tilt = ((i % 5) - 2) * 0.25;
      particles.push({
        kind: 'satellite',
        clusterIdx: cIdx,
        hub,
        orbitRadius,
        phi,
        speed: (0.45 + (i % 4) * 0.14) * (i % 2 === 0 ? 1 : -1),
        tilt,
        scale: 0.028 + (i % 3) * 0.01,
        color: cluster.color || TELEMETRY_PALETTE.aiCyan,
      });
    }
  });

  // Ambient deep-space telemetry dust filling remaining cap cleanly (<= 110 total)
  const targetTotal = Math.min(safeCap, 110);
  let dustIdx = 0;
  while (particles.length < targetTotal) {
    const t = dustIdx * 2.3999632; // Golden angle distribution
    const r = 2.6 + (dustIdx % 7) * 0.25;
    const y = ((dustIdx % 11) - 5) * 0.34;
    particles.push({
      kind: 'dust',
      clusterIdx: -1,
      hub: [Math.cos(t) * r, y, Math.sin(t) * r],
      orbitRadius: 0,
      phi: t,
      speed: 0.08,
      tilt: 0,
      scale: 0.016 + (dustIdx % 2) * 0.008,
      color: dustIdx % 3 === 0 ? TELEMETRY_PALETTE.cloudIndigo : TELEMETRY_PALETTE.aiCyan,
    });
    dustIdx += 1;
  }

  return particles;
}

function ClusterHubNode({
  cluster,
  position,
  isActive,
  isHovered,
  onHover,
  onSelect,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const coreRef = useRef(null);
  const haloRef = useRef(null);

  const color = cluster.color || TELEMETRY_PALETTE.aiCyan;
  const baseScale = 0.85 + Math.min(cluster.skillCount || 5, 14) * 0.03;
  const targetScale = baseScale * (isActive ? 1.26 : isHovered ? 1.16 : 1.0);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (groupRef.current?.scale) {
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.15);
      groupRef.current.scale.setScalar(s);
    }

    if (!reducedMotion && coreRef.current?.rotation && haloRef.current?.rotation && groupRef.current?.position) {
      coreRef.current.rotation.y += delta * (isActive ? 1.2 : 0.55);
      haloRef.current.rotation.z -= delta * 0.8;
      groupRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.3 + position[0]) * 0.05;
    } else if (groupRef.current?.position) {
      groupRef.current.position.y = position[1];
    }
  });

  const skillsPreview = Array.isArray(cluster.skills) ? cluster.skills.slice(0, 3).join(' · ') : '';

  return (
    <group ref={groupRef} position={position}>
      {/* Generous invisible hit sphere */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(cluster.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(cluster.id);
        }}
      >
        <sphereGeometry args={[0.46, 14, 14]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Crystalline cluster hub */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.surface}
          emissive={color}
          emissiveIntensity={isActive ? 2.0 : isHovered ? 1.55 : 0.95}
          metalness={0.75}
          roughness={0.2}
          flatShading
        />
      </mesh>

      {/* Cluster orbital ring */}
      <mesh ref={haloRef} rotation={[Math.PI * 0.36, 0.25, 0]}>
        <torusGeometry args={[0.35, 0.015, 10, 40]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive ? 1.7 : 0.85}
          transparent
          opacity={isActive || isHovered ? 0.95 : 0.58}
        />
      </mesh>

      {/* High-contrast HUD label badge (zero micro-fonts) */}
      <Html
        position={[0, 0.5, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div
          data-testid={`skill-node-label-${cluster.id}`}
          style={{
            background: 'rgba(13, 19, 36, 0.94)',
            border: `1.5px solid ${isActive || isHovered ? color : 'rgba(148, 163, 184, 0.45)'}`,
            boxShadow: isActive
              ? `0 0 18px ${color}55, 0 4px 14px rgba(2, 6, 23, 0.7)`
              : '0 4px 14px rgba(2, 6, 23, 0.65)',
            color: '#F8FAFC',
            padding: '6px 12px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 600,
            lineHeight: 1.25,
            fontFamily: 'JetBrains Mono, monospace',
            whiteSpace: 'nowrap',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', justifyContent: 'center' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: color,
                boxShadow: `0 0 8px ${color}`,
                display: 'inline-block',
              }}
            />
            <span style={{ fontWeight: 600 }}>{cluster.label}</span>
            {typeof cluster.skillCount === 'number' && (
              <span style={{ color: '#CBD5E1', fontWeight: 500 }}>({cluster.skillCount})</span>
            )}
          </div>
          {(isActive || isHovered) && skillsPreview && (
            <div style={{ fontSize: '13px', fontWeight: 500, color: '#E2E8F0', marginTop: '4px' }}>
              {skillsPreview}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

/**
 * Interactive 3D Skill Constellation map with clickable cluster hubs and a
 * GPU-friendly InstancedMesh starfield capped strictly at <= 250 instances.
 */
export function SkillConstellation3D({
  clusters = [],
  activeCategory = null,
  onSelectCategory,
  reducedMotion = false,
}) {
  const rootGroupRef = useRef(null);
  const constellationGroupRef = useRef(null);
  const particlesRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const normalizedClusters = useMemo(() => {
    if (Array.isArray(clusters) && clusters.length > 0) {
      return clusters;
    }
    return DEFAULT_SKILL_CLUSTERS;
  }, [clusters]);

  const clusterPositions = useMemo(
    () => computeClusterPositions(normalizedClusters),
    [normalizedClusters]
  );

  // Reserve room for cluster hub meshes so total particles + nodes stays <= 250.
  const maxParticleBudget = Math.max(
    16,
    MAX_CONSTELLATION_INSTANCES - normalizedClusters.length
  );

  const particles = useMemo(
    () => buildConstellationParticles(normalizedClusters, clusterPositions, maxParticleBudget),
    [normalizedClusters, clusterPositions, maxParticleBudget]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  const floorGridMaterial = useMemo(
    () =>
      createHolographicGridMaterial({
        color: TELEMETRY_PALETTE.aiCyan,
        secondaryColor: TELEMETRY_PALETTE.cloudIndigo,
        opacity: 0.28,
        gridScale: 26,
        scanSpeed: 0.6,
        pulseIntensity: 0.35,
        reducedMotion,
      }),
    []
  );

  useEffect(() => {
    floorGridMaterial.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
  }, [reducedMotion, floorGridMaterial]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.body.style.cursor = hoveredId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredId]);

  // Initialize InstancedMesh matrices & colors whenever clusters/particles update.
  useEffect(() => {
    const inst = particlesRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (p.kind === 'satellite') {
        dummy.position.set(
          p.hub[0] + Math.cos(p.phi) * p.orbitRadius,
          p.hub[1] + Math.sin(p.phi + p.tilt) * (p.orbitRadius * 0.45),
          p.hub[2] + Math.sin(p.phi) * p.orbitRadius
        );
      } else {
        dummy.position.set(p.hub[0], p.hub[1], p.hub[2]);
      }
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      if (typeof inst.setColorAt === 'function') {
        scratchColor.set(p.color);
        inst.setColorAt(i, scratchColor);
      }
    }

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) {
      inst.instanceColor.needsUpdate = true;
    }
    if (inst.material) {
      inst.material.needsUpdate = true;
    }
  }, [particles, dummy, scratchColor]);

  // Dispose custom shaders & scene tree on unmount.
  useEffect(() => {
    const root = rootGroupRef.current;
    return () => {
      floorGridMaterial.dispose();
      disposeObject3DResources(root);
    };
  }, [floorGridMaterial]);

  // Build non-duplicate constellation connections between clusters and core anchor.
  const connectionEdges = useMemo(() => {
    const edges = [];
    for (let i = 0; i < clusterPositions.length; i += 1) {
      const current = clusterPositions[i];
      const next = clusterPositions[(i + 1) % clusterPositions.length];
      if (clusterPositions.length > 1) {
        edges.push({
          key: `ring-${i}`,
          points: [current, next],
          color: normalizedClusters[i].color || TELEMETRY_PALETTE.aiCyan,
          isHighlighted:
            activeCategory === normalizedClusters[i].id ||
            activeCategory === normalizedClusters[(i + 1) % normalizedClusters.length].id,
        });
      }
      edges.push({
        key: `core-${i}`,
        points: [[0, 0, 0], current],
        color: normalizedClusters[i].color || TELEMETRY_PALETTE.cloudIndigo,
        isHighlighted: activeCategory === normalizedClusters[i].id,
      });
    }
    return edges;
  }, [clusterPositions, normalizedClusters, activeCategory]);

  useFrame((state, rawDelta) => {
    const elapsed = state.clock.elapsedTime;
    floorGridMaterial.uniforms.uTime.value = elapsed;

    if (reducedMotion) return;

    const delta = Math.min(rawDelta, 0.05);
    if (constellationGroupRef.current?.rotation && !hoveredId) {
      constellationGroupRef.current.rotation.y += delta * 0.09;
    }

    const inst = particlesRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (p.kind === 'satellite') {
          const angle = p.phi + elapsed * p.speed;
          dummy.position.set(
            p.hub[0] + Math.cos(angle) * p.orbitRadius,
            p.hub[1] + Math.sin(angle + p.tilt) * (p.orbitRadius * 0.45),
            p.hub[2] + Math.sin(angle) * p.orbitRadius
          );
        } else {
          const drift = elapsed * p.speed;
          dummy.position.set(
            p.hub[0] * Math.cos(drift) - p.hub[2] * Math.sin(drift),
            p.hub[1],
            p.hub[0] * Math.sin(drift) + p.hub[2] * Math.cos(drift)
          );
        }
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* Obsidian Cyber-Telemetry Lighting */}
      <ambientLight intensity={0.55} color={TELEMETRY_PALETTE.surface} />
      <pointLight position={[3.5, 4, 4]} intensity={30} color={TELEMETRY_PALETTE.aiCyan} distance={20} decay={2} />
      <pointLight
        position={[-4, -2, 3]}
        intensity={18}
        color={TELEMETRY_PALETTE.cloudIndigo}
        distance={18}
        decay={2}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion && !hoveredId}
        autoRotateSpeed={0.35}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.75}
      />

      <group ref={constellationGroupRef}>
        {/* Central obsidian telemetry anchor */}
        <mesh>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.surface}
            emissive={TELEMETRY_PALETTE.aiCyan}
            emissiveIntensity={1.1}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Constellation interconnect lines */}
        {connectionEdges.map((edge) => (
          <Line
            key={edge.key}
            points={edge.points}
            color={edge.color}
            lineWidth={edge.isHighlighted ? 1.8 : 0.9}
            transparent
            opacity={edge.isHighlighted ? 0.72 : 0.25}
          />
        ))}

        {/* Interactive skill cluster hubs */}
        {normalizedClusters.map((cluster, idx) => (
          <ClusterHubNode
            key={cluster.id}
            cluster={cluster}
            position={clusterPositions[idx]}
            isActive={activeCategory === cluster.id}
            isHovered={hoveredId === cluster.id}
            onHover={setHoveredId}
            onSelect={onSelectCategory}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* InstancedMesh skill micro-stars & celestial telemetry dust (strictly <= 250) */}
        <instancedMesh
          key={particles.length}
          ref={particlesRef}
          args={[undefined, undefined, particles.length]}
        >
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.82}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </instancedMesh>
      </group>

      {/* Holographic floor grid */}
      <mesh position={[0, -1.7, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorGridMaterial}>
        <planeGeometry args={[7.8, 7.8]} />
      </mesh>
    </group>
  );
}

export default SkillConstellation3D;
