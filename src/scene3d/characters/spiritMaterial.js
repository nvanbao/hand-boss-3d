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
    uniforms: {
      accent: { value: new THREE.Color(accentHex) },
      secondary: { value: new THREE.Color(secondaryHex) },
      uTime: { value: 0 },
      strength: { value: strength },
      exposure: { value: 1.0 }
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

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L1 = normalize(vec3(0.42, 0.78, 0.46));
        vec3 L2 = normalize(vec3(-0.68, 0.32, -0.66));

        // Soft velvety wrap diffuse (no harsh plastic terminator).
        float wrap1 = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
        float wrap2 = clamp((dot(N, L2) + 0.48) / 1.48, 0.0, 1.0);
        float hemi = 0.5 + 0.5 * N.y;

        // Subtle subsurface scatter along lit silhouettes.
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnelSoft = pow(1.0 - ndv, 2.1);
        float fresnelEdge = pow(1.0 - ndv, 4.0);

        // Soft velvet sheen instead of mirror/plastic specular point.
        float velvet = pow(clamp(1.0 - ndv, 0.0, 1.0), 3.0) * (0.28 + 0.32 * wrap1);

        // Flowing celestial energy bands drifting smoothly toward tail/feather tips.
        float waveA = 0.5 + 0.5 * sin(vUv.y * 12.0 - uTime * 3.1 + vUv.x * 6.28318);
        float waveB = 0.5 + 0.5 * sin(vUv.y * 22.0 - uTime * 5.2 - vWorldPos.y * 1.1);
        float flow = smoothstep(0.55, 0.98, waveA * 0.65 + waveB * 0.35);

        vec3 baseShade = mix(vec3(0.08, 0.11, 0.24), vPaint, 0.74 + 0.26 * wrap1);
        vec3 lit = baseShade * (0.48 + 0.56 * wrap1 + 0.22 * hemi);
        lit += secondary * wrap2 * 0.16;

        // Ethereal dual-tone rim aura.
        vec3 rimColor = mix(secondary, accent, 0.55 + 0.45 * sin(vUv.y * 4.0 - uTime * 1.6));
        lit += rimColor * (fresnelSoft * 0.42 + fresnelEdge * 0.75 + velvet * 0.22) * (0.72 + 0.28 * strength);

        // Inner spirit luminescence driven by vertex energy gradient (tips, eyes, runes, halos).
        float glowBoost = vEnergy * (0.78 + 0.44 * flow) * (0.75 + 0.35 * strength);
        vec3 coreGlow = mix(vPaint, mix(accent, vec3(0.95, 0.99, 1.0), 0.42), 0.68);
        lit = mix(lit, coreGlow * 1.15, clamp(vEnergy * 0.68, 0.0, 0.92));
        lit += rimColor * glowBoost * 0.52;

        // Gentle atmospheric sparkle along flowing energy veins.
        lit += accent * flow * vEnergy * 0.28 * strength;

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
