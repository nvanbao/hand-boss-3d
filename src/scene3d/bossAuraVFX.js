import * as THREE from 'three';

const AURA_PALETTES = {
  sand: { primary: 0xff7b24, secondary: 0xffd166, speed: 1.0 },
  frost: { primary: 0x38f2ff, secondary: 0x9d5cff, speed: 1.2 },
  oni: { primary: 0xff2248, secondary: 0xff7b1c, speed: 1.35 },
  storm: { primary: 0x4be8ff, secondary: 0x8b5cf6, speed: 1.85 },
  void: { primary: 0xffcc4d, secondary: 0xc084fc, speed: 1.15 },
  abyss: { primary: 0xff1e42, secondary: 0xff9a2e, speed: 1.65 }
};

const noopRaycast = () => {};

/**
 * Sovereign Boss Aura VFX mounted inside bossRig.group (local boss units),
 * automatically hidden whenever bossRig.group.visible is false.
 * Adds a rotating runic floor seal, dramatic backlighting corona vortex,
 * and 84 orbiting/rising elemental energy particles in 3 lightweight draw calls.
 */
export function createBossAuraVFX(parent) {
  const root = new THREE.Group();
  root.name = 'boss-sovereign-aura';
  parent.add(root);

  const uniforms = {
    uTime: { value: 0 },
    uRage: { value: 0 },
    uWindup: { value: 0 },
    uPrimary: { value: new THREE.Color(AURA_PALETTES.oni.primary) },
    uSecondary: { value: new THREE.Color(AURA_PALETTES.oni.secondary) }
  };

  // 1. Rotating Arcane Runic Floor Seal (non-raycastable VFX plane)
  const floorGeo = new THREE.PlaneGeometry(3.15, 3.15);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime, uRage, uWindup;
      uniform vec3 uPrimary, uSecondary;
      varying vec2 vUv;
      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;
        float a = atan(vUv.y, vUv.x);
        float spin1 = a + uTime * (0.55 + uRage * 0.9);
        float spin2 = a - uTime * (0.85 + uRage * 1.1);
        float outer = (1.-smoothstep(0.0,0.025,abs(r - 0.88)));
        float inner = (1.-smoothstep(0.0,0.022,abs(r - 0.62)));
        float core = exp(-r * 3.4) * (0.32 + 0.35 * uRage + 0.45 * uWindup);
        float runes = step(0.35, sin(spin1 * 18.0)) * (1.-smoothstep(0.01,0.075,abs(r - 0.75)));
        float ticks = step(0.68, cos(spin2 * 24.0)) * (1.-smoothstep(0.005,0.04,abs(r - 0.94)));
        float star = (1.-smoothstep(0.0,0.032,abs(r - (0.48 + 0.12 * cos(spin2 * 6.0)))));
        float pulse = 0.78 + 0.22 * sin(uTime * 3.6 - r * 7.0);
        float mask = (outer * 0.9 + inner * 0.75 + runes * 0.65 + ticks * 0.7 + star * 0.5 + core) * pulse;
        vec3 col = mix(uPrimary, uSecondary, smoothstep(0.35, 0.92, r) * 0.7 + uRage * 0.3);
        float alpha = clamp(mask * (0.44 + 0.38 * uRage + 0.45 * uWindup) * (1.0 - smoothstep(0.92, 1.0, r)), 0.0, 0.92);
        gl_FragColor = vec4(col * (1.15 + uRage * 0.55), alpha);
      }
    `
  });
  const floorRing = new THREE.Mesh(floorGeo, floorMat);
  floorRing.position.y = 0.022;
  floorRing.renderOrder = 1;
  floorRing.raycast = noopRaycast;
  root.add(floorRing);

  // 2. Dramatic Backlighting Sovereign Corona Halo behind the boss
  const coronaGeo = new THREE.PlaneGeometry(3.6, 3.6);
  const coronaMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime, uRage, uWindup;
      uniform vec3 uPrimary, uSecondary;
      varying vec2 vUv;
      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;
        float a = atan(vUv.y, vUv.x);
        float rays = pow(0.5 + 0.5 * sin(a * 10.0 - uTime * (1.4 + uRage * 2.0) + sin(r * 6.0 - uTime * 2.2)), 3.0);
        float vortex = pow(0.5 + 0.5 * cos(a * 6.0 + r * 8.0 - uTime * 2.4), 2.5);
        float halo = exp(-r * 2.75) * (0.5 + 0.36 * rays) + (1.-smoothstep(0.0,0.055,abs(r - 0.56))) * (0.24 + 0.28 * vortex);
        float fade = (1.0 - smoothstep(0.68, 1.0, r));
        vec3 col = mix(uPrimary, uSecondary, clamp(r * 0.85 + 0.25 * rays, 0.0, 1.0));
        float intensity = 0.30 + 0.34 * uRage + 0.40 * uWindup;
        gl_FragColor = vec4(col * (1.15 + uRage * 0.48), clamp(halo * fade * intensity, 0.0, 0.76));
      }
    `
  });
  coronaMat.forceSinglePass=true;
  const corona = new THREE.Mesh(coronaGeo, coronaMat);
  corona.position.set(0, 1.48, -0.68);
  corona.renderOrder = -1;
  corona.raycast = noopRaycast;
  root.add(corona);

  // 3. Orbiting & Rising Elemental Energy Motes (Points = 1 draw call)
  const COUNT = 84;
  const seeds = new Float32Array(COUNT * 4);
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    seeds[i * 4] = 0.52 + (i % 13) * 0.11;
    seeds[i * 4 + 1] = (i / COUNT) * Math.PI * 2 + (i % 5) * 0.41;
    seeds[i * 4 + 2] = (i * 0.37) % 1;
    seeds[i * 4 + 3] = 0.65 + (i % 7) * 0.22;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute vec4 aSeed;
      uniform float uTime, uRage, uWindup;
      varying float vMix;
      varying float vAlpha;
      void main() {
        float speed = 0.22 + 0.26 * uRage + 0.24 * uWindup;
        float life = fract(aSeed.z + uTime * speed * (0.7 + 0.3 * aSeed.w));
        float angle = aSeed.y + uTime * (0.55 + 0.85 * uRage) + life * 2.1;
        float radius = aSeed.x * (0.9 + 0.35 * sin(life * 3.14159)) * (1.0 + 0.16 * uRage);
        vec3 pos = vec3(
          cos(angle) * radius,
          0.08 + life * 2.65,
          sin(angle) * radius
        );
        vMix = fract(aSeed.w * 1.7 + life * 0.5);
        vAlpha = sin(life * 3.14159) * (0.58 + 0.42 * uRage + 0.35 * uWindup);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp((24.0 * aSeed.w * (1.0 + 0.35 * uRage)) / max(1.2, -mv.z), 2.5, 22.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uPrimary, uSecondary;
      varying float vMix, vAlpha;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float d = length(c);
        if (d > 1.0) discard;
        float star = (1.-smoothstep(0.0,0.62,abs(c.x) + abs(c.y)));
        float halo = exp(-d * 2.8);
        vec3 col = mix(uPrimary, uSecondary, vMix);
        col = mix(col, vec3(1.0), star * 0.68);
        gl_FragColor = vec4(col, clamp((halo * 0.68 + star * 0.82) * vAlpha, 0.0, 0.96));
      }
    `
  });
  const sparks = new THREE.Points(pGeo, pMat);
  sparks.frustumCulled = false;
  sparks.raycast = noopRaycast;
  root.add(sparks);

  let speedMult = 1.0;

  return {
    setStage(stageId) {
      const pal = AURA_PALETTES[stageId] || AURA_PALETTES.oni;
      uniforms.uPrimary.value.setHex(pal.primary);
      uniforms.uSecondary.value.setHex(pal.secondary);
      speedMult = pal.speed;
      corona.position.y = stageId === 'frost' ? 2.15 : 1.48;
      corona.position.z = stageId === 'frost' ? -1.15 : -0.68;
      const isDragon = stageId === 'frost';
      floorRing.scale.setScalar(isDragon ? 1.38 : 1.0);
    },
    update({ time, rage, windup, fallen }) {
      root.visible = !fallen;
      if (!root.visible) return;
      uniforms.uTime.value = time * speedMult;
      uniforms.uRage.value = rage;
      uniforms.uWindup.value = windup;
      corona.scale.setScalar(1 + 0.18 * rage + 0.12 * windup);
    }
  };
}
