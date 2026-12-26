import * as THREE from 'three';

/**
 * Dedicated Dark-Fantasy Obsidian & Arterial-Blood Shader for Huyết Đế (Abyss Overlord).
 * - Matte-satin forged obsidian/gunmetal alloy with deep velvet shadows (ZERO plastic shine!).
 * - Procedural Damascus/volcanic forge grain & pulsing arterial-crimson magma veins.
 * - Scalloped bat/archdemon wing membranes (energy < -0.5) laced with glowing blood veins & embers.
 * - Stays menacing dark crimson-obsidian even at full Phase-2 awakening (never washes into beige).
 */
export function createAbyssPlateMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    defines: { RELIC: 1 },
    uniforms: {
      accent: { value: new THREE.Color(0xff1e42) },
      strength: { value: 1.45 },
      exposure: { value: 1.0 },
      uTime: { value: 0 },
      awakening: { value: 0 },
      flash: { value: 0 }
    },
    vertexShader: /* glsl */ `
      attribute vec3 paint;
      attribute float energy;
      varying vec3 vPaint;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;
      varying float vEnergy;

      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalMatrix * normal;
        vViewPos = mv.xyz;
        vLocalPos = position;
        vPaint = paint;
        vUv = uv;
        vEnergy = energy;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 accent;
      uniform float strength;
      uniform float exposure;
      uniform float uTime;
      uniform float awakening;
      uniform float flash;

      varying vec3 vPaint;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;
      varying float vEnergy;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 V = normalize(-vViewPos);
        vec3 N = normalize(vNormalView);
        if (dot(N, V) < 0.0) N = -N;

        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.75);
        float razorRim = pow(1.0 - ndv, 5.0);

        vec3 keyDir = normalize(vec3(-0.56, 0.84, 0.54));
        vec3 backDir = normalize(vec3(0.78, 0.35, -0.48));
        vec3 H = normalize(keyDir + V);

        float ndl = dot(N, keyDir);
        float key = smoothstep(-0.22, 0.96, ndl);
        float ao = mix(0.24, 1.0, smoothstep(-0.82, 0.58, N.y));
        float backLight = max(0.0, dot(N, backDir));

        // Base deep obsidian-iron dark-fantasy lighting (very dark shadows -> zero plastic!)
        vec3 col = vPaint * (vec3(0.055, 0.032, 0.068) + key * vec3(0.92, 0.84, 0.88)) * ao;
        col += vPaint * vec3(0.14, 0.02, 0.05) * max(0.0, -N.y);
        col += vec3(0.28, 0.04, 0.1) * backLight * backLight * 0.65;

        if (vEnergy < -0.5) {
          // Organic dark crimson-obsidian archdemon wing membrane with forking blood veins!
          float u = min(vUv.x, 1.0 - vUv.x);
          float v = vUv.y;
          float rib = sin(3.14159 * vUv.x);
          float edgeBand = smoothstep(0.66, 1.0, v);
          float veinWave = abs(sin(20.0 * (v - 0.36 * u) + 1.8 * sin(6.0 * u + v * 4.5)));
          float vein = (1.0 - smoothstep(0.0, 0.13 + fwidth(veinWave), veinWave)) * (1.0 - smoothstep(0.04, 0.54, u));
          float pulseWave = pow(0.5 + 0.5 * cos(v * 9.0 - uTime * 3.8), 4.2);
          vec3 bloodGlow = mix(vec3(0.68, 0.04, 0.14), vec3(1.0, 0.22, 0.32), smoothstep(0.2, 0.92, v));
          col *= 0.28 + 0.72 * rib;
          col += bloodGlow * (0.42 * edgeBand + 0.36 * vein * (0.65 + 0.75 * awakening) + 0.26 * pulseWave * (0.35 + awakening));
          col += vec3(1.0, 0.42, 0.28) * smoothstep(0.94, 1.0, v) * (0.55 + 0.45 * awakening);
        } else {
          // Forged Damascus / blackened iron armor texture + molten gold trim + pulsing blood fissures
          float gilt = smoothstep(0.18, 0.48, (vPaint.r + vPaint.g * 0.65) - vPaint.b * 1.4) * smoothstep(0.25, 0.6, vPaint.g);
          float detailMask = 1.0 - smoothstep(0.002, 0.018, length(fwidth(vLocalPos)));
          float damascus = sin(vLocalPos.y * 54.0 + sin(vLocalPos.x * 38.0 + vLocalPos.z * 32.0) * 2.4);
          float micro = hash21(floor(vLocalPos.xy * 86.0 + vLocalPos.z * 42.0));
          float metalTex = 1.0 + (0.08 * damascus + 0.07 * (micro - 0.5)) * detailMask;
          col *= metalTex;

          // Tight anisotropic steel specular (narrow highlight -> real metal, NOT glossy plastic!)
          float ndh = max(dot(N, H), 0.0);
          float tightSpec = pow(ndh, 76.0);
          float broadMetal = pow(ndh, 22.0) * gilt;
          vec3 specCol = mix(vec3(0.62, 0.56, 0.74), vec3(1.0, 0.74, 0.34), gilt);
          col += specCol * (tightSpec * (0.36 + 0.52 * gilt) + broadMetal * 0.22);

          // Engraved runic blood-magma fissures running across obsidian plates
          float crack = abs(sin(vLocalPos.y * 20.0 + sin(vLocalPos.x * 16.0 - vLocalPos.z * 14.0) * 1.9 - uTime * (0.85 + 1.4 * awakening)));
          float fissure = (1.0 - smoothstep(0.0, 0.065 + fwidth(crack) * 1.4, crack)) * (1.0 - smoothstep(0.15, 0.55, vEnergy));
          vec3 crimsonVein = mix(vec3(0.86, 0.06, 0.18), accent, 0.65);
          col += crimsonVein * fissure * (0.14 + 0.58 * awakening);

          // Living incandescent eyes, chest eclipse core, scythe plasma edge & horn tips
          float pulse = 0.88 + 0.12 * sin(uTime * 4.4 - vLocalPos.y * 2.6);
          vec3 hotBlood = mix(vec3(0.95, 0.08, 0.22), vec3(1.0, 0.52, 0.24), clamp(vEnergy * 0.85 + awakening * 0.2, 0.0, 1.0));
          col = mix(col, hotBlood * (0.95 + 0.42 * strength) * pulse, clamp(vEnergy * 0.92, 0.0, 1.0));
        }

        // Menacing Blood-Moon rim backlight (stays rich crimson/ruby, NEVER washes to pale beige!)
        vec3 rimTint = mix(vec3(0.76, 0.06, 0.2), vec3(1.0, 0.26, 0.3), awakening * 0.55);
        col += rimTint * rim * (0.48 + 0.54 * awakening);
        col += vec3(1.0, 0.58, 0.46) * razorRim * (0.2 + 0.24 * awakening);

        // Upward scrolling dark-blood energy wave on Phase-2 awakening
        float surge = pow(0.5 + 0.5 * sin(vViewPos.y * 3.2 - uTime * 5.6), 9.0) * (0.12 + 0.72 * awakening);
        col += vec3(0.95, 0.12, 0.26) * surge * 0.48;

        col *= exposure;
        col += flash * vec3(0.45, 0.12, 0.1);
        col /= 1.0 + 0.28 * col;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
