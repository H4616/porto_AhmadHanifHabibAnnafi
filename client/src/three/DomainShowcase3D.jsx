import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  TELEMETRY_PALETTE,
  createHolographicGridMaterial,
  disposeObject3DResources,
} from './shaders/holographicGrid.js';

export const SHOWCASE_PRESETS = Object.freeze([
  'airport-radar',
  'cv-pothole',
  'cloud-mesh',
  'iot-sensor',
  'mobile-node',
  'robotics-rover',
  'service-ticket',
  'perimeter-security',
]);

function normalizePreset(preset) {
  return SHOWCASE_PRESETS.includes(preset) ? preset : 'cv-pothole';
}

/* -------------------------------------------------------------------------- */
/* 1. airport-radar: InJourney ARFF radar sweep & terrain/beacon ring         */
/* -------------------------------------------------------------------------- */
function AirportRadarPreset({ accentColor, reducedMotion }) {
  const sweepRef = useRef(null);
  const dishRef = useRef(null);
  const beaconsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const beaconAngles = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2,
      radius: i % 2 === 0 ? 1.58 : 1.08,
      height: 0.08 + (i % 3) * 0.04,
    }));
  }, []);

  useEffect(() => {
    const inst = beaconsRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    beaconAngles.forEach((b, i) => {
      dummy.position.set(Math.cos(b.angle) * b.radius, b.height * 0.5 - 0.35, Math.sin(b.angle) * b.radius);
      dummy.scale.set(0.04, b.height, 0.04);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [beaconAngles, dummy]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    if (sweepRef.current?.rotation) sweepRef.current.rotation.z -= delta * 1.15;
    if (dishRef.current?.rotation) dishRef.current.rotation.y += delta * 1.15;

    const inst = beaconsRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < beaconAngles.length; i += 1) {
        const b = beaconAngles[i];
        const pulse = 0.75 + 0.45 * Math.sin(elapsed * 3.2 - b.angle * 2);
        dummy.position.set(
          Math.cos(b.angle) * b.radius,
          (b.height * pulse) * 0.5 - 0.35,
          Math.sin(b.angle) * b.radius
        );
        dummy.scale.set(0.04, b.height * pulse, 0.04);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Concentric radar range rings */}
      {[0.65, 1.15, 1.65].map((r, idx) => (
        <mesh key={r} position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.012, 8, 64]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={idx === 2 ? 1.1 : 0.7}
            transparent
            opacity={0.75 - idx * 0.12}
          />
        </mesh>
      ))}

      {/* Runway approach vector strip */}
      <mesh position={[0, -0.34, 0]}>
        <boxGeometry args={[3.4, 0.02, 0.24]} />
        <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.325, 0]}>
        <boxGeometry args={[3.2, 0.008, 0.03]} />
        <meshBasicMaterial color={TELEMETRY_PALETTE.telemetryAmber} transparent opacity={0.85} />
      </mesh>

      {/* Volumetric radar sweep wedge */}
      <mesh ref={sweepRef} position={[0, -0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.64, 32, 0, Math.PI * 0.36]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* ARFF central control spire & rotating radar bar */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.1, 0.18, 0.66, 8]} />
        <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.8} roughness={0.25} />
      </mesh>
      <group ref={dishRef} position={[0, 0.38, 0]}>
        <mesh>
          <boxGeometry args={[0.52, 0.12, 0.08]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.25}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Perimeter beacon nodes (24 <= 250) */}
      <instancedMesh ref={beaconsRef} args={[undefined, undefined, beaconAngles.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.3}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. cv-pothole: YOLO + ViT grid scan & bounding-box synthetic mesh layer    */
/* -------------------------------------------------------------------------- */
function CvPotholePreset({ accentColor, reducedMotion }) {
  const scannerBarRef = useRef(null);
  const bboxGroupRef = useRef(null);
  const attentionRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Sculpted road patch with pothole crater depression
  const roadGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3.2, 2.4, 32, 24);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x - 0.25, z - 0.1);
      const crater = dist < 0.68 ? -0.34 * Math.cos((dist / 0.68) * (Math.PI * 0.5)) : 0;
      const microNoise = Math.sin(x * 4.5) * Math.cos(z * 4.5) * 0.018;
      pos.setY(i, crater + microNoise);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const bboxEdgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(1.18, 0.52, 1.12);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  // 8x8 ViT attention patch tokens (64 <= 250)
  const attentionPatches = useMemo(() => {
    const patches = [];
    const cols = 8;
    const rows = 8;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = (c / (cols - 1) - 0.5) * 2.4;
        const z = (r / (rows - 1) - 0.5) * 1.8;
        const dist = Math.hypot(x - 0.25, z - 0.1);
        const weight = Math.max(0.15, 1.0 - dist / 1.35);
        patches.push({ x, z, weight });
      }
    }
    return patches;
  }, []);

  useEffect(() => {
    return () => {
      roadGeometry.dispose();
      bboxEdgesGeo.dispose();
    };
  }, [roadGeometry, bboxEdgesGeo]);

  useEffect(() => {
    const inst = attentionRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    attentionPatches.forEach((p, idx) => {
      dummy.position.set(p.x, 0.38 + p.weight * 0.14, p.z);
      const tileScale = 0.09 + p.weight * 0.08;
      dummy.scale.set(tileScale, 0.015, tileScale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [attentionPatches, dummy]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (scannerBarRef.current?.position) {
      scannerBarRef.current.position.z = Math.sin(t * 1.35) * 1.05;
    }
    if (bboxGroupRef.current?.scale) {
      const pulse = 1 + Math.sin(t * 2.8) * 0.025;
      bboxGroupRef.current.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* Road terrain mesh */}
      <mesh geometry={roadGeometry} position={[0, -0.15, 0]}>
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.surface}
          metalness={0.55}
          roughness={0.48}
          flatShading
        />
      </mesh>
      {/* Wireframe elevation overlay */}
      <mesh geometry={roadGeometry} position={[0, -0.142, 0]}>
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.34} />
      </mesh>

      {/* YOLO 3D anomaly bounding box */}
      <group ref={bboxGroupRef} position={[0.25, -0.02, 0.1]}>
        <lineSegments geometry={bboxEdgesGeo}>
          <lineBasicMaterial color={TELEMETRY_PALETTE.telemetryAmber} />
        </lineSegments>
        <mesh>
          <boxGeometry args={[1.18, 0.52, 1.12]} />
          <meshBasicMaterial
            color={TELEMETRY_PALETTE.telemetryAmber}
            transparent
            opacity={0.09}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Active laser scan plane */}
      <mesh ref={scannerBarRef} position={[0, 0.12, 0]}>
        <boxGeometry args={[3.15, 0.34, 0.02]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* ViT attention patch tokens (64 <= 250) */}
      <instancedMesh ref={attentionRef} args={[undefined, undefined, attentionPatches.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.15}
          transparent
          opacity={0.78}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. cloud-mesh: TELABATIK GCP multi-node microservice topology              */
/* -------------------------------------------------------------------------- */
function CloudMeshPreset({ accentColor, reducedMotion }) {
  const clusterGroupRef = useRef(null);
  const packetsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodes = useMemo(
    () => [
      { id: 'auth', pos: [1.35, 0.35, 0], color: accentColor },
      { id: 'vision', pos: [0.68, 0.65, 1.15], color: TELEMETRY_PALETTE.aiCyan },
      { id: 'worker', pos: [-0.85, 0.45, 1.0], color: TELEMETRY_PALETTE.cloudIndigo },
      { id: 'pubsub', pos: [-1.35, -0.1, -0.35], color: TELEMETRY_PALETTE.skyMobile },
      { id: 'storage', pos: [-0.45, -0.35, -1.25], color: TELEMETRY_PALETTE.iotEmerald },
      { id: 'metrics', pos: [0.95, -0.2, -0.95], color: TELEMETRY_PALETTE.telemetryAmber },
    ],
    [accentColor]
  );

  // 36 packet particles traveling across 6 microservice edges (36 <= 250)
  const packetCount = 36;

  useEffect(() => {
    const inst = packetsRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    for (let i = 0; i < packetCount; i += 1) {
      const node = nodes[i % nodes.length];
      const frac = ((i / packetCount) * 3) % 1;
      dummy.position.set(node.pos[0] * frac, node.pos[1] * frac, node.pos[2] * frac);
      dummy.scale.setScalar(0.045);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, [nodes, dummy]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    if (clusterGroupRef.current?.rotation) {
      clusterGroupRef.current.rotation.y += delta * 0.25;
    }

    const inst = packetsRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < packetCount; i += 1) {
        const node = nodes[i % nodes.length];
        const frac = (elapsed * 0.55 + i * 0.17) % 1;
        dummy.position.set(node.pos[0] * frac, node.pos[1] * frac, node.pos[2] * frac);
        dummy.scale.setScalar(0.042);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={clusterGroupRef} position={[0, 0.15, 0]}>
      {/* Central GCP API Gateway core */}
      <mesh>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.surface}
          emissive={accentColor}
          emissiveIntensity={1.15}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      <mesh rotation={[Math.PI * 0.35, 0.2, 0]}>
        <torusGeometry args={[0.68, 0.015, 10, 48]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
      </mesh>

      {/* Microservice pods and mesh tethers */}
      {nodes.map((node) => (
        <group key={node.id}>
          <Line
            points={[[0, 0, 0], node.pos]}
            color={node.color}
            lineWidth={1.3}
            transparent
            opacity={0.55}
          />
          <group position={node.pos}>
            <mesh>
              <cylinderGeometry args={[0.2, 0.2, 0.28, 6]} />
              <meshStandardMaterial
                color={TELEMETRY_PALETTE.surface}
                emissive={node.color}
                emissiveIntensity={0.95}
                metalness={0.7}
                roughness={0.22}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.29, 0.01, 8, 32]} />
              <meshBasicMaterial color={node.color} transparent opacity={0.65} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Traveling mesh packets (36 <= 250) */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. iot-sensor: Duwet Village water pH probe + waveform rings               */
/* -------------------------------------------------------------------------- */
function IotSensorPreset({ accentColor, reducedMotion }) {
  const probeRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const bubblesRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        angle: (i / 48) * Math.PI * 2 * 3,
        radius: 0.28 + (i % 7) * 0.14,
        speed: 0.32 + (i % 5) * 0.08,
        offset: (i / 48) * 1.4,
        scale: 0.022 + (i % 3) * 0.01,
      })),
    []
  );

  useEffect(() => {
    const inst = bubblesRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    bubbleSeeds.forEach((b, idx) => {
      const y = -0.6 + (b.offset % 1.3);
      dummy.position.set(Math.cos(b.angle) * b.radius, y, Math.sin(b.angle) * b.radius);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [bubbleSeeds, dummy]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (probeRef.current?.position) {
      probeRef.current.position.y = Math.sin(t * 1.6) * 0.06;
    }
    if (ringARef.current?.scale && ringARef.current?.material) {
      const sA = 1 + ((t * 0.55) % 1) * 1.4;
      ringARef.current.scale.setScalar(sA);
      ringARef.current.material.opacity = Math.max(0, 0.85 * (1 - ((t * 0.55) % 1)));
    }
    if (ringBRef.current?.scale && ringBRef.current?.material) {
      const phaseB = (t * 0.55 + 0.5) % 1;
      ringBRef.current.scale.setScalar(1 + phaseB * 1.4);
      ringBRef.current.material.opacity = Math.max(0, 0.85 * (1 - phaseB));
    }

    const inst = bubblesRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < bubbleSeeds.length; i += 1) {
        const b = bubbleSeeds[i];
        const y = -0.65 + ((t * b.speed + b.offset) % 1.35);
        const angle = b.angle + t * 0.35;
        dummy.position.set(Math.cos(angle) * b.radius, y, Math.sin(angle) * b.radius);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Submerged cylindrical water pH sensor probe */}
      <group ref={probeRef}>
        {/* Main telemetry housing */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.9, 20]} />
          <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Top LoRa/solar telemetry cap */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.25, 0.22, 0.16, 20]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Whip antenna */}
        <mesh position={[0.1, 1.08, 0]}>
          <cylinderGeometry args={[0.015, 0.02, 0.5, 8]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.8} />
        </mesh>
        {/* Glowing pH glass electrode tip */}
        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.11, 0.08, 0.36, 16]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.55}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>

      {/* Water surface membrane */}
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.65, 48]} />
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.iotEmerald}
          emissive={accentColor}
          emissiveIntensity={0.3}
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding acoustic/pH waveform rings */}
      <mesh ref={ringARef} position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.015, 8, 56]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.75} />
      </mesh>
      <mesh ref={ringBRef} position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.015, 8, 56]} />
        <meshBasicMaterial color={TELEMETRY_PALETTE.skyMobile} transparent opacity={0.5} />
      </mesh>

      {/* Telemetry bubbles / dissolved ion particles (48 <= 250) */}
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleSeeds.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. mobile-node: EMPAQ mobile node & API pulse rings                        */
/* -------------------------------------------------------------------------- */
function MobileNodePreset({ accentColor, reducedMotion }) {
  const deviceRef = useRef(null);
  const pulseRing1Ref = useRef(null);
  const pulseRing2Ref = useRef(null);
  const packetsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const packetCount = 32;

  useEffect(() => {
    const inst = packetsRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    for (let i = 0; i < packetCount; i += 1) {
      const frac = i / packetCount;
      dummy.position.set(
        Math.sin(frac * Math.PI * 4) * 0.28,
        0.15 + frac * 1.15,
        Math.cos(frac * Math.PI * 4) * 0.28
      );
      dummy.scale.setScalar(0.036);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (deviceRef.current?.rotation && deviceRef.current?.position) {
      deviceRef.current.rotation.y = Math.sin(t * 0.8) * 0.18;
      deviceRef.current.position.y = Math.sin(t * 1.3) * 0.05;
    }
    if (pulseRing1Ref.current?.scale && pulseRing1Ref.current?.material) {
      const p1 = (t * 0.7) % 1;
      pulseRing1Ref.current.scale.setScalar(0.55 + p1 * 1.1);
      pulseRing1Ref.current.material.opacity = (1 - p1) * 0.8;
    }
    if (pulseRing2Ref.current?.scale && pulseRing2Ref.current?.material) {
      const p2 = (t * 0.7 + 0.5) % 1;
      pulseRing2Ref.current.scale.setScalar(0.55 + p2 * 1.1);
      pulseRing2Ref.current.material.opacity = (1 - p2) * 0.8;
    }

    const inst = packetsRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < packetCount; i += 1) {
        const frac = (t * 0.48 + i / packetCount) % 1;
        const theta = frac * Math.PI * 4 + i;
        dummy.position.set(
          Math.sin(theta) * (0.35 * (1 - frac * 0.4)),
          0.1 + frac * 1.15,
          Math.cos(theta) * (0.35 * (1 - frac * 0.4))
        );
        dummy.scale.setScalar(0.036);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      {/* Handheld EMPAQ mobile client node */}
      <group ref={deviceRef} rotation={[-0.28, 0.15, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 1.68, 0.09]} />
          <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Display panel */}
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.8, 1.52]} />
          <meshStandardMaterial
            color="#091120"
            emissive={accentColor}
            emissiveIntensity={0.22}
            roughness={0.15}
          />
        </mesh>
        {/* Floating UI telemetry card layers */}
        <mesh position={[0, 0.34, 0.14]}>
          <boxGeometry args={[0.66, 0.34, 0.025]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.85}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh position={[0, -0.18, 0.11]}>
          <boxGeometry args={[0.66, 0.52, 0.02]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.cloudIndigo}
            emissive={TELEMETRY_PALETTE.cloudIndigo}
            emissiveIntensity={0.65}
            transparent
            opacity={0.68}
          />
        </mesh>
      </group>

      {/* Remote API gateway endpoint orb */}
      <mesh position={[0, 1.25, 0]}>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.skyMobile}
          emissive={accentColor}
          emissiveIntensity={1.4}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>

      {/* Expanding API pulse rings */}
      <mesh ref={pulseRing1Ref} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.015, 8, 48]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.75} />
      </mesh>
      <mesh ref={pulseRing2Ref} position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.015, 8, 48]} />
        <meshBasicMaterial color={TELEMETRY_PALETTE.cloudIndigo} transparent opacity={0.6} />
      </mesh>

      {/* API data packet stream (32 <= 250) */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. robotics-rover: RUVY wheeled robot chassis + sensor cones               */
/* -------------------------------------------------------------------------- */
function RoboticsRoverPreset({ accentColor, reducedMotion }) {
  const turretRef = useRef(null);
  const wheelRefs = useRef([]);
  const waypointsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const wheelPositions = useMemo(
    () => [
      [-0.64, -0.25, 0.62],
      [0.64, -0.25, 0.62],
      [-0.64, -0.25, -0.62],
      [0.64, -0.25, -0.62],
    ],
    []
  );

  const slamWaypoints = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const angle = (i / 42) * Math.PI * 1.4 - Math.PI * 0.7;
        const dist = 1.05 + (i % 4) * 0.24;
        return {
          x: Math.sin(angle) * dist,
          z: 0.4 + Math.cos(angle) * dist,
        };
      }),
    []
  );

  useEffect(() => {
    const inst = waypointsRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    slamWaypoints.forEach((pt, idx) => {
      dummy.position.set(pt.x, -0.44, pt.z);
      dummy.scale.setScalar(0.032);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [slamWaypoints, dummy]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (turretRef.current?.rotation) {
      turretRef.current.rotation.y = Math.sin(t * 1.2) * 0.45;
    }
    for (const wheel of wheelRefs.current) {
      if (wheel?.rotation) wheel.rotation.x += delta * 1.6;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Main RUVY armored rover chassis */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.05, 0.24, 1.48]} />
        <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.82} roughness={0.25} />
      </mesh>
      {/* Top compute & telemetry deck */}
      <mesh position={[0, 0.14, -0.12]}>
        <boxGeometry args={[0.74, 0.14, 0.88]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Accent status bar */}
      <mesh position={[0, 0.08, 0.74]}>
        <boxGeometry args={[0.85, 0.04, 0.04]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
      </mesh>

      {/* 4 wheeled suspension assemblies */}
      {wheelPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.24, 0.24, 0.16, 16]} />
            <meshStandardMaterial color="#0B1220" metalness={0.5} roughness={0.55} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.17, 0.015, 8, 24]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}

      {/* Sensor mast + rotating LiDAR/vision head + FOV sensor cones */}
      <mesh position={[0, 0.42, 0.2]}>
        <cylinderGeometry args={[0.04, 0.05, 0.48, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>
      <group ref={turretRef} position={[0, 0.68, 0.2]}>
        <mesh>
          <boxGeometry args={[0.38, 0.14, 0.2]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.surface}
            emissive={accentColor}
            emissiveIntensity={0.6}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        {/* Dual stereo camera lenses */}
        <mesh position={[-0.1, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
        <mesh position={[0.1, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {/* Volumetric sensor FOV cone */}
        <mesh position={[0, -0.25, 0.92]} rotation={[-Math.PI * 0.42, 0, 0]}>
          <coneGeometry args={[0.72, 1.55, 24, 1, true]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Secondary front ultrasonic sensor cone */}
      <mesh position={[0, -0.1, 1.28]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.42, 1.05, 16, 1, true]} />
        <meshBasicMaterial
          color={TELEMETRY_PALETTE.iotEmerald}
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* SLAM ground waypoint markers (42 <= 250) */}
      <instancedMesh ref={waypointsRef} args={[undefined, undefined, slamWaypoints.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.8} />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. service-ticket: YIA Care digital ticket queue & status workflow tower   */
/* -------------------------------------------------------------------------- */
function ServiceTicketPreset({ accentColor, reducedMotion }) {
  const tierRefs = useRef([]);
  const resolvedBeaconRef = useRef(null);
  const capsulesRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stages = useMemo(
    () => [
      { id: 'ticket_sequences', y: -0.42, radius: 1.05, color: TELEMETRY_PALETTE.skyMobile },
      { id: 'history', y: 0.16, radius: 0.85, color: TELEMETRY_PALETTE.telemetryAmber },
      { id: 'resolved', y: 0.74, radius: 0.65, color: TELEMETRY_PALETTE.iotEmerald },
    ],
    []
  );

  // 36 ticket flow capsules gliding up the helical ticket_sequences -> history -> resolved path (36 <= 250)
  const capsuleCount = 36;

  useEffect(() => {
    const inst = capsulesRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    for (let i = 0; i < capsuleCount; i += 1) {
      const frac = i / capsuleCount;
      const angle = frac * Math.PI * 4;
      const radius = 1.05 - frac * 0.42;
      const y = -0.45 + frac * 1.25;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.rotation.set(0, -angle, Math.PI * 0.15);
      dummy.scale.set(0.065, 0.11, 0.035);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    tierRefs.current.forEach((tier, idx) => {
      if (tier?.rotation) {
        tier.rotation.z += delta * (0.45 + idx * 0.2) * (idx % 2 === 0 ? 1 : -1);
      }
    });

    if (resolvedBeaconRef.current?.rotation && resolvedBeaconRef.current?.position) {
      resolvedBeaconRef.current.rotation.y += delta * 1.1;
      resolvedBeaconRef.current.position.y = 1.14 + Math.sin(t * 2.1) * 0.05;
    }

    const inst = capsulesRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < capsuleCount; i += 1) {
        const frac = (t * 0.22 + i / capsuleCount) % 1;
        const angle = frac * Math.PI * 4 + t * 0.4;
        const radius = 1.05 - frac * 0.42;
        const y = -0.45 + frac * 1.25;
        dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        dummy.rotation.set(0, -angle, Math.PI * 0.15);
        dummy.scale.set(0.065, 0.11, 0.035);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.08, 0]}>
      {/* Central digital ticket sequencer spire */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.14, 0.24, 1.56, 8]} />
        <meshStandardMaterial color={TELEMETRY_PALETTE.surface} metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.17, 0.27, 1.54, 8]} />
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.28} />
      </mesh>

      {/* 3 workflow tiers: ticket_sequences -> history -> resolved */}
      {stages.map((stage, idx) => (
        <group key={stage.id} position={[0, stage.y, 0]}>
          <mesh
            ref={(el) => {
              tierRefs.current[idx] = el;
            }}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[stage.radius, 0.018, 10, 56]} />
            <meshStandardMaterial
              color={stage.color}
              emissive={stage.color}
              emissiveIntensity={1.2}
              transparent
              opacity={0.85}
            />
          </mesh>
          {/* Stage anchor capsules around each tier ring */}
          {[0, 1, 2].map((slot) => {
            const a = (slot / 3) * Math.PI * 2 + idx * 0.55;
            return (
              <mesh
                key={slot}
                position={[Math.cos(a) * stage.radius, 0, Math.sin(a) * stage.radius]}
              >
                <capsuleGeometry args={[0.055, 0.11, 4, 8]} />
                <meshStandardMaterial
                  color={TELEMETRY_PALETTE.surface}
                  emissive={stage.color}
                  emissiveIntensity={1.35}
                  metalness={0.6}
                  roughness={0.22}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Vertical status progression rails */}
      {[0, 1, 2].map((railIdx) => {
        const theta = (railIdx / 3) * Math.PI * 2;
        return (
          <Line
            key={railIdx}
            points={[
              [Math.cos(theta) * 1.05, -0.42, Math.sin(theta) * 1.05],
              [Math.cos(theta + 0.55) * 0.85, 0.16, Math.sin(theta + 0.55) * 0.85],
              [Math.cos(theta + 1.1) * 0.65, 0.74, Math.sin(theta + 1.1) * 0.65],
            ]}
            color={accentColor}
            lineWidth={1.1}
            transparent
            opacity={0.42}
          />
        );
      })}

      {/* Resolved state crystal beacon */}
      <mesh ref={resolvedBeaconRef} position={[0, 1.14, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={TELEMETRY_PALETTE.surface}
          emissive={TELEMETRY_PALETTE.iotEmerald}
          emissiveIntensity={1.6}
          metalness={0.7}
          roughness={0.18}
        />
      </mesh>

      {/* Ticket queue flow capsules (36 <= 250) */}
      <instancedMesh ref={capsulesRef} args={[undefined, undefined, capsuleCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.15}
          transparent
          opacity={0.85}
        />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. perimeter-security: Nawasena 3-node AVSEC perimeter & security radar    */
/* -------------------------------------------------------------------------- */
function PerimeterSecurityPreset({ accentColor, reducedMotion }) {
  const radarSweepRef = useRef(null);
  const commandCoreRef = useRef(null);
  const patrolRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const perimeterNodes = useMemo(() => {
    const specs = [
      { id: 'portal-sso', color: TELEMETRY_PALETTE.aiCyan, angle: -Math.PI * 0.5 },
      { id: 'aprs-perimeter', color: TELEMETRY_PALETTE.telemetryAmber, angle: Math.PI / 6 },
      { id: 'e-logbook', color: TELEMETRY_PALETTE.iotEmerald, angle: (5 * Math.PI) / 6 },
    ];
    const radius = 1.42;
    return specs.map((spec) => ({
      ...spec,
      pos: [Math.cos(spec.angle) * radius, -0.05, Math.sin(spec.angle) * radius],
    }));
  }, []);

  const perimeterPolygonPoints = useMemo(
    () => [
      [perimeterNodes[0].pos[0], -0.32, perimeterNodes[0].pos[2]],
      [perimeterNodes[1].pos[0], -0.32, perimeterNodes[1].pos[2]],
      [perimeterNodes[2].pos[0], -0.32, perimeterNodes[2].pos[2]],
      [perimeterNodes[0].pos[0], -0.32, perimeterNodes[0].pos[2]],
    ],
    [perimeterNodes]
  );

  // 30 patrol markers cycling smoothly along the 3-node polygonal perimeter (30 <= 250)
  const patrolCount = 30;

  useEffect(() => {
    const inst = patrolRef.current;
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    for (let i = 0; i < patrolCount; i += 1) {
      const progress = (i / patrolCount) * 3;
      const segIdx = Math.floor(progress) % 3;
      const localT = progress - Math.floor(progress);
      const a = perimeterNodes[segIdx].pos;
      const b = perimeterNodes[(segIdx + 1) % 3].pos;
      dummy.position.set(
        THREE.MathUtils.lerp(a[0], b[0], localT),
        -0.28,
        THREE.MathUtils.lerp(a[2], b[2], localT)
      );
      dummy.scale.setScalar(0.042);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, [perimeterNodes, dummy]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    if (radarSweepRef.current?.rotation) {
      radarSweepRef.current.rotation.z -= delta * 1.1;
    }
    if (commandCoreRef.current?.rotation) {
      commandCoreRef.current.rotation.y += delta * 0.65;
    }

    const inst = patrolRef.current;
    if (inst && typeof inst.setMatrixAt === 'function') {
      for (let i = 0; i < patrolCount; i += 1) {
        const progress = ((elapsed * 0.45 + (i / patrolCount) * 3) % 3 + 3) % 3;
        const segIdx = Math.floor(progress) % 3;
        const localT = progress - Math.floor(progress);
        const a = perimeterNodes[segIdx].pos;
        const b = perimeterNodes[(segIdx + 1) % 3].pos;
        dummy.position.set(
          THREE.MathUtils.lerp(a[0], b[0], localT),
          -0.28 + Math.sin(elapsed * 2.5 + i) * 0.015,
          THREE.MathUtils.lerp(a[2], b[2], localT)
        );
        dummy.scale.setScalar(0.042);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Closed polygonal airport security perimeter boundary */}
      <Line
        points={perimeterPolygonPoints}
        color={accentColor}
        lineWidth={2.0}
        transparent
        opacity={0.85}
      />
      <Line
        points={perimeterPolygonPoints.map(([x, , z]) => [x, 0.28, z])}
        color={TELEMETRY_PALETTE.iotEmerald}
        lineWidth={1.0}
        transparent
        opacity={0.38}
      />

      {/* Internal AVSEC radar coverage ring & sweep sector */}
      <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.38, 0.014, 8, 64]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.85}
          transparent
          opacity={0.55}
        />
      </mesh>
      <mesh ref={radarSweepRef} position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.36, 32, 0, Math.PI * 0.42]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Central AVSEC command core & security dome */}
      <group position={[0, 0.08, 0]}>
        <mesh ref={commandCoreRef}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial
            color={TELEMETRY_PALETTE.surface}
            emissive={accentColor}
            emissiveIntensity={1.35}
            metalness={0.82}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.45, 0]} />
          <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.42} />
        </mesh>
      </group>

      {/* 3 AVSEC ecosystem outposts: Portal SSO, APRS Perimeter, e-Logbook */}
      {perimeterNodes.map((node) => (
        <group key={node.id}>
          <Line
            points={[
              [0, 0.08, 0],
              [node.pos[0], 0.14, node.pos[2]],
            ]}
            color={node.color}
            lineWidth={1.3}
            transparent
            opacity={0.55}
          />
          <group position={node.pos}>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.14, 0.2, 0.56, 6]} />
              <meshStandardMaterial
                color={TELEMETRY_PALETTE.surface}
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial
                color={TELEMETRY_PALETTE.surface}
                emissive={node.color}
                emissiveIntensity={1.45}
                metalness={0.65}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.32, 0.012, 8, 32]} />
              <meshBasicMaterial color={node.color} transparent opacity={0.72} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Patrol telemetry drones cycling along perimeter lines (30 <= 250) */}
      <instancedMesh ref={patrolRef} args={[undefined, undefined, patrolCount]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.4}
        />
      </instancedMesh>
    </group>
  );
}

const PRESET_RENDERERS = {
  'airport-radar': AirportRadarPreset,
  'cv-pothole': CvPotholePreset,
  'cloud-mesh': CloudMeshPreset,
  'iot-sensor': IotSensorPreset,
  'mobile-node': MobileNodePreset,
  'robotics-rover': RoboticsRoverPreset,
  'service-ticket': ServiceTicketPreset,
  'perimeter-security': PerimeterSecurityPreset,
};

/**
 * Interactive 3D engineering diorama showcase supporting 8 procedural presets
 * with strict WebGL resource disposal on preset change and unmount.
 */
export function DomainShowcase3D({
  preset = 'cv-pothole',
  accentColor = TELEMETRY_PALETTE.aiCyan,
  reducedMotion = false,
}) {
  const activePreset = normalizePreset(preset);
  const presetGroupRef = useRef(null);

  const floorGridMaterial = useMemo(
    () =>
      createHolographicGridMaterial({
        color: accentColor,
        secondaryColor: TELEMETRY_PALETTE.cloudIndigo,
        opacity: 0.34,
        gridScale: 18,
        scanSpeed: 0.85,
        pulseIntensity: 0.42,
        reducedMotion,
      }),
    []
  );

  useEffect(() => {
    floorGridMaterial.uniforms.uColor.value.set(accentColor);
  }, [accentColor, floorGridMaterial]);

  useEffect(() => {
    floorGridMaterial.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
  }, [reducedMotion, floorGridMaterial]);

  useEffect(() => {
    return () => {
      floorGridMaterial.dispose();
    };
  }, [floorGridMaterial]);

  // Dispose geometries & materials whenever preset switches or component unmounts.
  useEffect(() => {
    const groupNode = presetGroupRef.current;
    return () => {
      disposeObject3DResources(groupNode);
    };
  }, [activePreset]);

  useFrame((state) => {
    floorGridMaterial.uniforms.uTime.value = state.clock.elapsedTime;
  });

  const ActivePresetComponent = PRESET_RENDERERS[activePreset];

  return (
    <group>
      {/* Calibrated 3-point + hemisphere rim-lighting (Obsidian Cyber-Telemetry) */}
      <hemisphereLight args={[TELEMETRY_PALETTE.skyMobile, TELEMETRY_PALETTE.base, 0.68]} />
      <ambientLight intensity={0.28} color={TELEMETRY_PALETTE.surface} />
      <pointLight position={[3.6, 3.8, 3.8]} intensity={34} color={accentColor} distance={18} decay={2} />
      <pointLight
        position={[-3.8, -1.4, 2.8]}
        intensity={18}
        color={TELEMETRY_PALETTE.cloudIndigo}
        distance={16}
        decay={2}
      />
      <directionalLight
        position={[-2.4, 4.4, -4.2]}
        intensity={1.25}
        color={TELEMETRY_PALETTE.telemetryAmber}
      />
      <directionalLight position={[2.0, 4.5, -3.0]} intensity={0.9} color="#E2E8F0" />

      {/* Light interactive orbit controls */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.75}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.72}
      />

      {/* Active procedural 3D preset */}
      <group key={activePreset} ref={presetGroupRef}>
        <ActivePresetComponent accentColor={accentColor} reducedMotion={reducedMotion} />
      </group>

      {/* Shared holographic floor */}
      <mesh position={[0, -0.68, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorGridMaterial}>
        <planeGeometry args={[5.5, 5.5]} />
      </mesh>
    </group>
  );
}

export default DomainShowcase3D;
