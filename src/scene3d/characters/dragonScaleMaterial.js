import * as THREE from 'three';

/**
 * Iridescent 3-tone Eastern Ice Dragon Scale shader (Sapphire · Turquoise · Amethyst-Violet).
 * Renders crisp staggered overlapping shield scales via UV-space normal perturbation,
 * dark crevice occlusion, view-angle iridescent color shift, and glowing bioluminescent
 * violet-cyan crystal tips (for antlers, dorsal fins, claws, and mane).
 * Compatible with bossRig uniforms: accent, strength, flash, exposure, awakening, uTime.
 */
export function createDragonScaleMaterial(accentHex = 0x5eeeff, secondaryHex = 0x9b5de5, strength = 1.22) {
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

      // Crisp staggered overlapping Oriental dragon shield-scale profile.
      vec3 dragonScale(vec2 uv) {
        vec2 p = vec2(uv.x * 18.0, uv.y * 46.0);
        float row = floor(p.y);
        p.x += mod(row, 2.0) * 0.5;
        vec2 f = fract(p) - vec2(0.5, 0.5);
        float dist = length(vec2(f.x * 1.18, f.y * 0.94 + 0.08));
        float edge = 1.0 - smoothstep(0.34, 0.52, dist);
        float lip = smoothstep(0.26, 0.43, dist) * (1.0 - smoothstep(0.43, 0.53, dist));
        float dome = clamp(1.0 - dist * 1.65, 0.0, 1.0);
        return vec3(edge, lip, dome);
      }

      void main() {
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L1 = normalize(vec3(0.48, 0.82, 0.55));
        vec3 L2 = normalize(vec3(-0.72, 0.28, -0.52));

        // Mask scales off luminous crystal parts (antlers, fins, claws, eyes, pearl).
        float scaleMask = clamp(1.0 - smoothstep(0.38, 0.78, vEnergy), 0.0, 1.0);
        vec3 sc = dragonScale(vUv);
        float sx = dragonScale(vUv + vec2(0.004, 0.0)).z - sc.z;
        float sy = dragonScale(vUv + vec2(0.0, 0.002)).z - sc.z;
        vec3 upRef = abs(N.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upRef, N));
        vec3 B = normalize(cross(N, T));
        vec3 bumpN = normalize(N - (T * sx + B * sy) * 4.4 * scaleMask);

        float wrap1 = clamp((dot(bumpN, L1) + 0.4) / 1.4, 0.0, 1.0);
        float wrap2 = clamp((dot(bumpN, L2) + 0.35) / 1.35, 0.0, 1.0);
        float ndh = max(dot(bumpN, normalize(L1 + V)), 0.0);
        float specSharp = pow(ndh, 42.0) * (0.4 + 1.05 * sc.y) * scaleMask;
        float specBroad = pow(ndh, 14.0) * 0.2;

        float ndv = clamp(dot(bumpN, V), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.35);
        float sharpRim = pow(1.0 - ndv, 4.2);

        // Iridescent 3-tone shift: Turquoise center -> Sapphire mid -> Amethyst-Violet flank!
        float irid = clamp(0.5 + 0.5 * sin(vWorldPos.y * 1.45 - vWorldPos.x * 0.9 + (1.0 - ndv) * 2.2), 0.0, 1.0);
        vec3 sapphire = vec3(0.08, 0.24, 0.54);
        vec3 turquoise = vec3(0.14, 0.72, 0.84);
        vec3 amethyst = vec3(0.56, 0.28, 0.88);
        vec3 iridTint = mix(mix(sapphire, turquoise, smoothstep(0.0, 0.6, irid)), amethyst, smoothstep(0.45, 1.0, irid));

        // Deep crevice occlusion between overlapping dragon scale rows.
        float ao = mix(1.0, mix(0.4, 1.12, sc.x), scaleMask);
        vec3 baseColor = mix(vPaint, iridTint, 0.42 * scaleMask) * ao;
        vec3 color = baseColor * (0.36 + 0.74 * wrap1 + 0.28 * wrap2);

        // Luminous iridescent edge along EVERY individual scale lip.
        vec3 lipColor = mix(turquoise, amethyst, smoothstep(0.2, 0.85, rim + irid * 0.35));
        color += lipColor * sc.y * scaleMask * (0.28 + 0.32 * wrap1 + 0.45 * awakening);

        // Specular sparkle on wet icy dragon scales.
        color += mix(accent, vec3(0.95, 0.98, 1.0), 0.62) * (specSharp * 0.68 + specBroad * 0.24);

        // Soft pulsing bioluminescent frost veins along spine & flanks.
        float flow = 0.5 + 0.5 * sin(vUv.y * 13.0 - uTime * 3.1 + vWorldPos.x * 0.8);
        float vein = smoothstep(0.56, 0.97, flow) * sc.y * scaleMask;
        color += mix(accent, amethyst, 0.45) * vein * (0.28 + 0.55 * awakening);

        // Aurora violet-cyan translucent rim halo.
        vec3 rimHue = mix(secondary, accent, 0.5 + 0.5 * sin(vWorldPos.y * 2.0 - uTime * 1.4));
        color += rimHue * (rim * 0.42 + sharpRim * 0.62) * (0.88 + 0.48 * awakening);

        // Glowing translucent crystal surfaces (antlers, dorsal fins, claws, eyes, dragon pearl).
        vec3 crystalGlow = mix(vPaint, mix(accent, vec3(0.96, 0.95, 1.0), 0.35), 0.44);
        color = mix(color, crystalGlow * (1.02 + 0.24 * strength), clamp(vEnergy * 0.78, 0.0, 0.94));
        color += vec3(0.42, 0.16, 0.12) * flash;

        gl_FragColor = vec4(color * exposure, 1.0);
      }
    `
  });
}
