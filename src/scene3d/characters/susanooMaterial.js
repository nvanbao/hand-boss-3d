import * as THREE from 'three';

/**
 * Dedicated Naruto-Style Perfect Susanoo Chakra-Flame Shader for Viêm Thần.
 * - Creates the unmistakable anime "solidified translucent fiery chakra armor" look:
 *   deep dark volcanic-ruby inner glass core (crisp readable Tengu face, ribcage & samurai Sode plates)
 *   + blazing incandescent vermilion/orange-gold Fresnel chakra rim & rising fire turbulence!
 * - Optional GPU soft-body flame wave (waveAmp > 0) for billowing chakra hair, Tengu wings & aura cloak.
 */
export function createSusanooMaterial(options = {}) {
  const {
    coreHex = 0x2a050c,
    chakraHex = 0xff3b18,
    rimHex = 0xffb338,
    strength = 1.85,
    finish = 1, // 0: chakra bone/rib, 1: samurai chakra armor, 2: blazing flame plume/wing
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
          float amp = uWaveAmp * (1.0 + uMotion * 0.8) * flex;
          float ph = span * uWaveFreq - uTime * uWaveSpeed * spd + uPhase;
          float w1 = sin(ph);
          float w2 = cos(ph * 1.85 + uv.x * 3.14159) * 0.36;
          pos += vec3(
            uFlutterAxis.x * (w1 + w2) * amp,
            uFlutterAxis.y * abs(sin(ph * 1.25)) * amp * 0.85,
            uFlutterAxis.z * cos(ph * 0.95) * amp
          );
          float slope = cos(ph) * amp * 0.45;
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
        vec3 key = normalize(vec3(-0.48, 0.82, 0.62));
        vec3 H = normalize(key + V);

        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 1.75);
        float sharpRim = pow(1.0 - ndv, 4.2);
        float ndl = clamp(dot(N, key) * 0.5 + 0.5, 0.0, 1.0);

        // Rising animated Susanoo chakra-flame tongues across the entire giant avatar!
        float f1 = sin(vWorldPos.y * 5.2 - uTime * 7.2 + sin(vWorldPos.x * 4.4 + vWorldPos.z * 3.8) * 1.6);
        float f2 = sin(vWorldPos.y * 10.5 - uTime * 11.4 - vWorldPos.x * 6.2 + vWorldPos.z * 5.1);
        float flameFlow = smoothstep(-0.25, 0.92, f1 * 0.65 + f2 * 0.35);

        // Translucent-look X-Ray chakra body: dark ruby glass center -> blazing orange-gold silhouette edges!
        vec3 innerGlass = mix(uCore, vPaint * (0.48 + 0.55 * ndl), 0.62);
        vec3 chakraEdge = mix(accent, secondary, clamp(fresnel * 0.8 + flameFlow * 0.35, 0.0, 1.0));

        // Samurai armor plate lamellae lines & chakra weave
        float lamellae = smoothstep(0.68, 0.96, sin(vLocalPos.y * 30.0 + vLocalPos.x * 4.0));
        float spec = pow(max(dot(N, H), 0.0), 46.0);

        vec3 col = innerGlass;
        if (uFinish > 1.5) {
          // Blazing chakra flame plumes / Tengu wings / hair wisps
          col = mix(innerGlass * 0.72 + accent * 0.35, chakraEdge * 1.18, clamp(0.28 + fresnel * 0.78 + flameFlow * 0.22, 0.0, 1.0));
          col += secondary * sharpRim * 0.62;
        } else if (uFinish < 0.5) {
          // Exposed glowing Susanoo chakra ribs & skeletal muscle core
          col = mix(innerGlass, accent * 1.05, 0.32 + fresnel * 0.68);
          col += secondary * (pow(1.0 - ndv, 2.3) * 0.82 + flameFlow * 0.24);
        } else {
          // Layered Tengu Samurai Chakra Armor (Sode shoulder plates, Kabuto mask, Kusazuri tassets)
          col = mix(innerGlass, chakraEdge * 1.15, clamp(fresnel * 0.86 + flameFlow * 0.14, 0.0, 0.92));
          col += mix(accent, secondary, 0.5) * lamellae * (0.14 + 0.24 * fresnel);
          col += secondary * spec * 0.38;
          col += vec3(1.0, 0.86, 0.54) * sharpRim * (0.48 + 0.32 * uMotion);
        }

        // White-hot chakra runes, Totsuka Odachi core, Yasaka Magatama beads & Tengu eyes!
        float pulse = 0.88 + 0.12 * sin(uTime * 6.2 - vWorldPos.y * 3.0);
        vec3 hotChakra = mix(accent, vec3(1.0, 0.94, 0.68), clamp(vEnergy * 0.9, 0.0, 1.0));
        col = mix(col, hotChakra * (0.95 + 0.38 * strength) * pulse, clamp(vEnergy * 0.9, 0.0, 1.0));

        // Surge boost on attack motion or awakening
        col += accent * flameFlow * (0.16 + 0.28 * uMotion + 0.24 * awakening) * (0.35 + fresnel);

        col *= exposure;
        col += flash * vec3(0.5, 0.26, 0.14);
        col /= 1.0 + 0.26 * col;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
