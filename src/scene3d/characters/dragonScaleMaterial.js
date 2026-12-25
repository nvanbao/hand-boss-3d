import * as THREE from 'three';

/**
 * Procedural 3D-shaded overlapping Eastern Dragon Scale shader.
 * Renders crisp staggered diamond/arch scales via UV-space normal perturbation,
 * dark crevice occlusion, iridescent metallic scale rims, and glowing frost veins
 * (zero flat plastic, zero confetti dots!).
 * Compatible with bossRig uniforms: accent, strength, flash, exposure, awakening, uTime.
 */
export function createDragonScaleMaterial(accentHex = 0x62e8ff, secondaryHex = 0x1e6f8a, strength = 1.15) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: false,
    defines: {},
    uniforms: {
      accent: { value: new THREE.Color(accentHex) },
      secondary: { value: new THREE.Color(secondaryHex) },
      uTime: { value: 0 },
      strength: { value: strength },
      exposure: { value: 1.0 },
      awakening: { value: 0.0 },
      flash: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      attribute vec3 paint;
      attribute float energy;

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vPaint = paint;
        vEnergy = energy;
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 accent;
      uniform vec3 secondary;
      uniform float uTime;
      uniform float strength;
      uniform float exposure;
      uniform float awakening;
      uniform float flash;

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      // Compute staggered overlapping dragon scale tile height, rim & gradient.
      vec3 dragonScale(vec2 uv) {
        vec2 p = vec2(uv.x * 16.0, uv.y * 42.0);
        float row = floor(p.y);
        p.x += mod(row, 2.0) * 0.5;
        vec2 f = fract(p) - vec2(0.5, 0.5);
        // Arch/shield profile of an overlapping scale
        float dist = length(vec2(f.x * 1.15, f.y * 0.92 + 0.08));
        float edge = 1.0 - smoothstep(0.36, 0.54, dist);
        // Overlapping bevel lip catching the directional highlight
        float lip = smoothstep(0.28, 0.44, dist) * (1.0 - smoothstep(0.44, 0.54, dist));
        // Dark crevice between stacked scale rows
        float ridge = smoothstep(0.0, 0.35, 0.52 - dist);
        return vec3(edge, lip, ridge);
      }

      void main() {
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L1 = normalize(vec3(0.45, 0.82, 0.52));
        vec3 L2 = normalize(vec3(-0.7, 0.25, -0.58));

        // Mask scales gently off high-energy parts (eyes, gold horns, glowing fin tips).
        float scaleMask = clamp(1.0 - smoothstep(0.42, 0.82, vEnergy), 0.0, 1.0);
        vec3 sc = dragonScale(vUv);
        // Finite difference normal bump across scale boundaries for real 3D relief!
        float sx = dragonScale(vUv + vec2(0.004, 0.0)).x - sc.x;
        float sy = dragonScale(vUv + vec2(0.0, 0.002)).x - sc.x;
        vec3 upRef = abs(N.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upRef, N));
        vec3 B = normalize(cross(N, T));
        vec3 bumpN = normalize(N - (T * sx + B * sy) * 3.8 * scaleMask);

        float wrap1 = clamp((dot(bumpN, L1) + 0.36) / 1.36, 0.0, 1.0);
        float wrap2 = clamp((dot(bumpN, L2) + 0.32) / 1.32, 0.0, 1.0);
        float ndh = max(dot(bumpN, normalize(L1 + V)), 0.0);
        float specSharp = pow(ndh, 38.0) * (0.35 + 0.95 * sc.y) * scaleMask;
        float specBroad = pow(ndh, 12.0) * 0.18;

        float ndv = clamp(dot(bumpN, V), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.6);
        float sharpRim = pow(1.0 - ndv, 4.4);

        // Crevice occlusion between scales gives dramatic reptilian depth (never smooth sausage!).
        float ao = mix(1.0, mix(0.42, 1.08, sc.x), scaleMask);

        // Subtle flowing frost-energy pulse running along the spine in Phase 2 / attacks.
        float flow = 0.5 + 0.5 * sin(vUv.y * 14.0 - uTime * 3.4);
        float vein = smoothstep(0.6, 0.98, flow) * sc.y * scaleMask;

        vec3 baseColor = vPaint * ao;
        vec3 color = baseColor * (0.34 + 0.72 * wrap1 + 0.24 * wrap2);
        // Bright frosted cyan edge along EVERY individual scale lip!
        vec3 lipColor = mix(secondary, accent, 0.65);
        color += lipColor * sc.y * scaleMask * (0.24 + 0.26 * wrap1 + 0.36 * awakening);
        // Metallic reptilian specular sparkle on tilted scale faces.
        color += mix(accent, vec3(0.95, 0.99, 1.0), 0.6) * (specSharp * 0.62 + specBroad * 0.22);
        // Crisp atmospheric rim silhouette.
        color += mix(secondary, accent, 0.55) * (rim * 0.38 + sharpRim * 0.56) * (0.85 + 0.45 * awakening);
        color += accent * vein * (0.22 + 0.45 * awakening);

        // Glowing tips (eyes, claws, fin edges, blade crests, gold accents).
        vec3 glowCol = mix(vPaint, mix(accent, vec3(0.96, 1.0, 1.0), 0.38), 0.56);
        color = mix(color, glowCol * (0.98 + 0.22 * strength), clamp(vEnergy * 0.76, 0.0, 0.94));
        color += vec3(0.4, 0.16, 0.1) * flash;

        gl_FragColor = vec4(color * exposure, 1.0);
      }
    `
  });
}
