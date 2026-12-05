import * as THREE from 'three';

/**
 * Shared "Obsidian Cyber-Telemetry Lab" color palette tokens.
 */
export const TELEMETRY_PALETTE = Object.freeze({
  base: '#060913',
  surface: '#0D1324',
  aiCyan: '#22D3EE',
  cloudIndigo: '#6366F1',
  iotEmerald: '#10B981',
  telemetryAmber: '#F59E0B',
  skyMobile: '#38BDF8',
});

/**
 * Lightweight GLSL vertex shader for holographic telemetry planes and grids.
 */
export const HOLOGRAPHIC_GRID_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/**
 * Lightweight GLSL fragment shader rendering dual-scale holographic grid lines,
 * radial falloff, and traveling telemetry scanlines with zero external textures.
 */
export const HOLOGRAPHIC_GRID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  uniform float uOpacity;
  uniform float uGridScale;
  uniform float uScanSpeed;
  uniform float uPulseIntensity;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vWorldPosition;

  float gridFactor(vec2 coord, float thickness) {
    vec2 cell = abs(fract(coord - 0.5) - 0.5);
    vec2 lines = smoothstep(thickness, 0.0, cell);
    return max(lines.x, lines.y);
  }

  void main() {
    vec2 centeredUv = vUv - 0.5;
    float radialDist = length(centeredUv) * 2.0;

    float minorGrid = gridFactor(vUv * uGridScale, 0.045);
    float majorGrid = gridFactor(vUv * (uGridScale * 0.25), 0.03);

    float motionFactor = 1.0 - step(0.5, uReducedMotion);
    float activeTime = uTime * uScanSpeed * motionFactor;

    // Sweeping concentric pulse + linear scanline
    float ringWave = sin(radialDist * 14.0 - activeTime * 2.4) * 0.5 + 0.5;
    float ringMask = smoothstep(0.72, 1.0, ringWave) * uPulseIntensity;

    float scanSweep = smoothstep(0.08, 0.0, abs(fract(vUv.y - activeTime * 0.18) - 0.5));
    float edgeFade = 1.0 - smoothstep(0.35, 1.0, radialDist);

    float lineStrength = minorGrid * 0.35 + majorGrid * 0.78;
    vec3 color = mix(uColor, uSecondaryColor, clamp(majorGrid * 0.5 + ringMask * 0.45, 0.0, 1.0));
    color += uColor * (ringMask * 0.45 + scanSweep * 0.35);

    float alpha = (lineStrength + ringMask * 0.22 + scanSweep * 0.18) * edgeFade * uOpacity;
    if (alpha < 0.005) discard;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

/**
 * Lightweight GLSL vertex shader for holographic Fresnel energy shells.
 */
export const HOLOGRAPHIC_FRESNEL_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalDir = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

/**
 * Lightweight GLSL fragment shader rendering rim Fresnel glow and subtle scanlines.
 */
export const HOLOGRAPHIC_FRESNEL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  uniform float uOpacity;
  uniform float uFresnelPower;
  uniform float uReducedMotion;

  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float viewDot = clamp(abs(dot(normalize(vNormalDir), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(1.0 - viewDot, uFresnelPower);

    float motionFactor = 1.0 - step(0.5, uReducedMotion);
    float scanPhase = vLocalPos.y * 16.0 - uTime * 3.0 * motionFactor;
    float scanlines = 0.72 + 0.28 * sin(scanPhase);

    vec3 color = mix(uSecondaryColor, uColor, fresnel);
    float alpha = clamp(fresnel * scanlines * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Creates a configured Three.js ShaderMaterial for holographic grid telemetry planes.
 */
export function createHolographicGridMaterial({
  color = TELEMETRY_PALETTE.aiCyan,
  secondaryColor = TELEMETRY_PALETTE.cloudIndigo,
  opacity = 0.55,
  gridScale = 24,
  scanSpeed = 1.0,
  pulseIntensity = 0.45,
  reducedMotion = false,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSecondaryColor: { value: new THREE.Color(secondaryColor) },
      uOpacity: { value: opacity },
      uGridScale: { value: gridScale },
      uScanSpeed: { value: scanSpeed },
      uPulseIntensity: { value: pulseIntensity },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    },
    vertexShader: HOLOGRAPHIC_GRID_VERTEX_SHADER,
    fragmentShader: HOLOGRAPHIC_GRID_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Creates a configured Three.js ShaderMaterial for Fresnel holographic shells.
 */
export function createHolographicFresnelMaterial({
  color = TELEMETRY_PALETTE.aiCyan,
  secondaryColor = TELEMETRY_PALETTE.cloudIndigo,
  opacity = 0.75,
  fresnelPower = 2.4,
  reducedMotion = false,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSecondaryColor: { value: new THREE.Color(secondaryColor) },
      uOpacity: { value: opacity },
      uFresnelPower: { value: fresnelPower },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    },
    vertexShader: HOLOGRAPHIC_FRESNEL_VERTEX_SHADER,
    fragmentShader: HOLOGRAPHIC_FRESNEL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Recursively disposes geometries and materials inside a Three.js Object3D tree.
 */
export function disposeObject3DResources(root) {
  if (!root || typeof root.traverse !== 'function') return;

  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
    }
  });
}

export default {
  TELEMETRY_PALETTE,
  HOLOGRAPHIC_GRID_VERTEX_SHADER,
  HOLOGRAPHIC_GRID_FRAGMENT_SHADER,
  HOLOGRAPHIC_FRESNEL_VERTEX_SHADER,
  HOLOGRAPHIC_FRESNEL_FRAGMENT_SHADER,
  createHolographicGridMaterial,
  createHolographicFresnelMaterial,
  disposeObject3DResources,
};
