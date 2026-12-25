import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createDragonScaleMaterial } from './dragonScaleMaterial.js';
import { createHaloMaterial } from './spiritMaterial.js';

// Palette directly matching the Oriental Frost Dragon (Băng Long) concept art:
// Iridescent sapphire + turquoise + amethyst scales, violet-magenta-cyan crystals, pearl belly.
const ABYSS = 0x0d2144;
const SAPPHIRE = 0x16447c;
const TURQUOISE = 0x22a8bd;
const ELECTRIC_CYAN = 0x62f2ff;
const ICE_WHITE = 0xdffbff;
const AMETHYST = 0x8b4fe8;
const MAGENTA = 0xd462f5;
const BELLY = 0xd2f3ff;

/**
 * Powerful Eastern Dragon leg with muscular Z-bent thigh/forearm,
 * frosted elbow crystal plumes, and FIVE curved translucent ice-crystal claws!
 */
function buildDragonLeg(parent, material, side, pos, scale = 1, label = 'arm', cradleOrb = false) {
  const limb = joint(parent, `dragon-${label}-${side === 1 ? 'r' : 'l'}`, pos[0], pos[1], pos[2]);
  limb.scale.setScalar(scale);
  let palmSocket = null;
  smoothMesh(limb, material, ({ tube, orb, feather }) => {
    orb(side * 0.05, 0.02, 0.0, 0.22, 0.2, 0.2, TURQUOISE, 0.16, 12, 10);
    const elbowPt = cradleOrb ? [side * 0.56, -0.34, 0.24] : [side * 0.58, -0.44, 0.16];
    const wristPt = cradleOrb ? [side * 0.72, -0.14, 0.68] : [side * 0.48, -0.62, 0.58];
    const palmPt = cradleOrb ? [side * 0.74, -0.02, 0.86] : [side * 0.44, -0.72, 0.76];
    tube(
      [[0, 0.02, 0.0], [side * 0.36, -0.18, -0.04], elbowPt, wristPt, palmPt],
      [0.2, 0.165, 0.145, 0.118, 0.105],
      {
        radialSegs: 14,
        tubularSegs: 20,
        colorFn: (t) => t < 0.35 ? SAPPHIRE : t < 0.76 ? TURQUOISE : AMETHYST,
        energyFn: (t) => 0.08 + 0.26 * t,
        ridgeAmp: 0.045,
        ridgeCount: 5
      }
    );

    // Swept translucent crystal plumes trailing from the elbow.
    for (let k = 0; k < 4; k++) {
      feather({
        origin: [elbowPt[0] - side * 0.04, elbowPt[1] + 0.06 - k * 0.06, elbowPt[2] - 0.08],
        dir: [side * (0.4 + k * 0.06), 0.2 - k * 0.16, -0.9],
        normal: [side * 0.2, 0.94, 0.16],
        length: 0.72 - k * 0.09,
        width: 0.16,
        arch: 0.12,
        colorBase: k % 2 ? AMETHYST : TURQUOISE,
        colorTip: k % 2 ? MAGENTA : ELECTRIC_CYAN,
        energyBase: 0.36,
        energyTip: 0.92,
        segL: 8,
        segW: 2
      });
    }

    // Thick paw palm + FIVE curved translucent ice-crystal talons (4 front + 1 opposing thumb).
    orb(palmPt[0], palmPt[1], palmPt[2], 0.12, 0.1, 0.12, ELECTRIC_CYAN, 0.34, 10, 8);
    for (let f = 0; f < 4; f++) {
      const spread = (f - 1.5) * 0.095 * side;
      if (cradleOrb) {
        // Curved UPWARD cradling fingers gripping around the glowing Dragon Pearl!
        tube(
          [
            [palmPt[0] + spread * 0.75, palmPt[1] - 0.02, palmPt[2] + 0.06],
            [palmPt[0] + spread * 1.45, palmPt[1] + 0.08, palmPt[2] + 0.2],
            [palmPt[0] + spread * 1.35, palmPt[1] + 0.28, palmPt[2] + 0.24],
            [palmPt[0] + spread * 0.9, palmPt[1] + 0.38, palmPt[2] + 0.12]
          ],
          [0.044, 0.03, 0.017, 0.005],
          { radialSegs: 8, tubularSegs: 10, colorFn: (t) => t < 0.45 ? ELECTRIC_CYAN : ICE_WHITE, energyFn: (t) => 0.48 + 0.48 * t }
        );
      } else {
        // Fierce DOWNWARD hooked predatory claws.
        tube(
          [
            [palmPt[0] + spread * 0.7, palmPt[1] + 0.02, palmPt[2] + 0.05],
            [palmPt[0] + spread * 1.2, palmPt[1] - 0.04, palmPt[2] + 0.24],
            [palmPt[0] + spread * 1.25, palmPt[1] - 0.26, palmPt[2] + 0.28],
            [palmPt[0] + spread * 1.0, palmPt[1] - 0.38, palmPt[2] + 0.16]
          ],
          [0.044, 0.03, 0.016, 0.005],
          { radialSegs: 8, tubularSegs: 9, colorFn: (t) => t < 0.45 ? AMETHYST : ELECTRIC_CYAN, energyFn: (t) => 0.44 + 0.5 * t }
        );
      }
    }
    // 5th claw: opposing dewclaw thumb!
    tube(
      cradleOrb
        ? [[palmPt[0] - side * 0.08, palmPt[1] + 0.02, palmPt[2] + 0.02],
           [palmPt[0] - side * 0.22, palmPt[1] + 0.16, palmPt[2] + 0.1],
           [palmPt[0] - side * 0.18, palmPt[1] + 0.32, palmPt[2] + 0.06]]
        : [[palmPt[0] - side * 0.08, palmPt[1] - 0.04, palmPt[2] + 0.02],
           [palmPt[0] - side * 0.22, palmPt[1] - 0.18, palmPt[2] + 0.14],
           [palmPt[0] - side * 0.2, palmPt[1] - 0.34, palmPt[2] + 0.04]],
      [0.04, 0.025, 0.005],
      { radialSegs: 7, tubularSegs: 7, colorFn: () => ICE_WHITE, energyFn: (t) => 0.55 + 0.4 * t }
    );
  }, `dragon-${label}-mesh-${side === 1 ? 'r' : 'l'}`);

  if (cradleOrb) {
    palmSocket = joint(limb, 'pearl-socket', side * 0.74, 0.18, 0.96);
  }
  return { limb, palmSocket };
}

/**
 * Massive branching crystalline antlers glowing amethyst-purple -> magenta -> electric cyan!
 */
function buildCrystalAntler(b, s) {
  b.tube(
    [
      [s * 0.15, 0.2, -0.06],
      [s * 0.38, 0.56, -0.32],
      [s * 0.68, 1.0, -0.58],
      [s * 0.58, 1.56, -0.82],
      [s * 0.4, 2.08, -0.98]
    ],
    [0.12, 0.09, 0.066, 0.042, 0.01],
    {
      radialSegs: 12,
      tubularSegs: 20,
      colorFn: (t) => t < 0.35 ? AMETHYST : t < 0.68 ? MAGENTA : ELECTRIC_CYAN,
      energyFn: (t) => 0.52 + 0.44 * t
    }
  );
  b.tube(
    [[s * 0.42, 0.64, -0.36], [s * 0.66, 0.98, -0.1], [s * 0.58, 1.4, 0.04]],
    [0.068, 0.04, 0.008],
    { radialSegs: 9, tubularSegs: 12, colorFn: (t) => t < 0.5 ? MAGENTA : ELECTRIC_CYAN, energyFn: (t) => 0.58 + 0.38 * t }
  );
  b.tube(
    [[s * 0.64, 1.06, -0.6], [s * 1.04, 1.32, -0.6], [s * 1.18, 1.74, -0.68]],
    [0.06, 0.034, 0.008],
    { radialSegs: 9, tubularSegs: 12, colorFn: (t) => t < 0.5 ? AMETHYST : ICE_WHITE, energyFn: (t) => 0.6 + 0.36 * t }
  );
  b.tube(
    [[s * 0.56, 1.5, -0.8], [s * 0.86, 1.76, -1.04], [s * 0.78, 2.06, -1.2]],
    [0.048, 0.025, 0.006],
    { radialSegs: 8, tubularSegs: 10, colorFn: () => ELECTRIC_CYAN, energyFn: () => 0.88 }
  );
}

/**
 * Thần Long Băng Vực / Băng Long (Oriental Frost Dragon):
 * - Multi-layered muscular S-curve with iridescent sapphire/turquoise/amethyst 3D scales!
 * - 4 powerful legs with 5-toed ice-crystal claws; front right claw CRADLES the swirling Frost Pearl!
 * - Branching amethyst-cyan crystal antlers, dense frosted crystal mane, glowing turquoise eyes,
 *   sprawling violet/magenta/cyan dorsal crystal fins, ornate 5-plume crystal tail fan,
 *   orbiting glowing runic ring & anti-gravity floating ice shards!
 * - Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  const material = createDragonScaleMaterial(0x5eeeff, 0x9b5de5, 1.24);
  const haloMat = createHaloMaterial(0x69f2ff, 0.44);
  const violetHaloMat = createHaloMaterial(0xc07dff, 0.38);

  const chest = joint(root, 'dragon-chest', -0.96, 2.22, 0.22);
  const head = joint(chest, 'dragon-skull', 0, 0.44, 0.44);
  const jaw = joint(head, 'fang-jaw', 0, -0.09, 0.06);

  // 1) Regal Oriental dragon head with amethyst-cyan crystal antlers, turquoise eyes & flowing whiskers.
  smoothMesh(head, material, (b) => {
    const { tube, orb, feather, ribbon } = b;
    tube(
      [[0, -0.02, -0.36], [0, 0.14, -0.08], [0, 0.17, 0.22], [0, 0.08, 0.6], [0, 0.16, 0.9]],
      [[0.38, 0.3], [0.44, 0.3], [0.32, 0.24], [0.23, 0.15], [0.19, 0.13]],
      {
        radialSegs: 16,
        tubularSegs: 20,
        colorFn: (t) => t < 0.28 ? ABYSS : t < 0.7 ? SAPPHIRE : TURQUOISE,
        energyFn: (t) => t > 0.78 ? 0.28 : 0.06
      }
    );
    orb(0, 0.26, 0.2, 0.13, 0.14, 0.24, AMETHYST, 0.72, 12, 10);
    tube(
      [[0, 0.26, 0.22], [0, 0.16, 0.62], [0, 0.23, 0.86]],
      [0.075, 0.055, 0.07],
      { radialSegs: 10, tubularSegs: 10, colorFn: () => ELECTRIC_CYAN, energyFn: () => 0.48 }
    );

    for (const s of [-1, 1]) {
      buildCrystalAntler(b, s);

      tube(
        [[s * 0.12, 0.25, 0.42], [s * 0.31, 0.35, 0.18], [s * 0.46, 0.31, -0.18]],
        [0.068, 0.09, 0.055],
        { radialSegs: 10, tubularSegs: 12, colorFn: (t) => t < 0.5 ? AMETHYST : TURQUOISE, energyFn: () => 0.52 }
      );
      orb(s * 0.27, 0.2, 0.25, 0.078, 0.038, 0.12, ELECTRIC_CYAN, 1.0, 10, 8);

      for (let j = 0; j < 3; j++) {
        feather({
          origin: [s * 0.25, 0.07 - j * 0.11, 0.2 - j * 0.1],
          dir: [s * (0.74 + j * 0.05), -0.06 - j * 0.18, -0.66],
          normal: [0, 1, 0],
          length: 0.96 - j * 0.14,
          width: 0.24,
          arch: 0.14,
          colorBase: j === 0 ? AMETHYST : TURQUOISE,
          colorTip: j === 0 ? MAGENTA : ELECTRIC_CYAN,
          energyBase: 0.38,
          energyTip: 0.9,
          segL: 9,
          segW: 2
        });
      }
      tube(
        [[s * 0.11, 0.01, 0.76], [s * 0.115, -0.17, 0.78], [s * 0.09, -0.29, 0.72]],
        [0.034, 0.02, 0.004],
        { radialSegs: 7, tubularSegs: 6, colorFn: () => ICE_WHITE, energyFn: () => 0.88 }
      );
      ribbon(
        [
          [s * 0.15, 0.1, 0.8],
          [s * 0.58, 0.02, 0.64],
          [s * 1.02, 0.2, 0.14],
          [s * 1.44, -0.04, -0.36],
          [s * 1.74, 0.24, -0.82]
        ],
        [0.038, 0.062, 0.05, 0.03, 0.006],
        { segL: 18, segW: 2, colorBase: ELECTRIC_CYAN, colorTip: MAGENTA, energyBase: 0.62, energyTip: 0.9 }
      );
    }
  }, 'dragon-head-mesh');

  // 2) Roaring articulated jaw + dense crystalline frost beard.
  smoothMesh(jaw, material, ({ tube, feather, orb }) => {
    tube(
      [[0, -0.02, -0.22], [0, -0.1, 0.2], [0, -0.08, 0.7]],
      [[0.28, 0.12], [0.22, 0.1], [0.12, 0.065]],
      { radialSegs: 12, tubularSegs: 12, colorFn: () => SAPPHIRE, energyFn: () => 0.08 }
    );
    orb(0, 0.0, 0.24, 0.15, 0.055, 0.25, ELECTRIC_CYAN, 0.9, 10, 8);
    feather({
      origin: [0, -0.12, 0.44],
      dir: [0, -0.78, -0.62],
      normal: [1, 0, 0],
      length: 0.88,
      width: 0.28,
      arch: 0.14,
      colorBase: AMETHYST,
      colorTip: ELECTRIC_CYAN,
      energyBase: 0.42,
      energyTip: 0.9,
      segL: 9,
      segW: 3
    });
  }, 'dragon-jaw-mesh');

  // 3) Dense sprawling crystalline mane in violet -> magenta -> electric-cyan (exact 2× 'crystal-hood'!).
  const manes = [-1, 1].map((side) => {
    const hood = joint(head, 'crystal-hood', side * 0.18, 0.06, -0.18);
    smoothMesh(hood, material, ({ feather }) => {
      for (let i = 0; i < 11; i++) {
        const u = i / 10;
        const elev = 0.86 - u * 1.38;
        const len = 1.52 + Math.sin(u * Math.PI) * 0.66;
        feather({
          origin: [side * (0.04 + Math.sin(u * Math.PI) * 0.12), 0.24 - u * 0.46, -u * 0.18],
          dir: [side * (0.54 + 0.22 * Math.sin(u * Math.PI)), elev, -0.88],
          normal: [side * 0.36, 0.76, 0.26],
          length: len,
          width: 0.36 - u * 0.05,
          arch: 0.26,
          sweep: side * 0.22,
          colorBase: i % 2 ? AMETHYST : TURQUOISE,
          colorTip: i % 3 === 0 ? MAGENTA : ELECTRIC_CYAN,
          energyBase: 0.48,
          energyTip: 0.94,
          segL: 12,
          segW: 3
        });
      }
    }, side === 1 ? 'mane-right' : 'mane-left');
    return { hood, side };
  });

  // 4) FOUR powerful legs with 5-toed ice-crystal claws!
  const frontL = buildDragonLeg(chest, material, -1, [-0.32, -0.1, 0.14], 1.0, 'arm', false);
  const frontR = buildDragonLeg(chest, material, 1, [0.3, -0.06, 0.16], 1.02, 'arm', true);
  const hindL = buildDragonLeg(root, material, -1, [1.24, 0.98, 0.18], 0.92, 'leg', false);
  const hindR = buildDragonLeg(root, material, 1, [1.66, 0.84, -0.2], 0.92, 'leg', false);

  // Swirling glowing Frost Pearl cradled right inside the front-right 5-toed claw!
  const core = joint(frontR.palmSocket, 'frost-heart', 0, 0, 0);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.22, 0.22, 0.22, ELECTRIC_CYAN, 0.76, 14, 12);
    orb(0, 0, 0, 0.12, 0.12, 0.12, ICE_WHITE, 1.0, 12, 10);
  }, 'frost-pearl-mesh');
  const pearlRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.016, 8, 40), haloMat);
  const pearlRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 8, 40), violetHaloMat);
  pearlRing.rotation.x = Math.PI * 0.42;
  pearlRing2.rotation.y = Math.PI * 0.45;
  core.add(pearlRing, pearlRing2);

  // 5) Majestic heavily textured multi-layered S-curve body (weight, muscle & volume!).
  const bodyPoints = [
    [-0.96, 2.62, 0.36],
    [-0.94, 2.02, 0.14],
    [-0.24, 1.38, -0.14],
    [0.64, 1.04, -0.26],
    [1.54, 1.24, -0.02],
    [2.18, 0.84, 0.56],
    [1.62, 0.46, 1.34],
    [0.36, 0.34, 1.68],
    [-1.08, 0.32, 1.48],
    [-2.42, 0.56, 0.96]
  ];
  const bodyCurve = new THREE.CatmullRomCurve3(
    bodyPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'centripetal',
    0.5
  );

  smoothMesh(root, material, ({ tube, feather }) => {
    tube(
      bodyPoints,
      [0.27, 0.36, 0.34, 0.3, 0.27, 0.22, 0.17, 0.12, 0.068, 0.018],
      {
        radialSegs: 20,
        tubularSegs: 92,
        colorFn: (t) => t < 0.26 ? SAPPHIRE : t < 0.6 ? TURQUOISE : AMETHYST,
        energyFn: (t) => 0.04 + 0.22 * Math.pow(t, 1.65)
      }
    );

    const bellyPts = bodyPoints.map(([x, y, z], i) => {
      const drop = [0.17, 0.23, 0.22, 0.19, 0.17, 0.14, 0.1, 0.072, 0.04, 0.01][i];
      return [x, Math.max(0.08, y - drop), z + 0.11];
    });
    tube(
      bellyPts,
      [0.13, 0.18, 0.17, 0.145, 0.13, 0.105, 0.078, 0.052, 0.028, 0.008],
      {
        radialSegs: 12,
        tubularSegs: 68,
        colorFn: () => BELLY,
        energyFn: (t) => 0.42 + 0.28 * t
      }
    );

    // Sprawling translucent crystalline dorsal fins glowing violet -> magenta -> electric ice-blue!
    const spineCount = 32;
    for (let i = 1; i < spineCount; i++) {
      const t = i / spineCount;
      const pt = bodyCurve.getPoint(t);
      const tan = bodyCurve.getTangent(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const dir = up.clone().multiplyScalar(0.46).addScaledVector(tan, -0.88).normalize();
      const len = (1 - t * 0.5) * (1.08 + 0.2 * Math.sin(i * 1.1));
      feather({
        origin: [pt.x, pt.y + (1 - t) * 0.22, pt.z - 0.04],
        dir: [dir.x, dir.y, dir.z],
        normal: [-tan.z, 0, tan.x],
        length: len,
        width: 0.3 * (1 - t * 0.46),
        arch: 0.16,
        colorBase: i % 2 ? AMETHYST : MAGENTA,
        colorTip: i % 3 === 0 ? ICE_WHITE : ELECTRIC_CYAN,
        energyBase: 0.52,
        energyTip: 0.96,
        segL: 7,
        segW: 3
      });
    }

    // Ornate 5-plume flowing ice-crystal tail fan!
    const tailTip = bodyCurve.getPoint(0.95);
    const tailTan = bodyCurve.getTangent(0.95);
    for (let f = -2; f <= 2; f++) {
      feather({
        origin: [tailTip.x, tailTip.y, tailTip.z],
        dir: [tailTan.x * 0.8 + f * 0.28, 0.28 + (2 - Math.abs(f)) * 0.14, tailTan.z * 0.8 + f * 0.18],
        normal: [0, 1, 0],
        length: f === 0 ? 1.48 : Math.abs(f) === 1 ? 1.12 : 0.78,
        width: f === 0 ? 0.3 : 0.22,
        arch: 0.16,
        colorBase: f % 2 ? MAGENTA : AMETHYST,
        colorTip: f === 0 ? ICE_WHITE : ELECTRIC_CYAN,
        energyBase: 0.54,
        energyTip: 0.98,
        segL: 10,
        segW: 3
      });
    }
  }, 'dragon-body-mesh');

  // Anti-gravity orbiting runic ring + floating crystal shards!
  const auraGroup = joint(root, 'frost-runic-aura', 0.25, 1.15, 0.3);
  const runicOuter = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.022, 8, 64), haloMat);
  const runicInner = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.016, 8, 56), violetHaloMat);
  runicOuter.rotation.x = Math.PI * 0.44;
  runicInner.rotation.set(Math.PI * 0.32, Math.PI * 0.28, 0);
  auraGroup.add(runicOuter, runicInner);

  smoothMesh(auraGroup, material, ({ orb }) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 1.9 + (i % 3) * 0.42;
      const y = (i % 4 - 1.5) * 0.58;
      orb(Math.cos(a) * r, y, Math.sin(a) * r, 0.06, 0.18, 0.05, i % 2 ? MAGENTA : ELECTRIC_CYAN, 0.92, 6, 4);
    }
  }, 'floating-ice-shards');

  let lunge = 0;
  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      material.uniforms.uTime.value = time;
      haloMat.uniforms.uTime.value = time;
      violetHaloMat.uniforms.uTime.value = time;
      haloMat.uniforms.strength.value = 0.78 + 0.65 * rage + 0.45 * windup;
      violetHaloMat.uniforms.strength.value = 0.72 + 0.6 * rage;

      lunge = approach(lunge, action.hit, strike ? 28 : 10, dt);
      const tf = action.transform || 0;
      const breath = Math.sin(time * (1.85 + rage * 0.75));

      root.position.y = fallen ? -0.45 : 0.16 * breath + 0.3 * tf;
      chest.position.set(
        -0.96 + 0.12 * Math.sin(time * 1.3),
        2.22 + 0.14 * breath + 0.26 * tf - (fallen ? 0.5 : 0),
        0.22 + 0.5 * lunge - 0.24 * windup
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

      frontL.limb.rotation.set(-0.26 - 0.4 * windup + 0.56 * lunge - 0.3 * tf, 0.26 + 0.14 * tf, -0.16 - 0.12 * breath);
      frontR.limb.rotation.set(-0.22 - 0.2 * windup + 0.34 * lunge - 0.18 * tf, -0.22, 0.14 + 0.1 * breath);
      hindL.limb.rotation.set(-0.22 - 0.2 * breath, 0.24, -0.14);
      hindR.limb.rotation.set(-0.26 + 0.2 * breath, -0.24, 0.14);

      pearlRing.rotation.z = time * (1.8 + rage * 2.4);
      pearlRing2.rotation.x = -time * (1.4 + rage * 1.9);
      runicOuter.rotation.z = time * (0.45 + rage * 0.9);
      runicInner.rotation.z = -time * (0.65 + rage * 1.2);
      auraGroup.position.y = 1.15 + 0.12 * Math.sin(time * 1.6);
      auraGroup.rotation.y = time * (0.28 + rage * 0.65);
    }
  };
}
