import * as THREE from 'three';

/**
 * Grimdark Obsidian-Iron & Arterial-Crimson Shader for Huyết Đế (Abyss Overlord).
 * - True blackened steel armor with tight anisotropic specular & deep crevices (ZERO pink plastic glow!).
 * - Zero artificial horizontal neon stripes across chest/legs.
 * - Dark leather bat-archdemon wing membranes (energy < -0.5) laced with thin crisp arterial blood veins.
 */
export function createAbyssPlateMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    defines: { RELIC: 1 },
    uniforms: {
      accent: { value: new THREE.Color(0xc8102e) },
      strength: { value: 1.25 },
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
        float rim = pow(1.0 - ndv, 3.9);
        float razorRim = pow(1.0 - ndv, 6.2);

        vec3 keyDir = normalize(vec3(-0.56, 0.84, 0.56));
        vec3 backDir = normalize(vec3(0.75, 0.35, -0.45));
        vec3 H = normalize(keyDir + V);

        float key = smoothstep(-0.24, 0.94, dot(N, keyDir));
        float ao = mix(0.2, 1.0, smoothstep(-0.82, 0.58, N.y));
        float backLight = max(0.0, dot(N, backDir));

        // Heavy Dark-Souls blackened steel lighting with deep ink shadows.
        vec3 col = vPaint * (vec3(0.042, 0.036, 0.056) + key * vec3(0.95, 0.9, 0.94)) * ao;
        col += vec3(0.18, 0.03, 0.06) * backLight * backLight * 0.45;

        if (vEnergy < -0.5) {
          // Dark charcoal-crimson leather bat wing membrane with crisp arterial veins (NO milky pink haze!).
          float u = min(vUv.x, 1.0 - vUv.x);
          float v = vUv.y;
          float rib = sin(3.14159 * vUv.x);
          float veinWave = abs(sin(18.0 * (v - 0.36 * u) + 1.5 * sin(5.5 * u + v * 4.0)));
          float vein = (1.0 - smoothstep(0.0, 0.1 + fwidth(veinWave), veinWave)) * (1.0 - smoothstep(0.05, 0.48, u));
          float pulse = 0.72 + 0.28 * sin(v * 6.0 - uTime * 3.0);
          col *= 0.26 + 0.74 * rib;
          col += vec3(0.55, 0.04, 0.1) * (vein * 0.34 * pulse + smoothstep(0.78, 1.0, v) * 0.24);
          col += vec3(0.9, 0.12, 0.2) * smoothstep(0.94, 1.0, v) * (0.28 + 0.28 * awakening);
        } else {
          // Brushed blackened Damascus steel + antique bronze trim + micro forge pitting.
          float gilt = smoothstep(0.14, 0.42, vPaint.r + vPaint.g * 0.5 - vPaint.b * 1.4) * smoothstep(0.18, 0.5, vPaint.g);
          float detailMask = 1.0 - smoothstep(0.002, 0.018, length(fwidth(vLocalPos)));
          float grain = sin(vLocalPos.y * 62.0 + sin(vLocalPos.x * 42.0 + vLocalPos.z * 36.0) * 2.2);
          float pit = hash21(floor(vLocalPos.xy * 96.0 + vLocalPos.z * 48.0));
          col *= 1.0 + (0.075 * grain + 0.065 * (pit - 0.5)) * detailMask;

          float ndh = max(dot(N, H), 0.0);
          float tightSpec = pow(ndh, 76.0);
          float bronzeSpec = pow(ndh, 28.0) * gilt;
          vec3 specTint = mix(vec3(0.68, 0.72, 0.84), vec3(0.95, 0.68, 0.28), gilt);
          col += specTint * (tightSpec * (0.34 + 0.28 * gilt) + bronzeSpec * 0.24);

          // Glowing ruby strictly on eyes, heart core, scythe edge & horn tips (no striped chest!).
          float eMask = smoothstep(0.45, 0.98, vEnergy);
          float pulse = 0.88 + 0.12 * sin(uTime * 4.2 - vLocalPos.y * 2.4);
          vec3 hotBlood = mix(vec3(0.88, 0.06, 0.16), vec3(1.0, 0.28, 0.18), clamp(awakening * 0.35 + vEnergy * 0.4, 0.0, 1.0));
          col = mix(col, hotBlood * (0.9 + 0.28 * strength) * pulse, eMask * 0.92);
        }

        // Restrained razor crimson rim (keeps blackened armor DARK and menacing!).
        col += vec3(0.75, 0.05, 0.14) * rim * (0.42 + 0.38 * awakening);
        col += vec3(0.92, 0.32, 0.3) * razorRim * (0.18 + 0.18 * awakening);

        col *= exposure;
        col += flash * vec3(0.42, 0.1, 0.08);
        col = max(col, vec3(0.0));
        gl_FragColor = vec4(col / (1.0 + 0.16 * col), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
