import * as THREE from 'three';

/**
 * High-contrast Anime Susanoo Chakra-Armor Shader (zero milky peach washout!).
 * - Deep obsidian-crimson solid interior core so every samurai plate, rib & Tengu mask plane reads sharp & sculpted.
 * - Razor-thin incandescent ruby-vermilion Fresnel chakra rim (pow 3.2) outlining armor silhouettes only.
 * - Rising anime chakra flame lines & dark metallic lacquer highlights for true Naruto Perfect Susanoo presence.
 */
export function createSusanooMaterial(options = {}) {
  const {
    coreHex = 0x100208,
    chakraHex = 0xc91224,
    rimHex = 0xff4c18,
    strength = 1.4,
    finish = 1, // 0: exposed chakra ribs, 1: samurai armor plates, 2: wing/flame chakra plume
    waveAmp = 0.0,
    waveFreq = 3.2,
    waveSpeed = 4.6,
    phaseOffset = 0.0,
    waveByDistance = 0.0,
    waveScale = 3.0,
    flutterAxis = [0.85, 0.45, 0.42]
  } = options;

  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: false,
    defines: {},
    uniforms: {
      accent: { value: new THREE.Color(chakraHex) },
      secondary: { value: new THREE.Color(rimHex) },
      uCore: { value: new THREE.Color(coreHex) },
      uTime: { value: 0 },
      strength: { value: strength },
      exposure: { value: 1.0 },
      awakening: { value: 0.0 },
      flash: { value: 0.0 },
      uFinish: { value: finish },
      uWaveAmp: { value: waveAmp },
      uWaveFreq: { value: waveFreq },
      uWaveSpeed: { value: waveSpeed },
      uPhase: { value: phaseOffset },
      uMotion: { value: 0.0 },
      uWaveByDist: { value: waveByDistance },
      uWaveScale: { value: waveScale },
      uFlutterAxis: { value: new THREE.Vector3(flutterAxis[0], flutterAxis[1], flutterAxis[2]) }
    },
    vertexShader: /* glsl */ `
      attribute vec3 paint;
      attribute float energy;

      uniform float uTime;
      uniform float uWaveAmp;
      uniform float uWaveFreq;
      uniform float uWaveSpeed;
      uniform float uPhase;
      uniform float uMotion;
      uniform float uWaveByDist;
      uniform float uWaveScale;
      uniform vec3 uFlutterAxis;

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;

      void main() {
        vPaint = paint;
        vEnergy = energy;
        vUv = uv;
        vLocalPos = position;

        vec3 pos = position;
        vec3 norm = normal;
        float span = mix(clamp(uv.y, 0.0, 1.0), clamp(length(position) / max(0.25, uWaveScale), 0.0, 1.0), uWaveByDist);
        float flex = pow(span, 1.45);

        if (uWaveAmp > 0.0001) {
          float spd = 1.0 + uMotion * 0.55;
          float amp = uWaveAmp * (1.0 + uMotion * 0.72) * flex;
          float ph = span * uWaveFreq - uTime * uWaveSpeed * spd + uPhase;
          float w1 = sin(ph);
          float w2 = cos(ph * 1.8 + uv.x * 3.14159) * 0.34;
          pos += vec3(
            uFlutterAxis.x * (w1 + w2) * amp,
            uFlutterAxis.y * abs(sin(ph * 1.2)) * amp * 0.78,
            uFlutterAxis.z * cos(ph * 0.92) * amp
          );
          float slope = cos(ph) * amp * 0.42;
          norm = normalize(norm + vec3(-uFlutterAxis.x * slope, 0.0, -uFlutterAxis.z * slope * 0.5));
        }

        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * norm);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 accent;
      uniform vec3 secondary;
      uniform vec3 uCore;
      uniform float uTime;
      uniform float strength;
      uniform float exposure;
      uniform float awakening;
      uniform float flash;
      uniform float uFinish;
      uniform float uMotion;

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 key = normalize(vec3(-0.52, 0.84, 0.58));
        vec3 H = normalize(key + V);

        float ndv = clamp(dot(N, V), 0.0, 1.0);
        // Tight sharp Fresnel -> razor chakra outline, dark solid samurai armor face!
        float fresnel = pow(1.0 - ndv, 3.15);
        float edgeHot = pow(1.0 - ndv, 5.2);
        float ndl = smoothstep(-0.22, 0.95, dot(N, key));
        float ao = mix(0.24, 1.0, smoothstep(-0.8, 0.62, N.y));

        // Vertical rising chakra flame wisps flowing along silhouette edges only.
        float f1 = sin(vWorldPos.y * 5.0 - uTime * 6.8 + sin(vWorldPos.x * 4.2 + vWorldPos.z * 3.8) * 1.4);
        float f2 = sin(vWorldPos.y * 9.8 - uTime * 10.6 - vWorldPos.x * 5.8);
        float flameFlow = smoothstep(-0.15, 0.92, f1 * 0.65 + f2 * 0.35);

        // Deep ruby-obsidian lacquer plate lighting (NO peach washout!).
        vec3 plateBase = mix(uCore, vPaint, 0.72) * (0.14 + 0.82 * ndl) * ao;
        vec3 specTint = mix(accent, secondary, 0.45);
        float spec = pow(max(dot(N, H), 0.0), 68.0);

        vec3 col = plateBase;
        if (vEnergy < -0.5) {
          // Dark crimson chakra-bat wing membrane with glowing ember veins (solid sculpted look!)
          float u = min(vUv.x, 1.0 - vUv.x);
          float v = vUv.y;
          float rib = sin(3.14159 * vUv.x);
          float veinWave = abs(sin(18.0 * (v - 0.35 * u) + 1.5 * sin(5.0 * u + v * 4.0)));
          float vein = (1.0 - smoothstep(0.0, 0.14 + fwidth(veinWave), veinWave)) * (1.0 - smoothstep(0.05, 0.55, u));
          col = mix(vec3(0.045, 0.004, 0.012), accent * 0.42, 0.25 + 0.55 * v * v) * (0.35 + 0.65 * rib);
          col += secondary * (vein * 0.32 + smoothstep(0.76, 1.0, v) * 0.42 + flameFlow * v * 0.14);
        } else if (uFinish > 1.5) {
          // Flame plumes / chakra hair wisps: dark cherry base -> crisp vermilion-gold rim
          col = mix(plateBase * 0.85, accent * 0.82, clamp(0.18 + vUv.y * 0.45 + fresnel * 0.52, 0.0, 0.9));
          col += secondary * (edgeHot * 0.95 + vUv.y * vUv.y * flameFlow * 0.34);
        } else if (uFinish < 0.5) {
          // Glowing exposed Susanoo ribcage (rich ruby crimson, NOT hot-dog peach!)
          col = mix(vec3(0.08, 0.006, 0.016), accent * 0.78, 0.26 + 0.62 * fresnel);
          col += secondary * (pow(1.0 - ndv, 2.8) * 0.68 + flameFlow * 0.18);
        } else {
          // Solid layered Samurai Tengu Armor (Sode shields, Kusazuri skirt, Kabuto mask)
          // Subtle horizontal armor lamellae seam (very restrained — zero ladder stripes!)
          float band = smoothstep(0.88, 0.98, sin(vLocalPos.y * 24.0));
          col += accent * fresnel * (0.95 + 0.28 * flameFlow);
          col += secondary * (edgeHot * 0.8 + spec * 0.46);
          col += mix(accent, secondary, 0.3) * band * (0.04 + 0.1 * fresnel);
          // Crisp golden/vermilion energy strictly on marked trim vertices (eyes, blade edge, Magatama)
          float eMask = smoothstep(0.32, 0.95, vEnergy);
          vec3 edgeGlow = mix(accent, secondary, smoothstep(0.55, 1.0, vEnergy));
          col = mix(col, edgeGlow * (0.85 + 0.25 * strength), eMask * 0.78);
        }

        if (vEnergy >= 0.0 && uFinish != 1.0) {
          float eMask = smoothstep(0.38, 0.98, vEnergy);
          col = mix(col, mix(accent, secondary, 0.55) * 1.15, eMask * 0.72);
        }

        col += accent * flameFlow * (0.08 + 0.14 * uMotion + 0.12 * awakening) * fresnel;
        col *= exposure;
        col += flash * vec3(0.45, 0.18, 0.08);
        col = max(col, vec3(0.0));
        gl_FragColor = vec4(col / (1.0 + 0.16 * col), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
