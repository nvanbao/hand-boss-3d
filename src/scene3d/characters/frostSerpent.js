import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createSpiritMaterial, createHaloMaterial } from './spiritMaterial.js';

// Palette sampled directly from the celestial Eastern Ice Dragon reference:
// Deep stormy abyssal teal, luminous glacier cyan, pale pearl belly, antique gold antlers.
const ABYSS = 0x0b1b29;
const DEEP_TEAL = 0x133c52;
const OCEAN_CYAN = 0x1e6f8a;
const GLACIER = 0x52c7de;
const ICE_EDGE = 0xbef5ff;
const BELLY = 0xd6f6ff;
const BRONZE = 0x9c6c31;
const GOLD = 0xe8bc6b;

/**
 * Helper: curved articulated Eastern Dragon limb with forearm, wrist, and 4 sharp talons.
 */
function buildDragonClaw(parent, material, side) {
  const arm = joint(parent, side === 1 ? 'dragon-arm-r' : 'dragon-arm-l', side * 0.42, 0.06, 0.14);
  smoothMesh(arm, material, ({ tube, feather }) => {
    // Upper arm -> elbow -> muscular forearm -> wrist.
    tube(
      [
        [0, 0, 0],
        [side * 0.48, -0.18, 0.12],
        [side * 0.78, -0.58, 0.34],
        [side * 0.92, -0.82, 0.62]
      ],
      [0.2, 0.15, 0.12, 0.095],
      {
        radialSegs: 12,
        tubularSegs: 16,
        colorFn: (t) => t < 0.45 ? DEEP_TEAL : t < 0.8 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.12 + 0.35 * t
      }
    );
    // Flowing elbow ice-flame tuft (iconic Eastern dragon detail!).
    for (let k = 0; k < 3; k++) {
      feather({
        origin: [side * (0.48 + k * 0.06), -0.18 - k * 0.04, 0.06],
        dir: [side * 0.55, 0.25 - k * 0.22, -0.82],
        normal: [0, 1, 0],
        length: 0.62 - k * 0.1,
        width: 0.14,
        arch: 0.08,
        colorBase: OCEAN_CYAN,
        colorTip: ICE_EDGE,
        energyBase: 0.2,
        energyTip: 0.78,
        segL: 7,
        segW: 2
      });
    }
    // 4 sharp curved dragon talons clutching forward.
    for (let f = 0; f < 4; f++) {
      const a = (f - 1.5) * 0.42;
      const sx = Math.sin(a) * 0.14 * side;
      const sy = Math.cos(a) * 0.08;
      tube(
        [
          [side * 0.92, -0.82, 0.62],
          [side * 0.96 + sx * 1.1, -0.88 + sy, 0.82],
          [side * 0.94 + sx * 1.4, -1.04 + sy * 0.6, 0.94]
        ],
        [0.045, 0.028, 0.006],
        {
          radialSegs: 7,
          tubularSegs: 6,
          colorFn: (t) => t < 0.5 ? GLACIER : ICE_EDGE,
          energyFn: (t) => 0.35 + 0.55 * t
        }
      );
    }
  }, side === 1 ? 'dragon-claw-r' : 'dragon-claw-l');
  return arm;
}

/**
 * Helper: grand branched golden stag-antlers iconic to Eastern celestial dragons.
 */
function buildAntler(b, s) {
  // Primary tall soaring golden antler beam.
  b.tube(
    [
      [s * 0.16, 0.24, -0.06],
      [s * 0.34, 0.64, -0.34],
      [s * 0.52, 1.08, -0.62],
      [s * 0.6, 1.52, -0.84],
      [s * 0.48, 1.88, -0.96]
    ],
    [0.085, 0.066, 0.048, 0.03, 0.008],
    {
      radialSegs: 10,
      tubularSegs: 18,
      colorFn: (t) => t < 0.3 ? BRONZE : GOLD,
      energyFn: (t) => 0.15 + 0.38 * t
    }
  );
  // Tine 1: sweeping forward-upward prong.
  b.tube(
    [[s * 0.38, 0.72, -0.38], [s * 0.54, 0.96, -0.18], [s * 0.58, 1.24, -0.08]],
    [0.048, 0.028, 0.006],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: (t) => 0.2 + 0.35 * t }
  );
  // Tine 2: outer sweeping lateral crown prong.
  b.tube(
    [[s * 0.5, 1.08, -0.62], [s * 0.82, 1.26, -0.64], [s * 0.98, 1.54, -0.7]],
    [0.044, 0.025, 0.006],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: (t) => 0.22 + 0.38 * t }
  );
  // Tine 3: upper backward hook prong.
  b.tube(
    [[s * 0.58, 1.44, -0.8], [s * 0.74, 1.62, -1.04], [s * 0.7, 1.84, -1.16]],
    [0.036, 0.02, 0.005],
    { radialSegs: 7, tubularSegs: 8, colorFn: () => GOLD, energyFn: (t) => 0.25 + 0.4 * t }
  );
}

/**
 * Song Xà / Băng Long (Celestial Eastern Ice Dragon):
 * - Single sweeping, soaring S-curved serpentine dragon body tapering smoothly to a razor tail!
 * - Towering branched golden antlers, fierce sculpted roaring snout, billowing teal-frost mane,
 *   continuous serrated crystal dorsal ridge, pearlescent belly plates, and clawed dragon forelimbs.
 * - Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  const material = createSpiritMaterial(0x63e8ff, 0x206896, 1.05);
  const haloMat = createHaloMaterial(0x88efff, 0.34);

  // Upper spine chest pivot (carries head + mane + forelimbs seamlessly!).
  const chest = joint(root, 'dragon-chest', -0.45, 1.98, 0.36);
  const head = joint(chest, 'dragon-skull', 0, 0.56, 0.48);
  const jaw = joint(head, 'fang-jaw', 0, -0.1, 0.08);

  // 1) Fierce sculpted Eastern Dragon head with branched golden antlers & flowing gold whiskers.
  smoothMesh(head, material, (b) => {
    const { tube, orb, feather, ribbon } = b;
    // Elongated regal snout with sculpted nasal bridge.
    tube(
      [[0, -0.02, -0.34], [0, 0.14, -0.06], [0, 0.16, 0.28], [0, 0.1, 0.68], [0, 0.14, 0.94]],
      [[0.36, 0.28], [0.42, 0.28], [0.3, 0.22], [0.22, 0.15], [0.16, 0.12]],
      {
        radialSegs: 16,
        tubularSegs: 20,
        colorFn: (t) => t < 0.3 ? ABYSS : t < 0.72 ? DEEP_TEAL : OCEAN_CYAN,
        energyFn: (t) => t > 0.76 ? 0.36 : 0.1
      }
    );
    // Raised golden brow crown crest & ornate nostril bridge.
    orb(0, 0.25, 0.24, 0.09, 0.12, 0.2, GOLD, 0.52, 10, 8);
    orb(0, 0.22, 0.88, 0.11, 0.06, 0.1, GLACIER, 0.42, 10, 8);

    for (const s of [-1, 1]) {
      buildAntler(b, s);

      // Fierce swept golden-trimmed eye ridges & glowing slit eyes.
      tube(
        [[s * 0.12, 0.24, 0.42], [s * 0.3, 0.32, 0.2], [s * 0.44, 0.3, -0.14]],
        [0.055, 0.082, 0.048],
        { radialSegs: 10, tubularSegs: 10, colorFn: (t) => t < 0.4 ? GOLD : DEEP_TEAL, energyFn: () => 0.18 }
      );
      orb(s * 0.26, 0.19, 0.24, 0.058, 0.032, 0.1, ICE_EDGE, 0.95, 10, 8);

      // Cheekbone flared beard fins.
      for (let j = 0; j < 2; j++) {
        feather({
          origin: [s * 0.24, 0.04 - j * 0.12, 0.22 - j * 0.12],
          dir: [s * 0.62, -0.18 - j * 0.16, -0.76],
          normal: [0, 1, 0],
          length: 0.78 - j * 0.14,
          width: 0.22,
          arch: 0.1,
          colorBase: DEEP_TEAL,
          colorTip: ICE_EDGE,
          energyBase: 0.12,
          energyTip: 0.62,
          segL: 8,
          segW: 2
        });
      }

      // Upper razor fangs.
      tube(
        [[s * 0.11, 0.01, 0.78], [s * 0.115, -0.16, 0.8], [s * 0.095, -0.27, 0.74]],
        [0.032, 0.018, 0.004],
        { radialSegs: 7, tubularSegs: 6, colorFn: () => ICE_EDGE, energyFn: () => 0.72 }
      );
      for (let k = 0; k < 3; k++) {
        tube(
          [[s * 0.15, 0.02, 0.36 + k * 0.13], [s * 0.15, -0.09, 0.36 + k * 0.13]],
          [0.02, 0.004],
          { radialSegs: 6, tubularSegs: 3, colorFn: () => ICE_EDGE, energyFn: () => 0.58 }
        );
      }

      // Iconic long golden flowing dragon whiskers!
      ribbon(
        [
          [s * 0.15, 0.08, 0.82],
          [s * 0.48, -0.02, 0.64],
          [s * 0.82, 0.1, 0.18],
          [s * 1.12, -0.06, -0.36],
          [s * 1.28, 0.2, -0.82]
        ],
        [0.022, 0.044, 0.038, 0.024, 0.005],
        { segL: 18, segW: 2, colorBase: GOLD, colorTip: ICE_EDGE, energyBase: 0.35, energyTip: 0.68 }
      );
    }
  }, 'dragon-head-mesh');

  // 2) Roaring articulated lower jaw with sharp teeth & beard tuft.
  smoothMesh(jaw, material, ({ tube, feather, orb }) => {
    tube(
      [[0, -0.02, -0.24], [0, -0.1, 0.22], [0, -0.08, 0.72]],
      [[0.26, 0.12], [0.21, 0.1], [0.11, 0.06]],
      { radialSegs: 12, tubularSegs: 12, colorFn: () => ABYSS, energyFn: () => 0.1 }
    );
    orb(0, 0.0, 0.22, 0.13, 0.05, 0.24, GLACIER, 0.72, 10, 8);
    // Flowing frost chin beard.
    feather({
      origin: [0, -0.12, 0.46],
      dir: [0, -0.78, -0.62],
      normal: [1, 0, 0],
      length: 0.76,
      width: 0.22,
      arch: 0.12,
      colorBase: OCEAN_CYAN,
      colorTip: ICE_EDGE,
      energyBase: 0.18,
      energyTip: 0.72,
      segL: 8,
      segW: 2
    });
    for (const s of [-1, 1]) {
      tube(
        [[s * 0.09, -0.02, 0.58], [s * 0.085, 0.09, 0.6]],
        [0.022, 0.004],
        { radialSegs: 6, tubularSegs: 4, colorFn: () => ICE_EDGE, energyFn: () => 0.6 }
      );
    }
  }, 'dragon-jaw-mesh');

  // 3) Massive billowing layered ice-flame mane crests (exact 2× 'crystal-hood' contract!).
  const manes = [-1, 1].map((side) => {
    const hood = joint(head, 'crystal-hood', side * 0.18, 0.08, -0.22);
    smoothMesh(hood, material, ({ feather }) => {
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const elev = 0.72 - u * 1.15;
        const len = 1.25 + Math.sin(u * Math.PI) * 0.55;
        feather({
          origin: [side * (0.04 + u * 0.08), 0.18 - u * 0.34, -u * 0.14],
          dir: [side * (0.48 + 0.16 * Math.sin(u * Math.PI)), elev, -0.92],
          normal: [side * 0.35, 0.78, 0.25],
          length: len,
          width: 0.34 - u * 0.06,
          arch: 0.22,
          sweep: side * 0.18,
          colorBase: i % 2 ? DEEP_TEAL : OCEAN_CYAN,
          colorTip: i % 3 === 0 ? ICE_EDGE : GLACIER,
          energyBase: 0.12,
          energyTip: 0.76,
          segL: 12,
          segW: 3
        });
      }
    }, side === 1 ? 'mane-right' : 'mane-left');
    return { hood, side };
  });

  // 4) Pair of fierce clawed Eastern dragon forelimbs attached directly to chest!
  const leftArm = buildDragonClaw(chest, material, -1);
  const rightArm = buildDragonClaw(chest, material, 1);

  // 5) Sweeping soaring S-curved Dragon Body tapering smoothly to a razor-sharp whip tail!
  const bodyPoints = [
    [-0.45, 2.52, 0.42],  // neck root fused into skull base
    [-0.58, 1.98, 0.18],  // muscular arched chest
    [-0.18, 1.38, -0.18], // sweeping downward plunge
    [0.58, 0.92, -0.34],  // low heroic S-curve
    [1.36, 0.68, -0.16],  // sweeping right flank
    [1.92, 0.52, 0.36],   // curling gracefully forward
    [1.42, 0.34, 1.08],   // long gliding mid-tail
    [0.36, 0.26, 1.48],   // foreground sweeping ribbon blade
    [-0.86, 0.24, 1.38],  // razor tail sweep
    [-1.95, 0.3, 0.96]    // razor-sharp tail tip!
  ];
  const bodyCurve = new THREE.CatmullRomCurve3(
    bodyPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'centripetal',
    0.5
  );

  smoothMesh(root, material, ({ tube, feather }) => {
    // Primary muscular-to-razor dragon spine body.
    tube(
      bodyPoints,
      [0.32, 0.44, 0.39, 0.34, 0.28, 0.22, 0.17, 0.12, 0.068, 0.016],
      {
        radialSegs: 16,
        tubularSegs: 64,
        colorFn: (t) => t < 0.28 ? DEEP_TEAL : t < 0.65 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.08 + 0.34 * Math.pow(t, 1.6)
      }
    );

    // Pale glowing segmented belly plates wrapping along the entire lower spine curve.
    const bellyPts = bodyPoints.map(([x, y, z], i) => {
      const drop = [0.22, 0.32, 0.28, 0.24, 0.19, 0.15, 0.11, 0.075, 0.04, 0.01][i];
      return [x, Math.max(0.08, y - drop), z + 0.06];
    });
    tube(
      bellyPts,
      [0.14, 0.2, 0.18, 0.15, 0.12, 0.095, 0.07, 0.048, 0.025, 0.008],
      {
        radialSegs: 10,
        tubularSegs: 48,
        colorFn: () => BELLY,
        energyFn: (t) => 0.22 + 0.4 * t
      }
    );

    // Iconic continuous serrated jagged ice-crystal dorsal crest along the entire dragon back!
    const spineCount = 26;
    for (let i = 1; i < spineCount; i++) {
      const t = i / spineCount;
      const pt = bodyCurve.getPoint(t);
      const tan = bodyCurve.getTangent(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const len = (1 - t * 0.62) * (0.78 + 0.14 * Math.sin(i * 1.4));
      feather({
        origin: [pt.x, pt.y + (1 - t) * 0.24, pt.z - 0.08],
        dir: [up.x * 0.72 - tan.x * 0.48, up.y * 0.85 - tan.y * 0.22, up.z * 0.6 - tan.z * 0.48],
        normal: [-tan.z, 0, tan.x],
        length: len,
        width: 0.24 * (1 - t * 0.5),
        arch: 0.1,
        colorBase: DEEP_TEAL,
        colorTip: t > 0.6 ? ICE_EDGE : GLACIER,
        energyBase: 0.15,
        energyTip: 0.78,
        segL: 6,
        segW: 2
      });
    }

    // Sweeping razor frost fin fanning out from the whip tail tip!
    const tailTip = bodyCurve.getPoint(0.95);
    const tailTan = bodyCurve.getTangent(0.95);
    for (let f = -1; f <= 1; f++) {
      feather({
        origin: [tailTip.x, tailTip.y, tailTip.z],
        dir: [tailTan.x * 0.8 + f * 0.22, 0.28 + Math.abs(f) * 0.22, tailTan.z * 0.8],
        normal: [0, 1, 0],
        length: f === 0 ? 1.05 : 0.72,
        width: 0.2,
        arch: 0.1,
        colorBase: OCEAN_CYAN,
        colorTip: ICE_EDGE,
        energyBase: 0.35,
        energyTip: 0.9,
        segL: 8,
        segW: 2
      });
    }
  }, 'dragon-body-mesh');

  // Subtle floating frost pearl / core anchor orbiting near the dragon's chest.
  const core = joint(root, 'frost-heart', -0.42, 1.56, 0.56);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.18, 0.18, 0.18, OCEAN_CYAN, 0.55, 12, 10);
    orb(0, 0, 0, 0.1, 0.1, 0.1, ICE_EDGE, 0.92, 10, 8);
  }, 'frost-pearl-mesh');
  const pearlRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 8, 40), haloMat);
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

      // Whole soaring Eastern dragon undulates smoothly with roaring lunge & Phase-2 coil lift!
      root.position.y = fallen ? -0.45 : 0.12 * breath + 0.28 * tf;
      chest.position.set(
        -0.45 + 0.16 * Math.sin(time * 1.3),
        1.98 + 0.14 * breath + 0.26 * tf - (fallen ? 0.5 : 0),
        0.36 + 0.52 * lunge - 0.24 * windup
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

      // Billowing mane spreads wide during rage & transformation!
      for (const { hood, side } of manes) {
        hood.rotation.y = side * (0.14 + 0.24 * rage + 0.18 * tf + 0.06 * Math.sin(time * 3.1));
        hood.scale.setScalar(0.95 + 0.24 * rage + 0.16 * tf);
      }

      // Fierce grasping dragon claws reach outward & slash forward on attack!
      leftArm.rotation.set(-0.22 - 0.45 * windup + 0.55 * lunge - 0.35 * tf, 0.18 + 0.2 * tf, -0.22 - 0.2 * breath);
      rightArm.rotation.set(-0.28 - 0.45 * windup + 0.65 * lunge - 0.35 * tf, -0.18 - 0.2 * tf, 0.22 + 0.2 * breath);

      core.position.set(chest.position.x + 0.18, chest.position.y - 0.42, chest.position.z + 0.44);
      pearlRing.rotation.z = time * (1.2 + rage * 2.2);
      pearlRing.scale.setScalar(1 + 0.28 * rage + 0.22 * tf);
    }
  };
}
