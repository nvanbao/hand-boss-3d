import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createDragonScaleMaterial } from './dragonScaleMaterial.js';
import { createHaloMaterial } from './spiritMaterial.js';

// Palette sampled directly from the majestic Eastern Ice Dragon reference:
// Deep stormy teal scales, glowing frost-cyan lips, pearl-silver belly, antique-gold antlers.
const ABYSS = 0x0c2130;
const DEEP_TEAL = 0x164a63;
const OCEAN_CYAN = 0x227f9c;
const GLACIER = 0x5fd6ec;
const ICE_EDGE = 0xd2faff;
const BELLY = 0xdcf7ff;
const BRONZE = 0x996b2e;
const GOLD = 0xf2c872;

/**
 * Articulated Eastern Dragon leg with shoulder muscle, elbow/knee Z-bend,
 * flowing joint ice-mane tuft, and 4 sharp hooked ivory talons.
 */
function buildDragonLeg(parent, material, side, pos, scale = 1, label = 'arm') {
  const limb = joint(parent, `dragon-${label}-${side === 1 ? 'r' : 'l'}`, pos[0], pos[1], pos[2]);
  limb.scale.setScalar(scale);
  smoothMesh(limb, material, ({ tube, orb, feather }) => {
    orb(side * 0.04, 0.0, 0.0, 0.18, 0.16, 0.17, OCEAN_CYAN, 0.16, 10, 8);
    // Slender, muscular Z-curved dragon limb
    tube(
      [
        [0, 0.02, 0.0],
        [side * 0.34, -0.18, -0.06],
        [side * 0.54, -0.44, 0.18],
        [side * 0.46, -0.58, 0.56],
        [side * 0.4, -0.66, 0.72]
      ],
      [0.16, 0.125, 0.11, 0.09, 0.078],
      {
        radialSegs: 12,
        tubularSegs: 18,
        colorFn: (t) => t < 0.35 ? DEEP_TEAL : t < 0.78 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.08 + 0.24 * t
      }
    );
    // Swept ice-flame tuft at the elbow/knee
    for (let k = 0; k < 3; k++) {
      feather({
        origin: [side * (0.48 + k * 0.02), -0.34 - k * 0.05, 0.02 - k * 0.04],
        dir: [side * (0.34 + k * 0.08), 0.22 - k * 0.18, -0.92],
        normal: [side * 0.2, 0.95, 0.15],
        length: 0.62 - k * 0.1,
        width: 0.14,
        arch: 0.1,
        colorBase: OCEAN_CYAN,
        colorTip: ICE_EDGE,
        energyBase: 0.22,
        energyTip: 0.85,
        segL: 7,
        segW: 2
      });
    }
    // 4 fiercely curved ivory dragon talons
    for (let f = 0; f < 4; f++) {
      const sx = (f - 1.5) * 0.09 * side;
      tube(
        [
          [side * 0.4 + sx * 0.7, -0.64, 0.76],
          [side * 0.4 + sx * 1.15, -0.7, 0.94],
          [side * 0.4 + sx * 1.2, -0.92, 0.98],
          [side * 0.4 + sx * 1.0, -1.04, 0.88]
        ],
        [0.042, 0.028, 0.014, 0.004],
        {
          radialSegs: 7,
          tubularSegs: 8,
          colorFn: (t) => t < 0.45 ? GLACIER : ICE_EDGE,
          energyFn: (t) => 0.3 + 0.62 * t
        }
      );
    }
  }, `dragon-${label}-mesh-${side === 1 ? 'r' : 'l'}`);
  return limb;
}

/**
 * Grand branched S-curved antique-gold stag antlers.
 */
function buildAntler(b, s) {
  b.tube(
    [
      [s * 0.15, 0.2, -0.05],
      [s * 0.38, 0.52, -0.32],
      [s * 0.66, 0.92, -0.58],
      [s * 0.58, 1.44, -0.82],
      [s * 0.42, 1.92, -0.96]
    ],
    [0.105, 0.08, 0.058, 0.036, 0.009],
    { radialSegs: 10, tubularSegs: 18, colorFn: (t) => t < 0.25 ? BRONZE : GOLD, energyFn: (t) => 0.52 + 0.22 * t }
  );
  b.tube(
    [[s * 0.42, 0.6, -0.36], [s * 0.64, 0.9, -0.14], [s * 0.58, 1.26, -0.02]],
    [0.056, 0.034, 0.007],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: () => 0.58 }
  );
  b.tube(
    [[s * 0.62, 0.98, -0.6], [s * 0.98, 1.22, -0.62], [s * 1.12, 1.58, -0.7]],
    [0.05, 0.028, 0.006],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: () => 0.58 }
  );
  b.tube(
    [[s * 0.56, 1.4, -0.8], [s * 0.84, 1.64, -1.04], [s * 0.76, 1.9, -1.18]],
    [0.04, 0.02, 0.005],
    { radialSegs: 7, tubularSegs: 8, colorFn: () => GOLD, energyFn: () => 0.62 }
  );
}

/**
 * Băng Long Phương Đông (Celestial Scaled Eastern Ice Dragon):
 * - True procedural overlapping 3D-shaded DRAGON SCALES via dragonScaleMaterial.js (NO confetti sausage!).
 * - Long, slender, soaring S-curved serpentine dragon body (1.7× longer, 45% sleeker!) tapering
 *   gracefully into a whip-sharp blade tail.
 * - ALL 4 clawed dragon limbs (2 forelimbs + 2 hind limbs) unmistakably reading as a DRAGON, never a worm!
 * - Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  const material = createDragonScaleMaterial(0x69e9ff, 0x1e6f8a, 1.16);
  const haloMat = createHaloMaterial(0x90f0ff, 0.34);

  const chest = joint(root, 'dragon-chest', -0.92, 2.24, 0.2);
  const head = joint(chest, 'dragon-skull', 0, 0.42, 0.42);
  const jaw = joint(head, 'fang-jaw', 0, -0.09, 0.06);

  // 1) Fierce sculpted dragon skull with scaled snout, golden antlers, bright eyes & sweeping whiskers.
  smoothMesh(head, material, (b) => {
    const { tube, orb, feather, ribbon } = b;
    tube(
      [[0, -0.02, -0.34], [0, 0.14, -0.06], [0, 0.16, 0.22], [0, 0.08, 0.58], [0, 0.16, 0.88]],
      [[0.34, 0.28], [0.4, 0.28], [0.3, 0.22], [0.22, 0.14], [0.18, 0.12]],
      {
        radialSegs: 16,
        tubularSegs: 20,
        colorFn: (t) => t < 0.3 ? ABYSS : t < 0.72 ? DEEP_TEAL : OCEAN_CYAN,
        energyFn: (t) => t > 0.78 ? 0.26 : 0.06
      }
    );
    orb(0, 0.25, 0.2, 0.12, 0.12, 0.22, GOLD, 0.62, 12, 10);
    tube(
      [[0, 0.24, 0.24], [0, 0.15, 0.6], [0, 0.22, 0.84]],
      [0.072, 0.052, 0.066],
      { radialSegs: 10, tubularSegs: 10, colorFn: () => GLACIER, energyFn: () => 0.36 }
    );

    for (const s of [-1, 1]) {
      buildAntler(b, s);
      tube(
        [[s * 0.11, 0.24, 0.4], [s * 0.3, 0.33, 0.18], [s * 0.44, 0.3, -0.16]],
        [0.062, 0.082, 0.05],
        { radialSegs: 10, tubularSegs: 10, colorFn: (t) => t < 0.6 ? GOLD : DEEP_TEAL, energyFn: () => 0.56 }
      );
      orb(s * 0.26, 0.2, 0.24, 0.074, 0.036, 0.11, ICE_EDGE, 1.0, 10, 8);
      orb(s * 0.26, 0.2, 0.27, 0.036, 0.022, 0.06, GOLD, 0.94, 8, 6);

      for (let j = 0; j < 2; j++) {
        feather({
          origin: [s * 0.24, 0.06 - j * 0.12, 0.2 - j * 0.12],
          dir: [s * 0.72, -0.1 - j * 0.16, -0.68],
          normal: [0, 1, 0],
          length: 0.84 - j * 0.14,
          width: 0.2,
          arch: 0.12,
          colorBase: j === 0 ? BRONZE : OCEAN_CYAN,
          colorTip: j === 0 ? GOLD : ICE_EDGE,
          energyBase: 0.28,
          energyTip: 0.82,
          segL: 8,
          segW: 2
        });
      }
      tube(
        [[s * 0.11, 0.01, 0.74], [s * 0.115, -0.16, 0.76], [s * 0.09, -0.28, 0.7]],
        [0.032, 0.02, 0.004],
        { radialSegs: 7, tubularSegs: 6, colorFn: () => ICE_EDGE, energyFn: () => 0.88 }
      );
      // Long sweeping antique-gold dragon whiskers!
      ribbon(
        [
          [s * 0.15, 0.1, 0.78],
          [s * 0.56, 0.02, 0.62],
          [s * 0.98, 0.18, 0.12],
          [s * 1.4, -0.04, -0.38],
          [s * 1.68, 0.22, -0.84]
        ],
        [0.036, 0.062, 0.05, 0.03, 0.006],
        { segL: 18, segW: 2, colorBase: GOLD, colorTip: ICE_EDGE, energyBase: 0.6, energyTip: 0.86 }
      );
    }
  }, 'dragon-head-mesh');

  // 2) Roaring articulated jaw + chin mane.
  smoothMesh(jaw, material, ({ tube, feather, orb }) => {
    tube(
      [[0, -0.02, -0.22], [0, -0.09, 0.2], [0, -0.07, 0.68]],
      [[0.26, 0.12], [0.21, 0.1], [0.11, 0.06]],
      { radialSegs: 12, tubularSegs: 12, colorFn: () => DEEP_TEAL, energyFn: () => 0.08 }
    );
    orb(0, 0.0, 0.22, 0.14, 0.05, 0.24, GLACIER, 0.88, 10, 8);
    feather({
      origin: [0, -0.1, 0.42],
      dir: [0, -0.78, -0.62],
      normal: [1, 0, 0],
      length: 0.8,
      width: 0.24,
      arch: 0.12,
      colorBase: OCEAN_CYAN,
      colorTip: ICE_EDGE,
      energyBase: 0.32,
      energyTip: 0.86,
      segL: 8,
      segW: 2
    });
  }, 'dragon-jaw-mesh');

  // 3) Sweeping layered ice-flame mane crests (exact 2× 'crystal-hood'!).
  const manes = [-1, 1].map((side) => {
    const hood = joint(head, 'crystal-hood', side * 0.16, 0.06, -0.18);
    smoothMesh(hood, material, ({ feather }) => {
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        const elev = 0.78 - u * 1.24;
        const len = 1.42 + Math.sin(u * Math.PI) * 0.58;
        feather({
          origin: [side * (0.04 + Math.sin(u * Math.PI) * 0.1), 0.2 - u * 0.4, -u * 0.16],
          dir: [side * (0.52 + 0.18 * Math.sin(u * Math.PI)), elev, -0.9],
          normal: [side * 0.35, 0.78, 0.25],
          length: len,
          width: 0.32 - u * 0.05,
          arch: 0.24,
          sweep: side * 0.2,
          colorBase: i % 2 ? DEEP_TEAL : OCEAN_CYAN,
          colorTip: i % 3 === 0 ? ICE_EDGE : GLACIER,
          energyBase: 0.44,
          energyTip: 0.92,
          segL: 10,
          segW: 3
        });
      }
    }, side === 1 ? 'mane-right' : 'mane-left');
    return { hood, side };
  });

  // 4) ALL 4 CLAWED DRAGON LEGS (forelimbs on chest + hindlimbs anchored along lower S-curve!)
  const frontL = buildDragonLeg(chest, material, -1, [-0.28, -0.06, 0.12], 0.96, 'arm');
  const frontR = buildDragonLeg(chest, material, 1, [0.28, -0.06, 0.12], 0.96, 'arm');
  const hindL = buildDragonLeg(root, material, -1, [1.28, 0.86, 0.14], 0.86, 'leg');
  const hindR = buildDragonLeg(root, material, 1, [1.62, 0.74, -0.18], 0.86, 'leg');

  // 5) Long, SLENDER, majestic diagonal sweeping S-curve body (true Eastern Dragon proportions!).
  const bodyPoints = [
    [-0.92, 2.66, 0.38],   // neck fused cleanly into skull base
    [-0.86, 2.08, 0.12],   // high soaring arched neck
    [-0.22, 1.48, -0.12],  // graceful chest plunge
    [0.58, 1.06, -0.22],   // slender undulating mid-back
    [1.46, 0.82, 0.04],    // hind-limb sweeping hip
    [2.16, 0.66, 0.62],    // wide sweeping arch to the right
    [1.64, 0.46, 1.38],    // foreground sweeping S-return
    [0.44, 0.34, 1.72],    // long graceful gliding flank
    [-1.02, 0.28, 1.56],   // razor whip tail sweeping left
    [-2.48, 0.36, 1.06]    // razor-sharp far tail tip!
  ];
  const bodyCurve = new THREE.CatmullRomCurve3(
    bodyPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'centripetal',
    0.5
  );

  smoothMesh(root, material, ({ tube, feather }) => {
    // Slender sinewy dragon body (max radius 0.29 — ZERO fat worm sausage!).
    tube(
      bodyPoints,
      [0.24, 0.29, 0.27, 0.25, 0.22, 0.18, 0.14, 0.098, 0.052, 0.012],
      {
        radialSegs: 18,
        tubularSegs: 84,
        colorFn: (t) => t < 0.28 ? DEEP_TEAL : t < 0.66 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.04 + 0.22 * Math.pow(t, 1.7)
      }
    );

    // Distinct bright segmented pearl-cyan belly scute armor running underneath the whole spine!
    const bellyPts = bodyPoints.map(([x, y, z], i) => {
      const drop = [0.15, 0.19, 0.18, 0.16, 0.14, 0.11, 0.085, 0.06, 0.032, 0.008][i];
      return [x, Math.max(0.08, y - drop), z + 0.09];
    });
    tube(
      bellyPts,
      [0.11, 0.14, 0.13, 0.115, 0.098, 0.078, 0.058, 0.04, 0.02, 0.006],
      {
        radialSegs: 12,
        tubularSegs: 64,
        colorFn: () => BELLY,
        energyFn: (t) => 0.44 + 0.24 * t
      }
    );

    // Continuous sleek overlapping dorsal ice-blade crest swept sharply backward along the spine!
    const spineCount = 28;
    for (let i = 1; i < spineCount; i++) {
      const t = i / spineCount;
      const pt = bodyCurve.getPoint(t);
      const tan = bodyCurve.getTangent(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const dir = up.clone().multiplyScalar(0.38).addScaledVector(tan, -0.92).normalize();
      const len = (1 - t * 0.56) * (0.9 + 0.14 * Math.sin(i * 1.2));
      feather({
        origin: [pt.x, pt.y + (1 - t) * 0.18, pt.z - 0.04],
        dir: [dir.x, dir.y, dir.z],
        normal: [-tan.z, 0, tan.x],
        length: len,
        width: 0.26 * (1 - t * 0.54),
        arch: 0.14,
        colorBase: DEEP_TEAL,
        colorTip: t > 0.48 ? ICE_EDGE : GLACIER,
        energyBase: 0.46,
        energyTip: 0.92,
        segL: 7,
        segW: 2
      });
    }

    // Flowing razor ice-blade tail fan!
    const tailTip = bodyCurve.getPoint(0.95);
    const tailTan = bodyCurve.getTangent(0.95);
    for (let f = -1; f <= 1; f++) {
      feather({
        origin: [tailTip.x, tailTip.y, tailTip.z],
        dir: [tailTan.x * 0.85 + f * 0.26, 0.24 + Math.abs(f) * 0.2, tailTan.z * 0.85],
        normal: [0, 1, 0],
        length: f === 0 ? 1.18 : 0.78,
        width: 0.22,
        arch: 0.1,
        colorBase: OCEAN_CYAN,
        colorTip: ICE_EDGE,
        energyBase: 0.48,
        energyTip: 0.94,
        segL: 8,
        segW: 2
      });
    }
  }, 'dragon-body-mesh');

  // Compact luminous dragon pearl floating near the front chest.
  const core = joint(root, 'frost-heart', -0.45, 1.72, 0.74);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.14, 0.14, 0.14, OCEAN_CYAN, 0.62, 12, 10);
    orb(0, 0, 0, 0.08, 0.08, 0.08, ICE_EDGE, 0.96, 10, 8);
  }, 'frost-pearl-mesh');
  const pearlRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 8, 40), haloMat);
  pearlRing.rotation.x = Math.PI * 0.42;
  core.add(pearlRing);

  let lunge = 0;
  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      material.uniforms.uTime.value = time;
      haloMat.uniforms.uTime.value = time;
      haloMat.uniforms.strength.value = 0.7 + 0.55 * rage + 0.4 * windup;

      lunge = approach(lunge, action.hit, strike ? 28 : 10, dt);
      const tf = action.transform || 0;
      const breath = Math.sin(time * (1.85 + rage * 0.75));

      root.position.y = fallen ? -0.45 : 0.12 * breath + 0.28 * tf;
      chest.position.set(
        -0.92 + 0.12 * Math.sin(time * 1.3),
        2.24 + 0.14 * breath + 0.26 * tf - (fallen ? 0.5 : 0),
        0.2 + 0.52 * lunge - 0.24 * windup
      );
      chest.rotation.set(
        stunned ? 0.3 : -0.14 * windup + 0.28 * lunge - 0.22 * tf,
        Math.sin(time * 1.1) * 0.14 + action.side * (0.2 * windup - 0.25 * lunge),
        0.08 * breath
      );

      head.rotation.set(
        0.16 + 0.18 * lunge - 0.22 * windup - 0.28 * tf,
        -0.12 + Math.cos(time * 1.4) * 0.12,
        0.06 * Math.sin(time * 1.7)
      );
      jaw.rotation.x = 0.22 + 0.52 * windup + 0.42 * lunge + 0.38 * tf;

      for (const { hood, side } of manes) {
        hood.rotation.y = side * (0.14 + 0.24 * rage + 0.18 * tf + 0.06 * Math.sin(time * 3.1));
        hood.scale.setScalar(0.95 + 0.24 * rage + 0.16 * tf);
      }

      frontL.rotation.set(-0.28 - 0.42 * windup + 0.58 * lunge - 0.32 * tf, 0.28 + 0.16 * tf, -0.18 - 0.14 * breath);
      frontR.rotation.set(-0.34 - 0.42 * windup + 0.68 * lunge - 0.32 * tf, -0.28 - 0.16 * tf, 0.18 + 0.14 * breath);
      hindL.rotation.set(-0.22 - 0.2 * breath, 0.24, -0.15);
      hindR.rotation.set(-0.26 + 0.2 * breath, -0.24, 0.15);

      core.position.set(chest.position.x + 0.46, chest.position.y - 0.52, chest.position.z + 0.54);
      pearlRing.rotation.z = time * (1.2 + rage * 2.2);
      pearlRing.scale.setScalar(1 + 0.24 * rage + 0.2 * tf);
    }
  };
}
