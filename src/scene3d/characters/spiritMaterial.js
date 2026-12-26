import * as THREE from 'three';

const FINISH_MAP = { fur: 0, silk: 1, feather: 2, metal: 3 };

/**
 * Multi-finish celestial spirit shader separating SOFT organic fur/silk/feathers
 * (velvety matte sheen, micro-fiber/barb grain, GPU soft-body traveling wave)
 * from HARD forged metallic armor/antlers/claws (sharp GGX specular & high-contrast bevels).
 */
export function createSpiritMaterial(
  accentHex = 0x3ef4ff,
  secondaryHex = 0x9c7cff,
  strength = 1.6,
  options = {}
) {
  const {
    finish = 'fur',
    waveAmp = 0.0,
    waveFreq = 3.8,
    waveSpeed = 3.6,
    phaseOffset = 0.0,
    waveByDistance = 0.0,
    waveScale = 3.4,
    flutterAxis = [1.0, 0.28, 0.36]
  } = options;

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
      flash: { value: 0.0 },
      uFinish: { value: FINISH_MAP[finish] ?? 0 },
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
      varying vec2 vUv;
      varying float vFlex;

      void main() {
        vPaint = paint;
        vEnergy = energy;
        vUv = uv;

        vec3 localPos = position;
        vec3 localNorm = normal;
        float span = mix(clamp(uv.y, 0.0, 1.0), clamp(length(position) / max(0.2, uWaveScale), 0.0, 1.0), uWaveByDist);
        float flex = pow(span, 1.55);
        vFlex = flex;

        if (uWaveAmp > 0.0001) {
          float speedBoost = 1.0 + uMotion * 0.55;
          float amp = uWaveAmp * (1.0 + uMotion * 0.85) * flex;
          float tPhase = span * uWaveFreq - uTime * uWaveSpeed * speedBoost + uPhase;
          float wave1 = sin(tPhase);
          float wave2 = cos(tPhase * 1.75 + uPhase * 0.65 + uv.x * 3.14159) * 0.34;
          float drift = wave1 + wave2;
          localPos += vec3(
            uFlutterAxis.x * drift * amp,
            uFlutterAxis.y * sin(tPhase * 1.3 + 0.9) * amp * 0.65,
            uFlutterAxis.z * cos(tPhase * 0.92 + 0.4) * amp
          );
          // Subtle soft wind ripple on thin plume tips (extra airy wisp feel).
          localPos += localNorm * (sin(uv.y * 14.0 - uTime * 6.2 + uPhase) * amp * 0.14 * uv.y);
          // Tilt normal softly along wave slope so light rolls smoothly across silk & fur.
          float slope = cos(tPhase) * amp * 0.55;
          localNorm = normalize(localNorm + vec3(-uFlutterAxis.x * slope, 0.0, -uFlutterAxis.z * slope * 0.6));
        }

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * localNorm);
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
      uniform float uFinish;
      uniform float uMotion;

      varying vec3 vPaint;
      varying float vEnergy;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vFlex;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L1 = normalize(vec3(0.45, 0.82, 0.42));
        vec3 L2 = normalize(vec3(-0.68, 0.28, -0.66));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        float ndl1 = max(dot(N, L1), 0.0);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float hemi = 0.5 + 0.5 * N.y;

        // Finish weights: 0=fur, 1=silk, 2=feather, 3=hard metal
        float isMetal = smoothstep(2.4, 2.9, uFinish);
        float isFeather = smoothstep(1.4, 1.9, uFinish) * (1.0 - isMetal);
        float isSilk = smoothstep(0.4, 0.9, uFinish) * (1.0 - smoothstep(1.4, 1.9, uFinish));
        float isFur = 1.0 - smoothstep(0.4, 0.9, uFinish);

        // Rich plush wrap diffuse for fur/silk/feathers vs crisp directional diffuse for hard armor.
        float wrapBias = mix(0.24, 0.04, isMetal);
        float wrap1 = clamp((dot(N, L1) + wrapBias) / (1.0 + wrapBias), 0.0, 1.0);
        float wrap2 = clamp((dot(N, L2) + mix(0.18, 0.04, isMetal)) / (1.0 + mix(0.18, 0.04, isMetal)), 0.0, 1.0);
        // Sculpted ambient occlusion in underbellies, mane folds & overlapping feather/tail layers.
        float hemiAO = mix(0.16, 1.0, smoothstep(-0.78, 0.68, N.y));

        // Lengthwise silky fur strands (root->tip along vUv.y — ZERO horizontal zebra stripes!).
        float furStrand1 = 0.5 + 0.5 * sin(vUv.x * 112.0 + sin(vUv.y * 5.0) * 1.15);
        float furStrand2 = 0.5 + 0.5 * sin(vUv.x * 64.0 - vUv.y * 2.5 + vWorldPos.x * 1.2);
        float furSoft = mix(0.74, 1.12, furStrand1 * 0.65 + furStrand2 * 0.35);

        float featherSide = abs(vUv.x - 0.5) * 2.0;
        float barbLine = 0.5 + 0.5 * sin((vUv.y * 52.0 - featherSide * 22.0) * 2.1);
        float quill = 1.0 - smoothstep(0.015, 0.085, featherSide);
        float featherTex = mix(0.68, 1.18, barbLine * 0.68 + quill * 0.32);

        float silkFold = 0.5 + 0.5 * sin(vUv.y * 14.0 - uTime * 3.4 + sin(vUv.x * 7.0) * 1.0);
        float silkAniso = pow(max(0., 1.0 - abs(dot(N, H1) - 0.22)), 5.0) * 0.24;
        float metalBrush = 0.84 + 0.26 * sin(vUv.x * 96.0 + vWorldPos.y * 18.0);

        float surfaceMod = isFur * furSoft + isFeather * featherTex + isSilk * mix(0.76, 1.12, silkFold) + isMetal * metalBrush;

        // Fade sub-pixel fur and quill patterns as the camera pulls back.
        surfaceMod = mix(surfaceMod, 1., smoothstep(.014, .09, length(fwidth(vUv))));

        // Soft restrained velvet fuzz (kills chalky glow) vs crisp forged metallic specular!
        float fresnelSoft = pow(1.0 - ndv, 3.0);
        float fresnelEdge = pow(1.0 - ndv, 4.8);
        float velvetSheen = pow(1.0 - ndv, 2.8) * (0.25 + 0.75 * wrap1) * (isFur * 0.52 + isFeather * 0.48 + isSilk * 0.42);
        float metalSpec = (pow(max(dot(N, H1), 0.0), 72.0) * 1.85 + pow(max(dot(N, H2), 0.0), 30.0) * 0.55) * isMetal;

        // Subtle ethereal wisp at flexible tips only (preserves natural fur/feather readability).
        float swirl = sin(vWorldPos.y * 2.1 - uTime * 1.4 + sin(vWorldPos.x * 1.8 + vWorldPos.z * 1.5) * 1.1);
        float nebula = smoothstep(-0.1, 0.9, swirl);
        float waveA = 0.5 + 0.5 * sin(vUv.y * 9.0 - uTime * 2.5 + vUv.x * 6.28318);
        float flow = smoothstep(0.55, 0.98, waveA);

        vec2 starCell = floor((vWorldPos.xy + vec2(vWorldPos.z * 0.65)) * 18.0);
        float starSeed = hash21(starCell);
        float twinkle = 0.5 + 0.5 * sin(uTime * 4.2 + starSeed * 31.4);
        float star = smoothstep(0.984, 0.998, starSeed) * twinkle * (0.12 + 0.55 * fresnelSoft + 0.4 * awakening);

        // Rich deep dark-fantasy shading contrast (no washed-out pastel milk!).
        vec3 deepShade = mix(mix(vec3(0.012, 0.018, 0.048), secondary * 0.12, nebula), vec3(0.008, 0.01, 0.022), isMetal);
        vec3 paintCol = vPaint * surfaceMod;
        vec3 baseShade = mix(deepShade, paintCol, mix(0.18 + 0.82 * wrap1, 0.1 + 0.9 * ndl1, isMetal));
        vec3 lit = baseShade * hemiAO * mix(0.18 + 0.82 * wrap1 + 0.08 * hemi, 0.14 + 0.96 * ndl1 + 0.05 * hemi, isMetal);
        lit += secondary * wrap2 * hemiAO * (0.08 + 0.08 * nebula);

        // Restrained crisp rim accent + sharp forged metal highlight.
        vec3 galaxyHue = mix(secondary, accent, 0.5 + 0.5 * sin(vUv.y * 3.0 - uTime * 1.4));
        float rimBoost = 0.34 + 0.12 * strength + 0.28 * awakening + 0.16 * uMotion;
        lit += mix(vPaint, galaxyHue, 0.52) * velvetSheen * (0.18 + 0.16 * vFlex) * rimBoost;
        lit += galaxyHue * (fresnelSoft * mix(0.12, 0.1, isMetal) + fresnelEdge * mix(0.54, 0.95, isMetal)) * rimBoost;
        lit += mix(vPaint * 1.25, vec3(1.0, 0.93, 0.74), 0.52) * metalSpec * (0.76 + 0.16 * strength);
        lit += mix(vPaint, accent, 0.32) * silkAniso * isSilk;

        // Delicate luminous edge strictly along wispy flexible tips.
        float tipFeatherFade = pow(vFlex, 2.0) * (isFur * 0.12 + isFeather * 0.14 + isSilk * 0.16);
        lit += mix(galaxyHue, accent, 0.6) * tipFeatherFade * (0.38 + 0.32 * flow + 0.28 * uMotion);

        // Vertex energy core glow (eyes, rune gems, luminous tips).
        float glowBoost = vEnergy * (0.48 + 0.34 * flow) * (0.58 + 0.2 * strength + 0.24 * awakening);
        vec3 coreGlow = mix(vPaint, mix(accent, vec3(1.0, 0.96, 0.88), 0.18), 0.58);
        lit = mix(lit, coreGlow * 0.92, clamp(vEnergy * 0.62, 0.0, 0.84));
        lit += galaxyHue * glowBoost * 0.26;

        lit += mix(accent, vec3(1.0), 0.5) * star * 0.68;
        lit += accent * flow * vEnergy * 0.14 * strength;
        lit += vec3(0.42, 0.16, 0.1) * flash;

        // Single clean ACES display transform (no double-compression milky wash!).
        lit = max(lit * exposure, vec3(0.));
        gl_FragColor = vec4(lit / (1. + 0.12 * lit), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

export function createHardArmorMaterial(accentHex = 0x3ef4ff, secondaryHex = 0xffc864, strength = 1.65) {
  return createSpiritMaterial(accentHex, secondaryHex, strength, { finish: 'metal', waveAmp: 0 });
}

export function createSoftPlumeMaterial(accentHex = 0x3ef4ff, secondaryHex = 0x9c7cff, strength = 1.65, opts = {}) {
  return createSpiritMaterial(accentHex, secondaryHex, strength, {
    finish: 'fur',
    waveAmp: 0.32,
    waveFreq: 3.8,
    waveSpeed: 3.5,
    ...opts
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
        float star = (1.-smoothstep(0.,.6,abs(c.x)+abs(c.y)));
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
