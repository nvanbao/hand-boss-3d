import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createSpiritMaterial, createHaloMaterial } from './spiritMaterial.js';

const ICE_DEEP = 0x10285a;
const ICE_BLUE = 0x2a76bf;
const ICE_BRIGHT = 0x8ae8ff;
const AURORA = 0xa78bfa;
const IVORY = 0xe8faff;

/**
 * Song Xà Hàn Băng (Twin-Headed Glacial Hydra):
 * Built entirely from smooth organic curves & celestial nebula shader (zero boxy blocks!).
 * Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
function buildDragonHead(parent, material, haloMat, side) {
  const head = joint(parent, side === 1 ? 'hydra-head-right' : 'hydra-head-left');
  const jaw = joint(head, 'fang-jaw', 0, -0.05, 0.06);

  // Sleek sculpted viper-dragon skull & arched snout.
  smoothMesh(head, material, ({ tube, orb, ribbon }) => {
    tube(
      [[0, -0.02, -0.26], [0, 0.09, -0.04], [0, 0.08, 0.24], [0, 0.02, 0.48], [0, -0.01, 0.62]],
      [[0.22, 0.16], [0.26, 0.21], [0.21, 0.16], [0.14, 0.1], [0.09, 0.07]],
      {
        radialSegs: 16,
        tubularSegs: 18,
        colorFn: (t) => t > 0.72 ? ICE_BRIGHT : ICE_BLUE,
        energyFn: (t) => t > 0.78 ? 0.55 : 0.16
      }
    );

    // Glowing forehead crest jewel & central ridge.
    orb(0, 0.17, 0.26, 0.065, 0.085, 0.16, ICE_BRIGHT, 0.96, 12, 10);
    orb(0, 0.09, 0.54, 0.045, 0.038, 0.08, IVORY, 0.82, 10, 8);

    // Curved ivory ice horns sweeping back dramatically.
    for (const s of [-1, 1]) {
      tube(
        [[s * 0.14, 0.14, -0.06], [s * 0.26, 0.34, -0.24], [s * 0.36, 0.52, -0.46], [s * 0.44, 0.62, -0.64]],
        [0.074, 0.052, 0.028, 0.008],
        {
          radialSegs: 10,
          tubularSegs: 14,
          colorFn: (t) => t < 0.35 ? ICE_BLUE : t < 0.75 ? ICE_BRIGHT : IVORY,
          energyFn: (t) => 0.25 + 0.65 * t
        }
      );

      // Sleek almond glowing cyan eyes.
      orb(s * 0.145, 0.08, 0.24, 0.048, 0.032, 0.09, IVORY, 1.0, 10, 8);

      // Long ivory upper fangs.
      tube(
        [[s * 0.075, -0.04, 0.45], [s * 0.082, -0.14, 0.47], [s * 0.068, -0.22, 0.44]],
        [0.026, 0.015, 0.004],
        { radialSegs: 8, tubularSegs: 6, colorFn: () => IVORY, energyFn: () => 0.85 }
      );

      // Flowing aurora silk whiskers trailing from the snout.
      ribbon(
        [[s * 0.12, 0.01, 0.44], [s * 0.32, -0.05, 0.32], [s * 0.52, 0.02, 0.06], [s * 0.68, 0.16, -0.26]],
        [0.018, 0.046, 0.036, 0.008],
        { segL: 14, segW: 2, colorBase: ICE_BRIGHT, colorTip: AURORA, energyBase: 0.55, energyTip: 0.95 }
      );
    }
  }, 'hydra-skull');

  // Animated lower jaw with inner glowing throat.
  smoothMesh(jaw, material, ({ tube, orb }) => {
    tube(
      [[0, -0.02, -0.12], [0, -0.05, 0.14], [0, -0.02, 0.42]],
      [[0.15, 0.08], [0.13, 0.068], [0.085, 0.048]],
      { radialSegs: 12, tubularSegs: 10, colorFn: () => ICE_DEEP, energyFn: () => 0.22 }
    );
    orb(0, 0.0, 0.16, 0.09, 0.04, 0.18, ICE_BRIGHT, 0.92, 10, 8);
  }, 'hydra-jaw');

  // 1 fanned translucent crystal hood per head (exact 2x 'crystal-hood' contract!).
  const hood = joint(head, 'crystal-hood', 0, 0.02, -0.22);
  smoothMesh(hood, material, ({ feather }) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i += 1) {
        const u = i / 5;
        const angle = 1.05 - u * 1.95;
        const len = 0.72 + Math.sin(u * Math.PI) * 0.38;
        feather({
          origin: [s * 0.08, 0, 0],
          dir: [s * Math.cos(angle), Math.sin(angle) * 0.85, -0.22 - u * 0.12],
          normal: [0, 0, 1],
          length: len,
          width: 0.22 - u * 0.04,
          arch: 0.12,
          sweep: 0.16,
          colorBase: ICE_BLUE,
          colorTip: i % 2 ? AURORA : ICE_BRIGHT,
          energyBase: 0.28,
          energyTip: 0.96,
          segL: 10,
          segW: 3
        });
      }
    }
  }, 'hydra-hood-mesh');

  // Subtle floating frost halo behind each dragon skull for cosmic depth.
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 8, 40), haloMat);
  crown.position.set(0, 0.18, -0.28);
  head.add(crown);

  return { head, jaw, hood, crown, side };
}

export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  const material = createSpiritMaterial(0x63f5ff, 0x9e7bff, 1.55);
  const haloMat = createHaloMaterial(0x7af8ff, 0.55);
  const auraMat = createHaloMaterial(0xa78bfa, 0.42);

  // Massive smooth coiled dragon base.
  smoothMesh(root, material, ({ tube, feather }) => {
    const coilPts = [];
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const a = t * Math.PI * 2.55;
      const r = 1.25 - t * 0.72;
      coilPts.push([Math.cos(a) * r, 0.18 + t * 0.46, Math.sin(a) * r - 0.12]);
    }
    tube(
      coilPts,
      [0.09, 0.18, 0.27, 0.3, 0.25, 0.21],
      {
        radialSegs: 16,
        tubularSegs: 42,
        colorFn: (t) => t < 0.35 ? ICE_DEEP : t < 0.75 ? ICE_BLUE : ICE_BRIGHT,
        energyFn: (t) => 0.18 + 0.42 * Math.sin(t * Math.PI)
      }
    );

    // Sweeping crystalline dorsal fins along the outer coil.
    for (let i = 0; i < 6; i += 1) {
      const a = 0.4 + i * 0.92;
      const r = 1.12 - i * 0.09;
      feather({
        origin: [Math.cos(a) * r, 0.32, Math.sin(a) * r - 0.1],
        dir: [Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4 - 0.15],
        normal: [-Math.sin(a), 0, Math.cos(a)],
        length: 0.78,
        width: 0.24,
        arch: 0.14,
        colorBase: ICE_BLUE,
        colorTip: AURORA,
        energyBase: 0.25,
        energyTip: 0.92,
        segL: 8,
        segW: 3
      });
    }
  }, 'glacial-body');

  // Build 2 independent sinuous necks that follow each dragon head cleanly.
  const neckGroups = [-1, 1].map((side) => {
    const neck = joint(root, side === 1 ? 'neck-right' : 'neck-left');
    smoothMesh(neck, material, ({ tube, ribbon }) => {
      tube(
        [[side * 0.28, 0.36, -0.08], [side * 0.78, 0.92, -0.22], [side * 0.88, 1.56, 0.02], [side * 0.62, 2.02, 0.24]],
        [0.27, 0.23, 0.19, 0.16],
        {
          radialSegs: 16,
          tubularSegs: 22,
          colorFn: (t) => t < 0.4 ? ICE_DEEP : t < 0.8 ? ICE_BLUE : ICE_BRIGHT,
          energyFn: (t) => 0.16 + 0.58 * t
        }
      );

      // Soft glowing ice mist ribbon along each neck.
      ribbon(
        [[side * 0.52, 0.72, -0.26], [side * 0.96, 1.32, -0.18], [side * 0.86, 1.88, -0.02]],
        [0.03, 0.17, 0.04],
        { segL: 14, segW: 2, colorBase: ICE_BRIGHT, colorTip: AURORA, energyBase: 0.42, energyTip: 0.88 }
      );
    }, side === 1 ? 'neck-mesh-right' : 'neck-mesh-left');
    const skull = buildDragonHead(root, material, haloMat, side);
    return { side, neck, ...skull };
  });

  // Glowing levitating Aurora Ice Core between the twin serpents!
  const core = joint(root, 'frost-heart', 0, 1.36, 0.18);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.24, 0.32, 0.24, IVORY, 1.0, 16, 12);
    orb(0, 0, 0, 0.16, 0.44, 0.16, ICE_BRIGHT, 0.96, 12, 10);
  }, 'frost-heart-mesh');
  const orbitA = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 48), haloMat);
  const orbitB = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.026, 8, 56), auraMat);
  orbitA.rotation.x = Math.PI * 0.4;
  orbitB.rotation.set(Math.PI * 0.25, Math.PI * 0.35, 0);
  core.add(orbitA, orbitB);

  let lunge = 0;
  return {
    root,
    head: neckGroups[1].head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      material.uniforms.uTime.value = time;
      haloMat.uniforms.uTime.value = time;
      auraMat.uniforms.uTime.value = time;
      haloMat.uniforms.strength.value = 0.85 + 0.65 * rage + 0.55 * windup;
      auraMat.uniforms.strength.value = 0.78 + 0.7 * rage;

      lunge = approach(lunge, action.hit, strike ? 28 : 10, dt);
      const transformBurst = action.transform || 0;

      // Twin serpents rise, spiral wide in Phase 2 transform, and snap in a pincer lunge!
      for (const h of neckGroups) {
        const s = h.side;
        const phase = time * (1.85 + rage * 0.9) + s * 1.15;
        const swayX = s * (0.64 + 0.36 * rage + 0.32 * transformBurst - 0.38 * lunge) + Math.sin(phase) * 0.16;
        const liftY = fallen
          ? 0.42
          : stunned
          ? 1.38
          : 2.02 + 0.28 * rage + 0.55 * transformBurst * Math.sin(time * 3.2) - 0.28 * lunge + Math.cos(phase * 0.9) * 0.12;
        const fwdZ = 0.24 + 1.18 * lunge - 0.44 * windup + Math.sin(phase * 0.7) * 0.12;

        h.head.position.set(swayX, liftY, fwdZ);
        h.head.rotation.y = -s * (0.28 + 0.25 * transformBurst - 0.32 * lunge) + Math.sin(phase) * 0.12;
        h.head.rotation.x = 0.08 + 0.18 * lunge - 0.26 * windup - 0.3 * transformBurst;
        h.head.rotation.z = s * (0.14 * Math.sin(phase) + 0.18 * transformBurst);
        h.jaw.rotation.x = 0.18 + 0.48 * windup + 0.42 * lunge + 0.34 * transformBurst;
        h.hood.scale.setScalar(0.88 + 0.32 * rage + 0.2 * windup + 0.25 * transformBurst);
        h.hood.rotation.x = -0.18 - 0.16 * rage;
        h.crown.rotation.z = time * (0.9 + rage * 1.8) * s;

        h.neck.rotation.y = s * (0.14 * rage + 0.18 * transformBurst) + Math.sin(phase * 0.8) * 0.06;
        h.neck.rotation.x = -0.18 * windup + 0.22 * lunge;
        h.neck.scale.set(
          1 + 0.14 * rage,
          1 + 0.12 * rage + 0.16 * transformBurst,
          1 + 0.1 * lunge
        );
      }

      core.position.y = fallen ? 0.5 : 1.36 + 0.14 * Math.sin(time * 2.3) + 0.25 * transformBurst;
      orbitA.rotation.z = time * (1.2 + rage * 2.4);
      orbitB.rotation.y = -time * (0.9 + rage * 1.9);
      orbitA.scale.setScalar(1 + 0.32 * rage + 0.22 * transformBurst);
      orbitB.scale.setScalar(1 + 0.38 * rage + 0.3 * transformBurst);
    }
  };
}
