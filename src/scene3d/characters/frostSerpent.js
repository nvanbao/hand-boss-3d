import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createSpiritMaterial, createHaloMaterial } from './spiritMaterial.js';

// Luminous Eastern Ice Dragon palette — readable muscular teal scales, glowing silver belly scutes,
// antique-gold S-curved stag antlers, and razor-bright glacier frost fins.
const ABYSS = 0x102a40;
const DEEP_TEAL = 0x1b5875;
const OCEAN_CYAN = 0x2a95b3;
const GLACIER = 0x6ce3f7;
const ICE_EDGE = 0xd6fbff;
const BELLY = 0xe4f9ff;
const BRONZE = 0xa87635;
const GOLD = 0xf5cb76;

/**
 * Muscular Z-bent Eastern Dragon forelimb with thick armored shoulder,
 * swept elbow ice-flame plume, and 4 sharp hooked downward-gripping talons.
 */
function buildDragonClaw(parent, material, side) {
  const arm = joint(parent, side === 1 ? 'dragon-arm-r' : 'dragon-arm-l', side * 0.44, 0.04, 0.14);
  smoothMesh(arm, material, ({ tube, orb, feather }) => {
    // Broad sculpted deltoid shoulder cap fusing arm smoothly into the chest!
    orb(side * 0.06, 0.02, 0.0, 0.25, 0.22, 0.22, OCEAN_CYAN, 0.18, 12, 10);

    // Muscular Z-pose: shoulder sweeps slightly down/out -> elbow bends sharply forward -> heavy wrist.
    tube(
      [
        [0, 0.02, 0.02],
        [side * 0.34, -0.22, -0.06],
        [side * 0.56, -0.46, 0.22],
        [side * 0.5, -0.58, 0.62],
        [side * 0.44, -0.66, 0.8]
      ],
      [0.24, 0.19, 0.17, 0.14, 0.12],
      {
        radialSegs: 14,
        tubularSegs: 20,
        colorFn: (t) => t < 0.35 ? DEEP_TEAL : t < 0.75 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.14 + 0.38 * t,
        ridgeAmp: 0.06,
        ridgeCount: 5
      }
    );

    // Heavy swept-back elbow ice-flame tufts framing the muscular forearm.
    for (let k = 0; k < 4; k++) {
      feather({
        origin: [side * (0.48 + k * 0.03), -0.34 - k * 0.06, 0.02 - k * 0.04],
        dir: [side * (0.35 + k * 0.08), 0.18 - k * 0.18, -0.92],
        normal: [side * 0.2, 0.95, 0.15],
        length: 0.78 - k * 0.1,
        width: 0.18,
        arch: 0.12,
        colorBase: k % 2 ? OCEAN_CYAN : DEEP_TEAL,
        colorTip: ICE_EDGE,
        energyBase: 0.18,
        energyTip: 0.82,
        segL: 8,
        segW: 2
      });
    }

    // Thick clawed palm + 4 fiercely hooked downward-curling ivory dragon talons!
    orb(side * 0.44, -0.66, 0.82, 0.14, 0.11, 0.14, GLACIER, 0.28, 10, 8);
    for (let f = 0; f < 4; f++) {
      const spread = (f - 1.5) * 0.11;
      const sx = spread * side;
      tube(
        [
          [side * 0.44 + sx * 0.7, -0.64, 0.88],
          [side * 0.44 + sx * 1.15, -0.7, 1.06],
          [side * 0.44 + sx * 1.22, -0.94, 1.1],
          [side * 0.44 + sx * 1.05, -1.08, 1.0]
        ],
        [0.056, 0.038, 0.02, 0.005],
        {
          radialSegs: 8,
          tubularSegs: 9,
          colorFn: (t) => t < 0.4 ? GLACIER : ICE_EDGE,
          energyFn: (t) => 0.3 + 0.62 * t
        }
      );
    }
    // Opposing dewclaw thumb for a true predatory dragon hand.
    tube(
      [
        [side * 0.36, -0.72, 0.8],
        [side * 0.22, -0.84, 0.92],
        [side * 0.2, -1.0, 0.84]
      ],
      [0.048, 0.028, 0.005],
      { radialSegs: 7, tubularSegs: 6, colorFn: () => ICE_EDGE, energyFn: (t) => 0.45 + 0.45 * t }
    );
  }, side === 1 ? 'dragon-claw-r' : 'dragon-claw-l');
  return arm;
}

/**
 * Thick, sweeping, S-curved antique-gold stag antlers — unmistakable Eastern celestial dragon crown!
 */
function buildAntler(b, s) {
  // Primary sweeping S-curve gold antler beam (thicker & grander!).
  b.tube(
    [
      [s * 0.17, 0.22, -0.06],
      [s * 0.44, 0.56, -0.32],
      [s * 0.72, 0.96, -0.58],
      [s * 0.66, 1.48, -0.82],
      [s * 0.48, 1.98, -0.98]
    ],
    [0.125, 0.094, 0.068, 0.042, 0.01],
    {
      radialSegs: 12,
      tubularSegs: 20,
      colorFn: (t) => t < 0.26 ? BRONZE : GOLD,
      energyFn: (t) => 0.22 + 0.46 * t
    }
  );
  // Tine 1: bold curved forward crown prong.
  b.tube(
    [[s * 0.48, 0.64, -0.36], [s * 0.7, 0.92, -0.14], [s * 0.64, 1.32, -0.02]],
    [0.068, 0.04, 0.008],
    { radialSegs: 9, tubularSegs: 12, colorFn: () => GOLD, energyFn: (t) => 0.26 + 0.4 * t }
  );
  // Tine 2: wide flaring lateral stag prong.
  b.tube(
    [[s * 0.68, 1.02, -0.6], [s * 1.08, 1.24, -0.62], [s * 1.22, 1.62, -0.7]],
    [0.06, 0.034, 0.008],
    { radialSegs: 9, tubularSegs: 12, colorFn: () => GOLD, energyFn: (t) => 0.28 + 0.42 * t }
  );
  // Tine 3: sweeping rear hook prong.
  b.tube(
    [[s * 0.64, 1.44, -0.8], [s * 0.92, 1.68, -1.04], [s * 0.84, 1.96, -1.2]],
    [0.046, 0.025, 0.006],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: (t) => 0.3 + 0.45 * t }
  );
}

/**
 * Băng Long Phương Đông (Celestial Eastern Ice Dragon):
 * - Soaring S-curve body with glowing ribbed pearl-cyan belly scutes clearly visible from front!
 * - Sweeping rear-angled crystalline dorsal blades (NO comb teeth!).
 * - Thick Z-bent muscular dragon arms with hooked talons (NO stick T-pose!).
 * - Regal sculpted dragon skull with thick S-curved golden stag antlers, luminous eyes & bold whiskers.
 * - Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  const material = createSpiritMaterial(0x6fe8ff, 0x247ca3, 1.18);
  const haloMat = createHaloMaterial(0x94f2ff, 0.36);

  const chest = joint(root, 'dragon-chest', -0.52, 2.02, 0.32);
  const head = joint(chest, 'dragon-skull', 0, 0.54, 0.46);
  const jaw = joint(head, 'fang-jaw', 0, -0.1, 0.06);

  // 1) Fierce broad sculpted Eastern Dragon Head.
  smoothMesh(head, material, (b) => {
    const { tube, orb, feather, ribbon } = b;
    // Sculpted arched cranium & fierce ridged snout (broad cheeks, upturned dragon tip!).
    tube(
      [[0, -0.02, -0.36], [0, 0.14, -0.08], [0, 0.18, 0.2], [0, 0.08, 0.58], [0, 0.18, 0.88]],
      [[0.4, 0.32], [0.46, 0.32], [0.34, 0.25], [0.24, 0.16], [0.2, 0.14]],
      {
        radialSegs: 16,
        tubularSegs: 20,
        colorFn: (t) => t < 0.25 ? ABYSS : t < 0.68 ? DEEP_TEAL : OCEAN_CYAN,
        energyFn: (t) => t > 0.72 ? 0.34 : 0.12,
        ridgeAmp: 0.08,
        ridgeCount: 6
      }
    );

    // Ornate golden forehead crown plate & flaring nostril scrolls.
    orb(0, 0.27, 0.2, 0.13, 0.14, 0.24, GOLD, 0.56, 12, 10);
    tube(
      [[0, 0.28, 0.2], [0, 0.16, 0.62], [0, 0.25, 0.86]],
      [0.085, 0.06, 0.075],
      { radialSegs: 10, tubularSegs: 10, colorFn: () => GLACIER, energyFn: () => 0.45 }
    );

    for (const s of [-1, 1]) {
      buildAntler(b, s);

      // Bold golden arched eye brow ridge framing bright fierce predator eyes!
      tube(
        [[s * 0.12, 0.26, 0.42], [s * 0.32, 0.36, 0.18], [s * 0.48, 0.32, -0.18]],
        [0.072, 0.095, 0.056],
        { radialSegs: 10, tubularSegs: 12, colorFn: (t) => t < 0.55 ? GOLD : DEEP_TEAL, energyFn: () => 0.34 }
      );
      // Bright piercing cyan-gold slit eyes (clearly readable from front & side!).
      orb(s * 0.29, 0.21, 0.25, 0.078, 0.04, 0.12, ICE_EDGE, 1.0, 10, 8);
      orb(s * 0.29, 0.21, 0.27, 0.042, 0.024, 0.07, GOLD, 0.92, 8, 6);

      // Thick flared cheek armor fins (gives fierce regal Eastern dragon face!).
      for (let j = 0; j < 3; j++) {
        feather({
          origin: [s * 0.26, 0.08 - j * 0.11, 0.22 - j * 0.1],
          dir: [s * (0.72 + j * 0.06), -0.08 - j * 0.18, -0.68],
          normal: [0, 1, 0],
          length: 0.92 - j * 0.14,
          width: 0.24,
          arch: 0.14,
          colorBase: j === 0 ? BRONZE : OCEAN_CYAN,
          colorTip: j === 0 ? GOLD : ICE_EDGE,
          energyBase: 0.18,
          energyTip: 0.72,
          segL: 9,
          segW: 2
        });
      }

      // Prominent razor fangs.
      tube(
        [[s * 0.12, 0.01, 0.74], [s * 0.125, -0.18, 0.76], [s * 0.1, -0.3, 0.7]],
        [0.036, 0.022, 0.005],
        { radialSegs: 7, tubularSegs: 6, colorFn: () => ICE_EDGE, energyFn: () => 0.78 }
      );
      for (let k = 0; k < 3; k++) {
        tube(
          [[s * 0.16, 0.02, 0.34 + k * 0.12], [s * 0.16, -0.11, 0.34 + k * 0.12]],
          [0.024, 0.004],
          { radialSegs: 6, tubularSegs: 3, colorFn: () => ICE_EDGE, energyFn: () => 0.65 }
        );
      }

      // Bold, thick flowing antique-gold dragon whiskers sweeping wide!
      ribbon(
        [
          [s * 0.16, 0.1, 0.78],
          [s * 0.56, 0.02, 0.62],
          [s * 0.96, 0.16, 0.14],
          [s * 1.36, -0.06, -0.34],
          [s * 1.62, 0.22, -0.82]
        ],
        [0.04, 0.068, 0.056, 0.036, 0.008],
        { segL: 18, segW: 2, colorBase: GOLD, colorTip: ICE_EDGE, energyBase: 0.45, energyTip: 0.78 }
      );
    }
  }, 'dragon-head-mesh');

  // 2) Heavy articulated roaring lower jaw + flowing chin mane.
  smoothMesh(jaw, material, ({ tube, feather, orb }) => {
    tube(
      [[0, -0.02, -0.24], [0, -0.1, 0.2], [0, -0.08, 0.7]],
      [[0.29, 0.13], [0.23, 0.11], [0.13, 0.068]],
      { radialSegs: 12, tubularSegs: 12, colorFn: () => DEEP_TEAL, energyFn: () => 0.16 }
    );
    orb(0, 0.01, 0.24, 0.15, 0.055, 0.26, GLACIER, 0.84, 10, 8);
    feather({
      origin: [0, -0.12, 0.44],
      dir: [0, -0.78, -0.62],
      normal: [1, 0, 0],
      length: 0.88,
      width: 0.28,
      arch: 0.14,
      colorBase: OCEAN_CYAN,
      colorTip: ICE_EDGE,
      energyBase: 0.24,
      energyTip: 0.8,
      segL: 9,
      segW: 3
    });
    for (const s of [-1, 1]) {
      tube(
        [[s * 0.1, -0.02, 0.56], [s * 0.095, 0.1, 0.58]],
        [0.025, 0.005],
        { radialSegs: 6, tubularSegs: 4, colorFn: () => ICE_EDGE, energyFn: () => 0.68 }
      );
    }
  }, 'dragon-jaw-mesh');

  // 3) Massive dense multi-layered billowing teal-ice flame mane (exact 2× 'crystal-hood'!).
  const manes = [-1, 1].map((side) => {
    const hood = joint(head, 'crystal-hood', side * 0.18, 0.06, -0.2);
    smoothMesh(hood, material, ({ feather }) => {
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        const elev = 0.82 - u * 1.32;
        const len = 1.48 + Math.sin(u * Math.PI) * 0.68;
        feather({
          origin: [side * (0.04 + Math.sin(u * Math.PI) * 0.12), 0.22 - u * 0.44, -u * 0.18],
          dir: [side * (0.56 + 0.2 * Math.sin(u * Math.PI)), elev, -0.88],
          normal: [side * 0.38, 0.76, 0.28],
          length: len,
          width: 0.38 - u * 0.06,
          arch: 0.26,
          sweep: side * 0.24,
          colorBase: i % 2 ? DEEP_TEAL : OCEAN_CYAN,
          colorTip: i % 3 === 0 ? ICE_EDGE : GLACIER,
          energyBase: 0.16,
          energyTip: 0.84,
          segL: 12,
          segW: 3
        });
      }
    }, side === 1 ? 'mane-right' : 'mane-left');
    return { hood, side };
  });

  // 4) Muscular Z-bent clawed dragon forelimbs!
  const leftArm = buildDragonClaw(chest, material, -1);
  const rightArm = buildDragonClaw(chest, material, 1);

  // 5) Heroic sweeping S-curved Eastern Dragon body tapering smoothly to a razor whip tail!
  const bodyPoints = [
    [-0.52, 2.54, 0.38],  // neck root fused seamlessly into skull
    [-0.64, 1.98, 0.16],  // broad proud arched chest
    [-0.14, 1.34, -0.14], // heroic downward plunge
    [0.74, 0.88, -0.26],  // powerful sweeping torso
    [1.62, 0.66, -0.02],  // wide soaring flank
    [2.16, 0.54, 0.58],   // dramatic curve forward
    [1.46, 0.36, 1.32],   // long gliding foreground blade tail
    [0.24, 0.28, 1.62],   // wide sweeping belly highlight curve
    [-1.08, 0.26, 1.42],  // razor whip sweep
    [-2.25, 0.36, 0.88]   // razor-sharp tail tip!
  ];
  const bodyCurve = new THREE.CatmullRomCurve3(
    bodyPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'centripetal',
    0.5
  );

  smoothMesh(root, material, ({ tube, feather }) => {
    // Primary muscular-to-razor dragon spine body with subtle longitudinal musculature ridges.
    tube(
      bodyPoints,
      [0.34, 0.48, 0.44, 0.39, 0.32, 0.25, 0.19, 0.13, 0.072, 0.015],
      {
        radialSegs: 18,
        tubularSegs: 68,
        colorFn: (t) => t < 0.25 ? DEEP_TEAL : t < 0.62 ? OCEAN_CYAN : GLACIER,
        energyFn: (t) => 0.12 + 0.38 * Math.pow(t, 1.5),
        ridgeAmp: 0.055,
        ridgeCount: 7
      }
    );

    // Clearly visible pale glowing segmented belly scutes wrapping down the FRONT/UNDERSIDE!
    const scuteCount = 24;
    for (let i = 0; i < scuteCount; i++) {
      const t = 0.04 + (i / scuteCount) * 0.84;
      const pt = bodyCurve.getPoint(t);
      const tan = bodyCurve.getTangent(t).normalize();
      const radius = 0.46 * (1 - 0.72 * t);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const front = new THREE.Vector3(0, -0.45, 0.89).normalize();
      const c = pt.clone().addScaledVector(front, radius * 0.86);
      const a = c.clone().addScaledVector(side, -radius * 0.76);
      const b = c.clone().addScaledVector(side, radius * 0.76);
      tube(
        [[a.x, a.y, a.z], [c.x, c.y, c.z], [b.x, b.y, b.z]],
        [radius * 0.16, radius * 0.26, radius * 0.16],
        {
          radialSegs: 8,
          tubularSegs: 8,
          colorFn: () => BELLY,
          energyFn: () => 0.38 + 0.25 * t
        }
      );
    }

    // Sweeping, rear-angled, overlapping ice-crystal dorsal blades (NO vertical comb teeth!).
    const spineCount = 24;
    for (let i = 1; i < spineCount; i++) {
      const t = i / spineCount;
      const pt = bodyCurve.getPoint(t);
      const tan = bodyCurve.getTangent(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      // Strongly swept backward along -tan so blades flow dynamically with the dragon!
      const dir = up.clone().multiplyScalar(0.42).addScaledVector(tan, -0.88).normalize();
      const len = (1 - t * 0.56) * (1.06 + 0.18 * Math.sin(i * 1.1));
      feather({
        origin: [pt.x, pt.y + (1 - t) * 0.26, pt.z - 0.08],
        dir: [dir.x, dir.y, dir.z],
        normal: [-tan.z, 0, tan.x],
        length: len,
        width: 0.34 * (1 - t * 0.52),
        arch: 0.16,
        colorBase: DEEP_TEAL,
        colorTip: t > 0.52 ? ICE_EDGE : GLACIER,
        energyBase: 0.2,
        energyTip: 0.86,
        segL: 7,
        segW: 3
      });
    }

    // Flowing razor ice-blade tail fan!
    const tailTip = bodyCurve.getPoint(0.94);
    const tailTan = bodyCurve.getTangent(0.94);
    for (let f = -1; f <= 1; f++) {
      feather({
        origin: [tailTip.x, tailTip.y, tailTip.z],
        dir: [tailTan.x * 0.85 + f * 0.26, 0.26 + Math.abs(f) * 0.24, tailTan.z * 0.85],
        normal: [0, 1, 0],
        length: f === 0 ? 1.24 : 0.84,
        width: 0.26,
        arch: 0.12,
        colorBase: OCEAN_CYAN,
        colorTip: ICE_EDGE,
        energyBase: 0.38,
        energyTip: 0.94,
        segL: 8,
        segW: 2
      });
    }
  }, 'dragon-body-mesh');

  // Compact luminous dragon pearl floating near the chest.
  const core = joint(root, 'frost-heart', -0.26, 1.56, 0.78);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.15, 0.15, 0.15, OCEAN_CYAN, 0.58, 12, 10);
    orb(0, 0, 0, 0.085, 0.085, 0.085, ICE_EDGE, 0.94, 10, 8);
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
        -0.52 + 0.14 * Math.sin(time * 1.3),
        2.02 + 0.14 * breath + 0.26 * tf - (fallen ? 0.5 : 0),
        0.32 + 0.52 * lunge - 0.24 * windup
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

      // Dynamic coiled predatory claw stance (never stiff T-pose!).
      leftArm.rotation.set(-0.28 - 0.42 * windup + 0.58 * lunge - 0.32 * tf, 0.28 + 0.16 * tf, -0.18 - 0.14 * breath);
      rightArm.rotation.set(-0.34 - 0.42 * windup + 0.68 * lunge - 0.32 * tf, -0.28 - 0.16 * tf, 0.18 + 0.14 * breath);

      core.position.set(chest.position.x + 0.26, chest.position.y - 0.46, chest.position.z + 0.46);
      pearlRing.rotation.z = time * (1.2 + rage * 2.2);
      pearlRing.scale.setScalar(1 + 0.24 * rage + 0.2 * tf);
    }
  };
}
