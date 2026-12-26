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

        // Soft plush wrap diffuse for fur/silk/feathers vs crisp directional diffuse for hard armor.
        float wrapBias = mix(0.38, 0.06, isMetal);
        float wrap1 = clamp((dot(N, L1) + wrapBias) / (1.0 + wrapBias), 0.0, 1.0);
        float wrap2 = clamp((dot(N, L2) + mix(0.28, 0.05, isMetal)) / (1.0 + mix(0.28, 0.05, isMetal)), 0.0, 1.0);
        // Sculpted ambient occlusion in underbellies, mane folds & overlapping tail layers (kills flat chalky look!).
        float hemiAO = mix(0.24, 1.0, smoothstep(-0.78, 0.68, N.y));

        // Micro-surface texture: plush fur strands, silk weave ripples, angled feather barbs, or brushed forged metal.
        float furGrain = 0.5 + 0.5 * sin(vUv.x * 84.0 + sin(vUv.y * 26.0 + vWorldPos.y * 3.4) * 2.4);
        float furTuft = 0.5 + 0.5 * sin(vUv.x * 36.0 - vUv.y * 22.0 + vWorldPos.x * 4.5);
        float furSoft = mix(0.66, 1.14, furGrain * 0.62 + furTuft * 0.38);

        float featherSide = abs(vUv.x - 0.5) * 2.0;
        float barbLine = 0.5 + 0.5 * sin((vUv.y * 44.0 - featherSide * 16.0) * 2.3);
        float quill = 1.0 - smoothstep(0.02, 0.11, featherSide);
        float featherTex = mix(0.64, 1.16, barbLine * 0.72 + quill * 0.28);

        float silkFold = 0.5 + 0.5 * sin(vUv.y * 18.0 - uTime * 3.8 + sin(vUv.x * 8.0) * 1.2);
        float silkAniso = pow(max(0., 1.0 - abs(dot(N, H1) - 0.22)), 5.0) * 0.26;
        float metalBrush = 0.86 + 0.24 * sin(vUv.x * 96.0 + vWorldPos.y * 18.0);

        float surfaceMod = isFur * furSoft + isFeather * featherTex + isSilk * mix(0.74, 1.15, silkFold) + isMetal * metalBrush;

        // Fade sub-pixel fur and quill patterns as the camera pulls back.
        surfaceMod=mix(surfaceMod,1.,smoothstep(.013,.085,length(fwidth(vUv))));

        // Grazing velvet fuzz (ZERO plastic glare) vs razor-sharp forged metallic specular!
        float fresnelSoft = pow(1.0 - ndv, 2.4);
        float fresnelEdge = pow(1.0 - ndv, 4.4);
        float velvetSheen = pow(1.0 - ndv, 2.2) * (0.32 + 0.68 * wrap1) * (isFur * 0.72 + isFeather * 0.62 + isSilk * 0.52);
        float metalSpec = (pow(max(dot(N, H1), 0.0), 64.0) * 1.75 + pow(max(dot(N, H2), 0.0), 28.0) * 0.52) * isMetal;

        // Flowing celestial nebula & soft ethereal mirage at flexible tips.
        float swirl = sin(vWorldPos.y * 2.4 - uTime * 1.7 + sin(vWorldPos.x * 2.1 + vWorldPos.z * 1.7) * 1.4);
        float nebula = smoothstep(-0.18, 0.92, swirl);
        float waveA = 0.5 + 0.5 * sin(vUv.y * 11.0 - uTime * 2.9 + vUv.x * 6.28318);
        float waveB = 0.5 + 0.5 * sin(vUv.y * 20.0 - uTime * 4.8 - vWorldPos.y * 1.1);
        float flow = smoothstep(0.55, 0.98, waveA * 0.65 + waveB * 0.35);

        vec2 starCell = floor((vWorldPos.xy + vec2(vWorldPos.z * 0.65)) * 18.0);
        float starSeed = hash21(starCell);
        float twinkle = 0.5 + 0.5 * sin(uTime * 4.5 + starSeed * 31.4);
        float star = smoothstep(0.978, 0.997, starSeed) * twinkle * (0.18 + 0.68 * fresnelSoft + 0.5 * awakening + 0.32 * vFlex);

        // Rich dark-fantasy shadow contrast & saturated pigments (NO chalky whiteout!).
        vec3 deepShade = mix(mix(vec3(0.015, 0.022, 0.068), secondary * 0.18, nebula), vec3(0.01, 0.012, 0.026), isMetal);
        vec3 paintCol = vPaint * surfaceMod;
        vec3 baseShade = mix(deepShade, paintCol, mix(0.22 + 0.78 * wrap1, 0.12 + 0.88 * ndl1, isMetal));
        vec3 lit = baseShade * hemiAO * mix(0.28 + 0.74 * wrap1 + 0.12 * hemi, 0.16 + 0.98 * ndl1 + 0.06 * hemi, isMetal);
        lit += secondary * wrap2 * hemiAO * (0.12 + 0.12 * nebula);

        // Crisp controlled rim accent + sharp forged metal reflection (keeps rich color saturation!).
        vec3 galaxyHue = mix(secondary, accent, 0.5 + 0.5 * sin(vUv.y * 4.0 - uTime * 1.6 + vWorldPos.x * 0.75));
        float rimBoost = 0.44 + 0.16 * strength + 0.36 * awakening + 0.2 * uMotion;
        lit += mix(vPaint, galaxyHue, 0.68) * velvetSheen * (0.26 + 0.24 * vFlex) * rimBoost;
        lit += galaxyHue * (fresnelSoft * mix(0.18, 0.12, isMetal) + fresnelEdge * mix(0.72, 1.12, isMetal)) * rimBoost;
        lit += mix(vPaint * 1.25, vec3(1.0, 0.93, 0.74), 0.52) * metalSpec * (0.72 + 0.16 * strength);
        lit += mix(vPaint, accent, 0.35) * silkAniso * isSilk;

        // Luminous ethereal shimmer strictly along wispy flexible tips.
        float tipFeatherFade = pow(vFlex, 1.5) * (isFur * 0.14 + isFeather * 0.16 + isSilk * 0.18);
        lit += mix(galaxyHue, accent, 0.65) * tipFeatherFade * (0.48 + 0.44 * flow + 0.38 * uMotion);

        // Vertex energy core glow (eyes, rune gems, glowing tail/feather tips).
        float glowBoost = vEnergy * (0.52 + 0.38 * flow) * (0.62 + 0.24 * strength + 0.28 * awakening);
        vec3 coreGlow = mix(vPaint, mix(accent, vec3(1.0, 0.97, 0.9), 0.28), 0.62);
        lit = mix(lit, coreGlow * 0.96, clamp(vEnergy * 0.68, 0.0, 0.88));
        lit += galaxyHue * glowBoost * 0.34;

        lit += mix(accent, vec3(1.0), 0.55) * star * 0.85;
        lit += accent * flow * vEnergy * 0.18 * strength;
        lit += vec3(0.42, 0.16, 0.1) * flash;

        // Use the same display transform as the knight, bosses and dragon.
        lit=max(lit*exposure,vec3(0.));
        gl_FragColor = vec4(lit/(1.+.32*lit), 1.);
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
