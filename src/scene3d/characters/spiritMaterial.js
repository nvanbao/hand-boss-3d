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

        // Deep cosmic recess vs luminous foreground (sculpted dark-fantasy spirit contrast).
        vec3 voidTint = mix(vec3(0.025, 0.035, 0.12), secondary * 0.28, nebula);
        vec3 baseShade = mix(voidTint, vPaint, 0.56 + 0.44 * wrap1);
        vec3 lit = baseShade * (0.34 + 0.72 * wrap1 + 0.22 * hemi);
        lit += secondary * wrap2 * (0.22 + 0.20 * nebula);

        // Ethereal dual-tone galaxy rim aura + razor Fresnel edge highlight.
        vec3 galaxyHue = mix(secondary, accent, 0.5 + 0.5 * sin(vUv.y * 4.2 - uTime * 1.7 + vWorldPos.x * 0.8));
        float rimBoost = 0.92 + 0.34 * strength + 0.68 * awakening;
        lit += galaxyHue * (fresnelSoft * 0.54 + fresnelEdge * 1.08 + velvet * 0.28) * rimBoost;

        // Inner spirit luminescence driven by vertex energy gradient (tips, eyes, runes, halos).
        float glowBoost = vEnergy * (0.86 + 0.52 * flow) * (0.84 + 0.4 * strength + 0.34 * awakening);
        vec3 coreGlow = mix(vPaint, mix(accent, vec3(0.98, 0.99, 1.0), 0.5), 0.72);
        lit = mix(lit, coreGlow * 1.24, clamp(vEnergy * 0.74, 0.0, 0.94));
        lit += galaxyHue * glowBoost * 0.64;

        // Twinkling stardust + nebula veil + hit flash.
        lit += mix(accent, vec3(1.0), 0.68) * star * 1.5;
        lit += accent * flow * vEnergy * 0.34 * strength;
        lit += vec3(0.42, 0.18, 0.12) * flash;

        gl_FragColor = vec4(lit * exposure, 1.0);
      }
    `
  });
}

/**
 * Swirling luminous elemental spirit particles orbiting around Thiên Hồ / Thiên Ưng (1 draw call).
 */
export function createSpiritAuraParticles(parent, primaryHex = 0x42f6ff, secondaryHex = 0xffc864, count = 64) {
  const seeds = new Float32Array(count * 4);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    seeds[i * 4] = 0.85 + (i % 11) * 0.18;
    seeds[i * 4 + 1] = (i / count) * Math.PI * 2 + (i % 5) * 0.37;
    seeds[i * 4 + 2] = (i * 0.43) % 1;
    seeds[i * 4 + 3] = 0.65 + (i % 6) * 0.24;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));

  const uniforms = {
    uTime: { value: 0 },
    uPower: { value: 0 },
    uPrimary: { value: new THREE.Color(primaryHex) },
    uSecondary: { value: new THREE.Color(secondaryHex) }
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime, uPower;
      varying float vMix, vAlpha;
      void main() {
        float life = fract(aSeed.z + uTime * (0.28 + 0.32 * uPower) * (0.72 + 0.28 * aSeed.w));
        float angle = aSeed.y + uTime * (0.85 + 0.9 * uPower) + life * 2.6;
        float radius = aSeed.x * (0.88 + 0.34 * sin(life * 3.14159));
        vec3 pos = vec3(
          cos(angle) * radius,
          0.35 + life * 3.6,
          sin(angle) * radius - 0.15
        );
        vMix = fract(aSeed.w * 1.9 + life * 0.5);
        vAlpha = sin(life * 3.14159) * (0.65 + 0.35 * uPower);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp((22.0 * aSeed.w * (1.0 + 0.35 * uPower)) / max(1.2, -mv.z), 2.5, 22.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uPrimary, uSecondary;
      varying float vMix, vAlpha;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float d = length(c);
        if (d > 1.0) discard;
        float star = smoothstep(0.6, 0.0, abs(c.x) + abs(c.y));
        float halo = exp(-d * 2.9);
        vec3 col = mix(uPrimary, uSecondary, vMix);
        col = mix(col, vec3(1.0), star * 0.72);
        gl_FragColor = vec4(col, clamp((halo * 0.65 + star * 0.85) * vAlpha, 0.0, 0.95));
      }
    `
  });

  const pts = new THREE.Points(geo, mat);
  pts.name = 'spirit-aura-sparks';
  pts.frustumCulled = false;
  parent.add(pts);
  return {
    update(t, power = 0) {
      uniforms.uTime.value = t;
      uniforms.uPower.value = power;
    }
  };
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
