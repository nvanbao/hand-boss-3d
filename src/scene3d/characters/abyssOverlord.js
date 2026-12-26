import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { createAbyssPlateMaterial } from './abyssPlateMaterial.js';
import { smoothMesh } from './smoothGeometry.js';
import { approach } from './stance.js';

const OBSIDIAN = 0x100b18;
const IRON = 0x22172c;
const STEEL = 0x3a2c48;
const CRIMSON_DARK = 0x5c0a1a;
const CRIMSON = 0x9c0e26;
const GOLD = 0xc98228;
const SCARLET = 0xff2846;

function lerpHex(a, b, t) {
  const c1 = new THREE.Color(a);
  const c2 = new THREE.Color(b);
  return c1.lerp(c2, Math.max(0, Math.min(1, t))).getHex();
}

function buildArchdemonWing(b, side) {
  // Smooth organic bat-archdemon wing: muscular bone arm + razor wrist talon + 5 curved finger-spars + veined blood membrane!
  const s = side;
  const wrist = new THREE.Vector3(s * 0.96, 0.92, -0.06);
  // Wing upper arm & forearm spar
  b.tube(
    [[0, 0, 0], [s * 0.36, 0.28, -0.14], [s * 0.68, 0.62, -0.1], wrist],
    [0.11, 0.088, 0.072, 0.068],
    { radialSegs: 8, tubularSegs: 12, colorFn: () => OBSIDIAN, energyFn: t => 0.08 + 0.16 * t }
  );
  // Razor curved crimson-gold wing thumb talon
  b.tube(
    [wrist, [s * 1.06, 1.2, 0.08], [s * 1.22, 1.46, 0.02]],
    [0.056, 0.032, 0.004],
    { radialSegs: 7, tubularSegs: 8, colorFn: t => lerpHex(GOLD, SCARLET, t), energyFn: t => 0.25 + 0.72 * t }
  );

  // 5 graceful arching wing finger rays spanning the dark crimson-veined archdemon wing sail!
  const tips = [
    [s * 2.18, 1.38, -0.22],
    [s * 2.04, 0.28, -0.36],
    [s * 1.66, -0.54, -0.44],
    [s * 1.06, -1.04, -0.48],
    [s * 0.32, -0.96, -0.36]
  ];
  const rays = tips.map(([x, y, z], i) => new THREE.QuadraticBezierCurve3(
    wrist,
    new THREE.Vector3(
      (x + wrist.x) * 0.5 + s * (i === 0 ? 0.14 : 0.08),
      (y + wrist.y) * 0.5 + (i === 0 ? 0.34 : 0.14),
      (z + wrist.z) * 0.5 + 0.08
    ),
    new THREE.Vector3(x, y, z)
  ));

  for (const [i, ray] of rays.entries()) {
    b.tube(ray.getPoints(5), [i === 0 ? 0.068 : 0.044, 0.034, 0.018, 0.003], {
      radialSegs: 6,
      tubularSegs: 11,
      colorFn: t => (t > 0.76 ? CRIMSON : IRON),
      energyFn: t => 0.08 + 0.55 * t * t
    });
  }

  // Stretched scalloped archdemon wing membrane (energy = -1 triggers arterial blood-vein shader!)
  b.sail(rays, {
    segU: 6,
    segV: 9,
    scallop: 0.21,
    camber: 0.11,
    colorBase: 0x13040c,
    colorEdge: 0x7c0b1e,
    energyValue: -1
  });
}

function buildWeapon(b, isScythe) {
  if (isScythe) {
    // Colossal Smooth-Sculpted Blood-Moon Great-Scythe gripped cleanly in hand (0, -0.48, 0.12)
    b.tube(
      [[0, -0.86, -0.52], [0, -0.48, 0.12], [0, 0.22, 1.32]],
      [0.032, 0.038, 0.044],
      { radialSegs: 7, tubularSegs: 12, colorFn: t => lerpHex(OBSIDIAN, IRON, t), energyFn: t => 0.08 + 0.2 * t }
    );
    // Forged gold pommel spike & glowing blood-orb collar
    b.tube([[0, -0.86, -0.52], [0, -1.04, -0.78]], [0.046, 0.004], { radialSegs: 6, tubularSegs: 6, colorFn: () => GOLD, energyFn: () => 0.3 });
    b.orb(0, 0.2, 1.28, 0.075, 0.095, 0.075, SCARLET, 0.96, 10, 8);
    // Sweeping smooth curved Blood-Moon crescent scythe blade
    b.ribbon(
      [[0, 0.24, 1.34], [0.42, 0.14, 1.5], [0.92, -0.14, 1.4], [1.26, -0.58, 1.12], [1.38, -0.92, 0.86]],
      [0.2, 0.3, 0.24, 0.12, 0.008],
      { segL: 16, segW: 3, colorBase: OBSIDIAN, colorTip: CRIMSON, energyBase: 0.16, energyTip: 0.65, normalHint: [0, 0.4, 0.9] }
    );
    // Incandescent arterial crimson plasma edge along the inner crescent curve
    b.ribbon(
      [[0.14, 0.16, 1.3], [0.54, 0.02, 1.44], [0.98, -0.24, 1.34], [1.34, -0.86, 0.9]],
      [0.048, 0.085, 0.072, 0.006],
      { segL: 14, segW: 2, colorBase: CRIMSON, colorTip: SCARLET, energyBase: 0.85, energyTip: 1.0, normalHint: [0, 0.4, 0.9] }
    );
    // Curved upper back-hook talon
    b.tube([[0, 0.24, 1.32], [-0.2, 0.44, 1.44], [-0.34, 0.62, 1.5]], [0.044, 0.026, 0.004], {
      radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(GOLD, SCARLET, t), energyFn: t => 0.35 + 0.6 * t
    });
  } else {
    // Abyssal Soul-Reaver Curved Greatsword gripped in left hand (0, -0.48, 0.12)
    b.tube([[0, -0.64, -0.26], [0, -0.48, 0.14]], [0.034, 0.044], { radialSegs: 7, tubularSegs: 6, colorFn: () => IRON });
    b.tube([[-0.18, -0.46, 0.2], [0, -0.48, 0.24], [0.18, -0.46, 0.2]], [0.014, 0.046, 0.014], { radialSegs: 6, tubularSegs: 8, colorFn: () => GOLD, energyFn: () => 0.28 });
    b.orb(0, -0.48, 0.24, 0.052, 0.062, 0.048, SCARLET, 0.95, 8, 6);
    b.ribbon(
      [[0, -0.48, 0.26], [0.06, -0.34, 0.84], [0.02, -0.14, 1.42], [-0.08, 0.04, 1.82]],
      [0.16, 0.22, 0.14, 0.008],
      { segL: 14, segW: 3, colorBase: OBSIDIAN, colorTip: CRIMSON, energyBase: 0.16, energyTip: 0.72, normalHint: [1, 0, 0] }
    );
    b.ribbon(
      [[0.02, -0.46, 0.32], [0.08, -0.32, 0.88], [0.04, -0.12, 1.44], [-0.07, 0.03, 1.8]],
      [0.04, 0.058, 0.042, 0.005],
      { segL: 12, segW: 2, colorBase: CRIMSON, colorTip: SCARLET, energyBase: 0.88, energyTip: 1.0, normalHint: [1, 0, 0] }
    );
  }
}

/**
 * 6th Final Boss: Huyết Đế (Zero-Plastic Smooth-Sculpted Fallen-Archdemon Sovereign).
 * - 100% smooth-shaded indexed sculpting (smoothGeometry.js) + dedicated abyssPlateMaterial.js (ZERO plastic!)
 * - Organic bat-archdemon wings with stretched scalloped arterial-veined membranes
 * - True 2-joint articulated arms wielding Blood-Moon Great-Scythe & Soul-Reaver Greatsword
 * - Custom dark-eclipse Phase-2 awakening crown (replaces flat awakenedForm shards)
 * - Strictly 11 meshes (<= 12), < 9000 vertex budget, RELIC = 1.
 */
export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createAbyssPlateMaterial();
  const body = joint(root, 'abyss-body', 0, 1.24, 0);
  const head = joint(body, 'abyss-crown', 0, 1.08, 0.08);
  const core = joint(body, 'abyss-heart', 0, 0.56, 0.36);

  // MESH 1: Sculpted V-tapered Obsidian Archdemon Torso, Vampire High Collar, Layered Pauldrons & Tattered War-Cloak
  smoothMesh(body, material, b => {
    // Athletic V-tapered armored chest & narrow waist
    b.tube(
      [[0, -0.3, 0], [0, 0.06, 0.02], [0, 0.48, 0.06], [0, 0.82, 0.05], [0, 0.98, 0.01]],
      [[0.22, 0.19], [0.24, 0.21], [0.46, 0.31], [0.54, 0.32], [0.22, 0.2]],
      { radialSegs: 14, tubularSegs: 16, colorFn: t => lerpHex(OBSIDIAN, IRON, Math.sin(t * Math.PI)), energyFn: t => (t > 0.4 && t < 0.7 ? 0.08 : 0.02) }
    );
    // Layered gothic abdominal bands & forged belt
    for (let i = 0; i < 3; i++) {
      const y = -0.14 + i * 0.12;
      b.tube(
        [[-0.28, y, 0.08], [-0.18, y - 0.03, 0.23], [0, y - 0.05, 0.27], [0.18, y - 0.03, 0.23], [0.28, y, 0.08]],
        [0.042, 0.05, 0.056, 0.05, 0.042],
        { radialSegs: 6, tubularSegs: 10, colorFn: () => (i === 1 ? GOLD : STEEL), energyFn: () => (i === 1 ? 0.22 : 0.06) }
      );
    }
    // Beating Blood-Eclipse Chest Core + obsidian bezel ring
    b.orb(0, 0.54, 0.33, 0.17, 0.2, 0.08, OBSIDIAN, 0.08, 12, 8);
    b.orb(0, 0.54, 0.39, 0.095, 0.13, 0.055, SCARLET, 0.98, 10, 8);

    for (const side of [-1, 1]) {
      // Sculpted Gothic pectoral armor ridges & curved chest vents
      b.feather({
        origin: [side * 0.1, 0.68, 0.3],
        dir: [side * 0.82, 0.22, -0.44],
        normal: [0, 0.2, 0.98],
        length: 0.58,
        width: 0.32,
        arch: 0.09,
        sweep: side * 0.06,
        camber: 0.05,
        colorBase: IRON,
        colorTip: GOLD,
        energyBase: 0.06,
        energyTip: 0.28,
        segL: 8,
        segW: 3
      });
      // Dramatic soaring gothic vampire-emperor mantle collar arcing up behind helm
      b.ribbon(
        [[side * 0.16, 0.8, -0.08], [side * 0.42, 1.08, -0.22], [side * 0.54, 1.4, -0.3], [side * 0.42, 1.62, -0.32]],
        [0.14, 0.22, 0.14, 0.008],
        { segL: 10, segW: 3, colorBase: OBSIDIAN, colorTip: CRIMSON, energyBase: 0.08, energyTip: 0.42, normalHint: [0, 0.2, 1] }
      );
      // Curved layered Gothic Archdemon shoulder pauldrons (2 arched smooth tiers — ZERO square boxes!)
      for (let t = 0; t < 2; t++) {
        b.feather({
          origin: [side * (0.36 + t * 0.06), 0.88 - t * 0.12, 0.02],
          dir: [side * 0.84, -0.28 - t * 0.1, -0.18],
          normal: [0, 0.92, 0.36],
          length: 0.72 - t * 0.1,
          width: 0.36 - t * 0.04,
          arch: 0.18,
          sweep: side * 0.1,
          camber: 0.09,
          colorBase: t === 0 ? OBSIDIAN : CRIMSON_DARK,
          colorTip: GOLD,
          energyBase: 0.06,
          energyTip: 0.36,
          segL: 9,
          segW: 3
        });
      }
      // Flowing tattered dark-crimson imperial war-cloak ribbons draping organically around hovering legs!
      for (let s = 0; s < 3; s++) {
        const sx = side * (0.14 + s * 0.14);
        const sz = 0.2 - s * 0.22;
        b.ribbon(
          [[sx, -0.14, sz], [sx * 1.24, -0.52, sz - 0.1], [sx * 1.44, -0.94, sz - 0.24], [sx * 1.54, -1.24, sz - 0.34]],
          [0.16, 0.2, 0.13, 0.008],
          { segL: 10, segW: 2, colorBase: s === 1 ? CRIMSON_DARK : OBSIDIAN, colorTip: CRIMSON, energyBase: 0.06, energyTip: 0.44, normalHint: [0, 0.15, 1] }
        );
      }
    }
  }, 'abyss-torso-mesh');

  // MESH 2: Sculpted Demon-King Skull-Helm, Fierce Recessed Crimson Eyes & Swept Ribbed Archdemon Horns
  smoothMesh(head, material, b => {
    // Sleek sculpted demon-king helm (narrow menacing jawline -> armored crown)
    b.tube(
      [[0, -0.22, 0.05], [0, -0.02, 0.04], [0, 0.18, 0.01], [0, 0.34, -0.03]],
      [[0.11, 0.13], [0.2, 0.22], [0.22, 0.23], [0.1, 0.12]],
      { radialSegs: 12, tubularSegs: 10, colorFn: t => lerpHex(STEEL, OBSIDIAN, t) }
    );
    // Razor overhanging demonic brow-hood & central crown horn
    b.tube([[0, 0.18, 0.18], [0, 0.38, 0.14], [0, 0.56, 0.04]], [0.052, 0.03, 0.004], {
      radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(GOLD, SCARLET, t), energyFn: t => 0.22 + 0.68 * t
    });
    b.orb(0, 0.17, 0.24, 0.036, 0.06, 0.03, SCARLET, 0.96, 8, 6);

    for (const side of [-1, 1]) {
      // Swept majestic twin ribbed Archdemon Emperor Horns!
      b.tube(
        [[side * 0.13, 0.2, 0.06], [side * 0.34, 0.42, -0.06], [side * 0.54, 0.74, -0.18], [side * 0.48, 1.06, -0.12], [side * 0.36, 1.24, -0.02]],
        [0.072, 0.06, 0.042, 0.022, 0.004],
        { radialSegs: 8, tubularSegs: 14, ridgeAmp: 0.14, ridgeCount: 5, colorFn: t => lerpHex(OBSIDIAN, t > 0.7 ? SCARLET : GOLD, t), energyFn: t => 0.08 + 0.65 * (t ** 2) }
      );
      // Swept angular armored cheek-wings framing dark visor
      b.feather({
        origin: [side * 0.12, 0.04, 0.19],
        dir: [side * 0.62, 0.26, -0.74],
        normal: [side * 0.85, 0.2, 0.48],
        length: 0.52,
        width: 0.2,
        arch: 0.08,
        sweep: 0.06,
        camber: 0.03,
        colorBase: IRON,
        colorTip: GOLD,
        energyBase: 0.06,
        energyTip: 0.26,
        segL: 7,
        segW: 2
      });
      // Piercing blazing crimson demon slit eye tucked beneath brow
      b.orb(side * 0.1, 0.02, 0.22, 0.055, 0.024, 0.032, SCARLET, 1.0, 8, 6);
    }
  }, 'abyss-head-mesh');

  // MESHES 3 & 4: Two Colossal Organic Bat-Archdemon Wings (bone spars + stretched crimson-veined membranes!)
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * 0.32, 0.74, -0.22);
    smoothMesh(wing, material, b => buildArchdemonWing(b, side), 'abyss-wing-mesh');
    wings.push({ wing, side });
  }

  // MESHES 5..8: Two TRUE 2-JOINT ARTICULATED ARMS (shoulder -> elbow + sculpted Scythe / Greatsword!)
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * 0.66, 0.74, 0.04);
    const elbow = joint(shoulder, 'abyss-elbow', side * 0.1, -0.52, 0.02);
    const blade = joint(elbow, 'abyss-blade', 0, -0.48, 0.12);

    smoothMesh(shoulder, material, b => {
      b.tube([[0, 0.06, 0], [side * 0.04, -0.24, 0.02], [side * 0.08, -0.5, 0.02]], [0.15, 0.125, 0.105], {
        radialSegs: 10, tubularSegs: 8, colorFn: t => lerpHex(OBSIDIAN, IRON, t), energyFn: t => 0.06 + 0.14 * t
      });
      b.orb(side * 0.11, -0.22, 0.09, 0.038, 0.09, 0.035, SCARLET, 0.85, 7, 6);
    }, 'abyss-upper-arm');

    smoothMesh(elbow, material, b => {
      b.tube([[0, 0.04, 0], [0, -0.24, 0.04], [0, -0.48, 0.08]], [0.11, 0.115, 0.09], {
        radialSegs: 10, tubularSegs: 8, colorFn: t => lerpHex(IRON, STEEL, t), energyFn: t => 0.06 + 0.18 * t
      });
      // Spiked gothic elbow-blade fin
      b.feather({
        origin: [side * 0.06, -0.02, -0.06],
        dir: [side * 0.35, 0.45, -0.82],
        normal: [side, 0, 0],
        length: 0.36,
        width: 0.14,
        arch: 0.04,
        sweep: 0.04,
        camber: 0.02,
        colorBase: OBSIDIAN,
        colorTip: GOLD,
        energyBase: 0.1,
        energyTip: 0.4,
        segL: 6,
        segW: 2
      });
      buildWeapon(b, side === -1);
    }, 'abyss-forearm-weapon');

    arms.push({ shoulder, elbow, blade, side });
  }

  // MESHES 9 & 10: Smooth Sculpted Floating Predator Legs (anatomical bent thigh -> knee crest -> tapered greave!)
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(body, 'abyss-leg', side * 0.24, -0.22, 0);
    smoothMesh(leg, material, b => {
      b.tube(
        [[0, 0.06, 0], [side * 0.02, -0.24, 0.07], [side * 0.01, -0.52, 0.14], [0, -0.82, 0.04], [0, -1.06, -0.04]],
        [0.16, 0.135, 0.115, 0.095, 0.072],
        { radialSegs: 10, tubularSegs: 12, colorFn: t => lerpHex(OBSIDIAN, IRON, t), energyFn: t => (t > 0.35 && t < 0.6 ? 0.14 : 0.04) }
      );
      // Curved gothic armored knee talon & glowing crimson gem
      b.feather({
        origin: [0, -0.44, 0.18],
        dir: [0, -0.45, 0.88],
        normal: [0, 0.88, 0.45],
        length: 0.24,
        width: 0.16,
        arch: 0.05,
        sweep: 0,
        camber: 0.04,
        colorBase: GOLD,
        colorTip: CRIMSON,
        energyBase: 0.18,
        energyTip: 0.55,
        segL: 6,
        segW: 2
      });
      b.orb(0, -0.46, 0.24, 0.036, 0.065, 0.03, SCARLET, 0.92, 7, 6);
    }, 'abyss-leg-mesh');
    legs.push({ leg, side });
  }

  // MESH 11: Custom Phase-2 Sculpted Blood-Moon Eclipse Crown (replaces crude awakenedForm flat diamonds!)
  const eclipse = joint(body, 'ascension-abyss', 0, 0.86, -0.48);
  smoothMesh(eclipse, material, b => {
    const ringPts = [];
    const innerPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ringPts.push([Math.cos(a) * 1.48, Math.sin(a) * 1.48, -0.04]);
      innerPts.push([Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0.02]);
    }
    b.tube(ringPts, [0.052, 0.052], { radialSegs: 6, tubularSegs: 24, capStart: false, capEnd: false, colorFn: () => OBSIDIAN, energyFn: () => 0.2 });
    b.tube(innerPts, [0.026, 0.026], { radialSegs: 6, tubularSegs: 24, capStart: false, capEnd: false, colorFn: () => SCARLET, energyFn: () => 0.95 });
    // 8 sleek curved obsidian-crimson crescent spikes orbiting tangentially around the Blood Eclipse!
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      b.tube(
        [
          [ca * 1.48, sa * 1.48, -0.02],
          [ca * 1.72 + tx * 0.16, sa * 1.72 + ty * 0.16, 0.02],
          [ca * 1.98 + tx * 0.42, sa * 1.98 + ty * 0.42, 0.05]
        ],
        [0.055, 0.036, 0.004],
        { radialSegs: 6, tubularSegs: 7, colorFn: t => lerpHex(OBSIDIAN, SCARLET, t), energyFn: t => 0.22 + 0.78 * t }
      );
    }
  }, 'abyss-eclipse-crown');
  eclipse.visible = false;

  function awaken(time, rage, windup, hit) {
    eclipse.visible = rage > 0.018;
    const sc = 0.25 + 0.85 * rage;
    eclipse.scale.set(sc * (1 + 0.08 * windup), sc * (1 + 0.04 * Math.sin(time * 3.2)), sc);
    eclipse.rotation.z = time * (0.45 + 0.85 * rage + 1.2 * windup);
    eclipse.rotation.x = 0.14 * windup - 0.18 * hit;
  }

  return {
    root,
    head,
    core,
    material,
    awaken,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      const breath = Math.sin(time * (2.3 + rage * 1.3));
      const sway = Math.cos(time * 1.45);
      const hover = fallen ? -0.44 : 0.18 + 0.085 * breath + 0.22 * rage + 0.15 * windup;

      body.position.y = approach(body.position.y, 1.24 + hover, 8, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.12 : stunned ? 0.44 : strike ? 0.34 : 0.1 - 0.2 * windup + 0.035 * breath, 10, dt);
      body.rotation.y = approach(body.rotation.y, 0.15 * sway + action.hit * action.side * 0.42, 10, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? 0.18 * Math.sin(time * 9) : 0.04 * sway, 9, dt);

      head.rotation.x = approach(head.rotation.x, fallen || stunned ? 0.54 : 0.04 + 0.22 * windup - 0.16 * rage - 0.03 * breath, 10, dt);
      head.rotation.y = approach(head.rotation.y, -0.14 * sway + Math.sin(time * 1.1) * 0.12, 9, dt);

      // Majestic organic Archdemon bat-wing breathing & wide Phase-2 flare!
      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.5 + rage * 1.8) + side * 0.2);
        const sweepY = fallen ? -0.56 : 0.22 + 0.16 * beat + 0.42 * windup + 0.3 * rage - 0.42 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * sweepY, 9, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (0.05 + 0.14 * beat + 0.22 * rage), 9, dt);
        wing.rotation.x = approach(wing.rotation.x, -0.08 + 0.1 * beat + 0.16 * windup, 9, dt);
        const wingSpan = 1 + 0.18 * rage + 0.1 * windup;
        wing.scale.setScalar(approach(wing.scale.x, wingSpan, 7, dt));
      }

      // True 2-joint articulated shoulder + elbow scythe/greatsword combat motion!
      for (const { shoulder, elbow, side } of arms) {
        const lead = side === action.side;
        const rightScythe = side === -1;
        const restLift = rightScythe ? -0.26 : -0.44;
        const lift = fallen || stunned
          ? 0.42
          : restLift + 0.06 * breath - windup * (lead ? 1.85 : 1.1) - action.hit * (lead ? 1.3 : 0.6) - (strike ? 0.3 : 0);
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (0.2 + 0.46 * windup - action.hit * (lead ? 1.0 : 0.5)), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (0.22 + 0.14 * rage + 0.32 * windup + 0.05 * breath), 11, dt);
        const elbowFlex = fallen ? -0.15 : -(rightScythe ? 0.56 : 0.84) - 0.26 * windup + 0.54 * action.hit;
        elbow.rotation.x = approach(elbow.rotation.x, elbowFlex, 12, dt);
        elbow.rotation.z = approach(elbow.rotation.z, side * (0.08 + 0.22 * action.hit), 11, dt);
      }

      // Asymmetrical hovering predator leg posture
      for (const { leg, side } of legs) {
        const basePitch = side < 0 ? -0.26 + 0.06 * breath : 0.22 - 0.05 * breath;
        leg.rotation.x = approach(leg.rotation.x, fallen ? -0.45 : basePitch - 0.12 * rage + 0.08 * windup * side, 8, dt);
        leg.rotation.z = approach(leg.rotation.z, side * (0.07 + 0.03 * rage), 8, dt);
      }
    }
  };
}
