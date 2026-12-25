import * as THREE from 'three';

/**
 * Silky, velvety celestial spirit shader with wrap diffuse lighting,
 * dual-layer Fresnel rim aura, and animated flowing energy ribbons.
 * Avoids hard plastic specular hotspots completely.
 */
export function createSpiritMaterial(accentHex = 0x3ef4ff, secondaryHex = 0x9c7cff, strength = 1.6) {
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

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L1 = normalize(vec3(0.42, 0.78, 0.46));
        vec3 L2 = normalize(vec3(-0.68, 0.32, -0.66));

        // Soft velvety wrap diffuse (no harsh plastic terminator).
        float wrap1 = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
        float wrap2 = clamp((dot(N, L2) + 0.48) / 1.48, 0.0, 1.0);
        float hemi = 0.5 + 0.5 * N.y;

        // Ethereal dual-layer Fresnel rim + cosmic mirage fade (hư thực thiên hà).
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnelSoft = pow(1.0 - ndv, 2.0);
        float fresnelEdge = pow(1.0 - ndv, 3.8);
        float velvet = pow(1.0 - ndv, 2.8) * (0.3 + 0.3 * wrap1);

        // Swirling galaxy nebula ribbons flowing along world/UV space.
        float swirl = sin(vWorldPos.y * 2.6 - uTime * 1.8 + sin(vWorldPos.x * 2.2 + vWorldPos.z * 1.8) * 1.6);
        float nebula = smoothstep(-0.15, 0.92, swirl);
        float waveA = 0.5 + 0.5 * sin(vUv.y * 12.0 - uTime * 3.1 + vUv.x * 6.28318);
        float waveB = 0.5 + 0.5 * sin(vUv.y * 22.0 - uTime * 5.2 - vWorldPos.y * 1.1);
        float flow = smoothstep(0.52, 0.98, waveA * 0.65 + waveB * 0.35);

        // Subtle twinkling galaxy stardust flecks inside shadowed cosmic regions.
        vec2 starCell = floor((vWorldPos.xy + vec2(vWorldPos.z * 0.65)) * 18.0);
        float starSeed = hash21(starCell);
        float twinkle = 0.5 + 0.5 * sin(uTime * 4.5 + starSeed * 31.4);
        float star = smoothstep(0.968, 0.996, starSeed) * twinkle * (0.45 + 0.85 * fresnelSoft + 0.65 * awakening);

        // Deep cosmic recess vs luminous foreground (tạo độ nổi chìm).
        vec3 voidTint = mix(vec3(0.05, 0.06, 0.18), secondary * 0.32, nebula);
        vec3 baseShade = mix(voidTint, vPaint, 0.68 + 0.32 * wrap1);
        vec3 lit = baseShade * (0.46 + 0.58 * wrap1 + 0.24 * hemi);
        lit += secondary * wrap2 * (0.18 + 0.16 * nebula);

        // Ethereal dual-tone galaxy rim aura (gives ghostly half-real fade look).
        vec3 galaxyHue = mix(secondary, accent, 0.5 + 0.5 * sin(vUv.y * 4.2 - uTime * 1.7 + vWorldPos.x * 0.8));
        float rimBoost = 0.78 + 0.3 * strength + 0.62 * awakening;
        lit += galaxyHue * (fresnelSoft * 0.48 + fresnelEdge * 0.88 + velvet * 0.24) * rimBoost;

        // Inner spirit luminescence driven by vertex energy gradient (tips, eyes, runes, halos).
        float glowBoost = vEnergy * (0.8 + 0.46 * flow) * (0.76 + 0.36 * strength + 0.3 * awakening);
        vec3 coreGlow = mix(vPaint, mix(accent, vec3(0.96, 0.99, 1.0), 0.44), 0.7);
        lit = mix(lit, coreGlow * 1.18, clamp(vEnergy * 0.68, 0.0, 0.92));
        lit += galaxyHue * glowBoost * 0.56;

        // Twinkling stardust + nebula veil + hit flash.
        lit += mix(accent, vec3(1.0), 0.65) * star * 1.35;
        lit += accent * flow * vEnergy * 0.3 * strength;
        lit += vec3(0.42, 0.18, 0.12) * flash;

        gl_FragColor = vec4(lit * exposure, 1.0);
      }
    `
  });
}

/**
 * Translucent glowing additive halo/ring material for mythic spirit auras.
 */
export function createHaloMaterial(colorHex = 0x4ef6ff, opacity = 0.58) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      color: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      opacity: { value: opacity },
      strength: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float uTime;
      uniform float opacity;
      uniform float strength;
      varying vec2 vUv;

      void main() {
        float pulse = 0.72 + 0.28 * sin(vUv.y * 18.0 - uTime * 3.6);
        float edge = sin(vUv.x * 3.14159);
        float a = opacity * pulse * smoothstep(0.0, 0.25, edge) * clamp(strength, 0.5, 2.2);
        gl_FragColor = vec4(color * (1.2 + 0.4 * pulse), a);
      }
    `
  });
}
