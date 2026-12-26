import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { createAbyssPlateMaterial } from './abyssPlateMaterial.js';
import { smoothMesh } from './smoothGeometry.js';
import { approach } from './stance.js';

const OBSIDIAN = 0x16131f;
const STEEL_DARK = 0x352e45;
const STEEL_EDGE = 0x5d526e;
const CRIMSON_DARK = 0x540a16;
const CRIMSON = 0x990e24;
const BRONZE = 0xa87830;
const SCARLET = 0xf01c34;

function lerpHex(a, b, t) {
  const c1 = new THREE.Color(a);
  const c2 = new THREE.Color(b);
  return c1.lerp(c2, Math.max(0, Math.min(1, t))).getHex();
}

function buildArchdemonWing(b, side) {
  const s = side;
  const wrist = new THREE.Vector3(s * 0.94, 0.88, -0.06);
  // Muscular dark bat wing arm spar
  b.tube(
    [[0, 0, 0], [s * 0.36, 0.28, -0.14], [s * 0.68, 0.6, -0.1], wrist],
    [0.105, 0.084, 0.068, 0.064],
    { radialSegs: 8, tubularSegs: 12, colorFn: () => OBSIDIAN, energyFn: () => 0.02 }
  );
  // Sharp antique bronze wing-elbow talon claw
  b.tube(
    [wrist, [s * 1.04, 1.16, 0.08], [s * 1.18, 1.4, 0.02]],
    [0.052, 0.028, 0.004],
    { radialSegs: 7, tubularSegs: 8, colorFn: t => lerpHex(BRONZE, STEEL_EDGE, t), energyFn: () => 0.08 }
  );

  const tips = [
    [s * 2.12, 1.32, -0.22],
    [s * 1.98, 0.24, -0.34],
    [s * 1.62, -0.52, -0.42],
    [s * 1.02, -0.98, -0.44],
    [s * 0.3, -0.9, -0.34]
  ];
  const rays = tips.map(([x, y, z], i) => new THREE.QuadraticBezierCurve3(
    wrist,
    new THREE.Vector3(
      (x + wrist.x) * 0.5 + s * (i === 0 ? 0.14 : 0.08),
      (y + wrist.y) * 0.5 + (i === 0 ? 0.32 : 0.12),
      (z + wrist.z) * 0.5 + 0.08
    ),
    new THREE.Vector3(x, y, z)
  ));

  for (const [i, ray] of rays.entries()) {
    b.tube(ray.getPoints(5), [i === 0 ? 0.064 : 0.04, 0.032, 0.016, 0.003], {
      radialSegs: 6, tubularSegs: 11,
      colorFn: t => (t > 0.72 ? CRIMSON_DARK : OBSIDIAN),
      energyFn: () => 0.04
    });
  }

  // Dark charcoal-crimson leather wing membrane (energy = -1 triggers veined leather shader!)
  b.sail(rays, {
    segU: 6, segV: 9, scallop: 0.2, camber: 0.1,
    colorBase: 0x0e040a, colorEdge: 0x5c0918, energyValue: -1
  });
}

function buildWeapon(b, isScythe) {
  if (isScythe) {
    // Blood-Moon Great-Scythe angled CLEANLY OUTWARD (-X side) from right hand (0, -0.48, 0.12) — broad crescent faces camera!
    b.tube(
      [[0.22, -0.84, -0.28], [0, -0.48, 0.12], [-0.26, 0.34, 1.06]],
      [0.034, 0.04, 0.044],
      { radialSegs: 7, tubularSegs: 12, colorFn: () => OBSIDIAN, energyFn: () => 0.04 }
    );
    b.tube([[0.22, -0.84, -0.28], [0.34, -1.04, -0.46]], [0.046, 0.005], { radialSegs: 6, tubularSegs: 6, colorFn: () => BRONZE, energyFn: () => 0.12 });
    b.orb(-0.26, 0.34, 1.06, 0.072, 0.09, 0.072, SCARLET, 0.94, 10, 8);
    b.ribbon(
      [[-0.26, 0.38, 1.08], [-0.74, 0.32, 1.18], [-1.22, 0.02, 1.12], [-1.54, -0.46, 0.96], [-1.62, -0.82, 0.82]],
      [0.2, 0.32, 0.24, 0.12, 0.008],
      { segL: 16, segW: 3, colorBase: OBSIDIAN, colorTip: STEEL_EDGE, energyBase: 0.06, energyTip: 0.28, normalHint: [0.22, 0.14, 0.96] }
    );
    b.ribbon(
      [[-0.38, 0.28, 1.08], [-0.82, 0.16, 1.16], [-1.26, -0.14, 1.08], [-1.56, -0.78, 0.84]],
      [0.044, 0.076, 0.064, 0.006],
      { segL: 14, segW: 2, colorBase: CRIMSON, colorTip: SCARLET, energyBase: 0.82, energyTip: 1.0, normalHint: [0.22, 0.14, 0.96] }
    );
  } else {
    // Abyssal Soul-Reaver Longsword angled cleanly outward (+X side) from left hand!
    b.tube([[0.12, -0.64, -0.26], [0, -0.48, 0.14]], [0.034, 0.042], { radialSegs: 7, tubularSegs: 6, colorFn: () => STEEL_DARK });
    b.tube([[-0.16, -0.46, 0.2], [0, -0.48, 0.24], [0.16, -0.46, 0.2]], [0.014, 0.042, 0.014], { radialSegs: 6, tubularSegs: 8, colorFn: () => BRONZE, energyFn: () => 0.16 });
    b.orb(0, -0.48, 0.24, 0.048, 0.058, 0.044, SCARLET, 0.88, 8, 6);
    b.ribbon(
      [[0, -0.48, 0.26], [0.12, -0.34, 0.84], [0.14, -0.14, 1.4], [0.08, 0.04, 1.78]],
      [0.14, 0.2, 0.13, 0.008],
      { segL: 14, segW: 3, colorBase: OBSIDIAN, colorTip: STEEL_EDGE, energyBase: 0.08, energyTip: 0.3, normalHint: [0.85, 0.2, 0.45] }
    );
    b.ribbon(
      [[0.04, -0.46, 0.32], [0.16, -0.32, 0.88], [0.18, -0.12, 1.42], [0.09, 0.03, 1.76]],
      [0.032, 0.046, 0.036, 0.005],
      { segL: 12, segW: 2, colorBase: CRIMSON, colorTip: SCARLET, energyBase: 0.78, energyTip: 1.0, normalHint: [0.85, 0.2, 0.45] }
    );
  }
}

/**
 * 6th Final Boss: Huyết Đế — Grimdark Obsidian Fallen-Archdemon Knight.
 * - True blackened Damascus steel shader (abyssPlateMaterial.js — ZERO pink neon stripes!)
 * - Clean outward-held Blood-Moon Great-Scythe (zero torso clipping!)
 * - Sleek smaller dark-iron Eclipse Crown tucked neatly behind shoulders
 * - Strictly 11 meshes (<= 12), < 9000 triangles, RELIC = 1.
 */
export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createAbyssPlateMaterial();
  const body = joint(root, 'abyss-body', 0, 1.24, 0);
  const head = joint(body, 'abyss-crown', 0, 1.08, 0.08);
  const core = joint(body, 'abyss-heart', 0, 0.56, 0.36);

  // MESH 1: Sculpted Blackened-Steel Gothic Cuirass, Layered Pauldrons & Heavy Tattered War-Cloak
  smoothMesh(body, material, b => {
    b.tube(
      [[0, -0.3, 0], [0, 0.06, 0.02], [0, 0.48, 0.06], [0, 0.82, 0.05], [0, 0.98, 0.01]],
      [[0.22, 0.19], [0.24, 0.21], [0.46, 0.31], [0.54, 0.32], [0.22, 0.2]],
      { radialSegs: 14, tubularSegs: 16, colorFn: t => lerpHex(OBSIDIAN, STEEL_DARK, Math.sin(t * Math.PI)), energyFn: () => 0.02 }
    );
    // Forged steel belt & fauld straps
    for (let i = 0; i < 3; i++) {
      const y = -0.14 + i * 0.12;
      b.tube(
        [[-0.28, y, 0.08], [-0.18, y - 0.03, 0.23], [0, y - 0.05, 0.27], [0.18, y - 0.03, 0.23], [0.28, y, 0.08]],
        [0.042, 0.05, 0.056, 0.05, 0.042],
        { radialSegs: 6, tubularSegs: 10, colorFn: () => (i === 1 ? BRONZE : STEEL_DARK), energyFn: () => 0.04 }
      );
    }
    // Recessed Crimson Eclipse Heart Gem clearly proud of the cuirass!
    b.orb(0, 0.54, 0.38, 0.17, 0.2, 0.08, OBSIDIAN, 0.02, 12, 8);
    b.orb(0, 0.54, 0.44, 0.095, 0.135, 0.052, SCARLET, 0.98, 10, 8);

    for (const side of [-1, 1]) {
      // Bold raised angular gothic pectoral plates framing the glowing heart core!
      b.ribbon(
        [[side * 0.1, 0.78, 0.37], [side * 0.36, 0.68, 0.32], [side * 0.52, 0.44, 0.16]],
        [0.24, 0.28, 0.18],
        { segL: 5, segW: 2, colorBase: STEEL_DARK, colorTip: BRONZE, energyBase: 0.02, energyTip: 0.1, normalHint: [0, 0.15, 0.98] }
      );
      b.ribbon(
        [[side * 0.12, 0.32, 0.3], [side * 0.32, 0.18, 0.26], [side * 0.42, -0.02, 0.14]],
        [0.18, 0.2, 0.14],
        { segL: 4, segW: 2, colorBase: OBSIDIAN, colorTip: STEEL_EDGE, energyBase: 0.02, energyTip: 0.06, normalHint: [0, 0.15, 0.98] }
      );
      // Dramatic high gothic mantle collar
      b.ribbon(
        [[side * 0.16, 0.8, -0.08], [side * 0.4, 1.08, -0.22], [side * 0.5, 1.4, -0.3], [side * 0.38, 1.6, -0.32]],
        [0.14, 0.2, 0.13, 0.008],
        { segL: 10, segW: 3, colorBase: OBSIDIAN, colorTip: CRIMSON_DARK, energyBase: 0.02, energyTip: 0.14, normalHint: [0, 0.2, 1] }
      );
      // Curved layered gothic shoulder pauldrons
      for (let t = 0; t < 2; t++) {
        b.feather({
          origin: [side * (0.36 + t * 0.06), 0.88 - t * 0.12, 0.02],
          dir: [side * 0.84, -0.28 - t * 0.1, -0.18],
          normal: [0, 0.92, 0.36],
          length: 0.72 - t * 0.1, width: 0.36 - t * 0.04, arch: 0.18, sweep: side * 0.1, camber: 0.09,
          colorBase: t === 0 ? OBSIDIAN : CRIMSON_DARK, colorTip: BRONZE, energyBase: 0.02, energyTip: 0.12, segL: 9, segW: 3
        });
      }
      // Heavy flowing tattered dark-crimson imperial cape & tabard ribbons
      for (let s = 0; s < 3; s++) {
        const sx = side * (0.14 + s * 0.14);
        const sz = 0.2 - s * 0.22;
        b.ribbon(
          [[sx, -0.14, sz], [sx * 1.24, -0.52, sz - 0.1], [sx * 1.42, -0.94, sz - 0.24], [sx * 1.5, -1.24, sz - 0.34]],
          [0.16, 0.2, 0.13, 0.008],
          { segL: 10, segW: 2, colorBase: s === 1 ? CRIMSON_DARK : OBSIDIAN, colorTip: STEEL_DARK, energyBase: 0.02, energyTip: 0.1, normalHint: [0, 0.15, 1] }
        );
      }
    }
  }, 'abyss-torso-mesh');

  // MESH 2: Imposing Horned Dark-Knight Visored Helm (angular beaked visor + razor ruby eye slit!).
  smoothMesh(head, material, b => {
    b.tube(
      [[0, -0.22, 0.05], [0, -0.02, 0.04], [0, 0.18, 0.01], [0, 0.34, -0.03]],
      [[0.12, 0.14], [0.22, 0.24], [0.23, 0.25], [0.1, 0.12]],
      { radialSegs: 12, tubularSegs: 10, colorFn: t => lerpHex(STEEL_DARK, OBSIDIAN, t) }
    );
    // Pointed gothic armored visor faceplate bridging brow to chin!
    b.feather({
      origin: [0, 0.16, 0.23],
      dir: [0, -0.94, 0.32],
      normal: [0, 0.32, 0.94],
      length: 0.36, width: 0.26, arch: 0.06, sweep: 0, camber: 0.06,
      colorBase: STEEL_DARK, colorTip: OBSIDIAN, energyBase: 0.02, energyTip: 0.06, segL: 6, segW: 3
    });
    // Central bronze crown spike & narrow recessed ruby visor slit!
    b.tube([[0, 0.2, 0.18], [0, 0.44, 0.14], [0, 0.68, 0.04]], [0.046, 0.028, 0.004], {
      radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(BRONZE, STEEL_EDGE, t), energyFn: () => 0.08
    });
    // Twin fierce symmetrical narrow ruby demon eyes tucked beneath angular V-brow!
    for (const side of [-1, 1]) {
      b.orb(side * 0.085, 0.05, 0.27, 0.048, 0.016, 0.024, SCARLET, 1.0, 8, 6);
      b.ribbon(
        [[0, 0.15, 0.29], [side * 0.14, 0.12, 0.27], [side * 0.22, 0.18, 0.14]],
        [0.05, 0.06, 0.04],
        { segL: 4, segW: 2, colorBase: BRONZE, colorTip: STEEL_EDGE, energyBase: 0.06, energyTip: 0.04, normalHint: [0, 0.8, 0.6] }
      );
    }

    for (const side of [-1, 1]) {
      // Swept ribbed obsidian-bronze Archdemon Horns
      b.tube(
        [[side * 0.13, 0.2, 0.06], [side * 0.34, 0.42, -0.06], [side * 0.54, 0.72, -0.18], [side * 0.48, 1.02, -0.12], [side * 0.36, 1.18, -0.02]],
        [0.072, 0.058, 0.04, 0.02, 0.004],
        { radialSegs: 8, tubularSegs: 14, ridgeAmp: 0.12, ridgeCount: 5, colorFn: t => lerpHex(OBSIDIAN, BRONZE, t * 0.8), energyFn: t => (t > 0.82 ? 0.55 : 0.04) }
      );
      b.feather({
        origin: [side * 0.14, 0.06, 0.18],
        dir: [side * 0.62, 0.24, -0.74],
        normal: [side * 0.85, 0.2, 0.48],
        length: 0.5, width: 0.18, arch: 0.08, sweep: 0.06, camber: 0.03,
        colorBase: STEEL_DARK, colorTip: BRONZE, energyBase: 0.02, energyTip: 0.1, segL: 7, segW: 2
      });
    }
  }, 'abyss-head-mesh');

  // MESHES 3 & 4: Sweeping dark-leather Bat-Archdemon Wings framed cleanly behind shoulders!
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * 0.34, 0.74, -0.26);
    smoothMesh(wing, material, b => buildArchdemonWing(b, side), 'abyss-wing-mesh');
    wings.push({ wing, side });
  }

  // MESHES 5..8: Two TRUE 2-JOINT ARTICULATED ARMS (clean outward weapon stance!)
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * 0.66, 0.74, 0.04);
    const elbow = joint(shoulder, 'abyss-elbow', side * 0.12, -0.52, 0.02);
    const blade = joint(elbow, 'abyss-blade', 0, -0.48, 0.12);

    smoothMesh(shoulder, material, b => {
      b.tube([[0, 0.06, 0], [side * 0.04, -0.24, 0.02], [side * 0.1, -0.5, 0.02]], [0.15, 0.125, 0.105], {
        radialSegs: 10, tubularSegs: 8, colorFn: t => lerpHex(OBSIDIAN, STEEL_DARK, t), energyFn: () => 0.02
      });
    }, 'abyss-upper-arm');

    smoothMesh(elbow, material, b => {
      b.tube([[0, 0.04, 0], [0, -0.24, 0.04], [0, -0.48, 0.08]], [0.11, 0.115, 0.09], {
        radialSegs: 10, tubularSegs: 8, colorFn: t => lerpHex(STEEL_DARK, STEEL_EDGE, t), energyFn: () => 0.04
      });
      b.feather({
        origin: [side * 0.06, -0.02, -0.06],
        dir: [side * 0.35, 0.45, -0.82],
        normal: [side, 0, 0],
        length: 0.36, width: 0.14, arch: 0.04, sweep: 0.04, camber: 0.02,
        colorBase: OBSIDIAN, colorTip: BRONZE, energyBase: 0.02, energyTip: 0.14, segL: 6, segW: 2
      });
      buildWeapon(b, side === -1);
    }, 'abyss-forearm-weapon');

    arms.push({ shoulder, elbow, blade, side });
  }

  // MESHES 9 & 10: Sculpted Floating Knight Legs (no neon stripes!)
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(body, 'abyss-leg', side * 0.24, -0.22, 0);
    smoothMesh(leg, material, b => {
      b.tube(
        [[0, 0.06, 0], [side * 0.02, -0.24, 0.07], [side * 0.01, -0.52, 0.14], [0, -0.82, 0.04], [0, -1.06, -0.04]],
        [0.16, 0.135, 0.115, 0.095, 0.072],
        { radialSegs: 10, tubularSegs: 12, colorFn: t => lerpHex(OBSIDIAN, STEEL_DARK, t), energyFn: () => 0.02 }
      );
      b.feather({
        origin: [0, -0.44, 0.18],
        dir: [0, -0.45, 0.88],
        normal: [0, 0.88, 0.45],
        length: 0.24, width: 0.16, arch: 0.05, sweep: 0, camber: 0.04,
        colorBase: BRONZE, colorTip: STEEL_EDGE, energyBase: 0.04, energyTip: 0.12, segL: 6, segW: 2
      });
    }, 'abyss-leg-mesh');
    legs.push({ leg, side });
  }

  // MESH 11: Sleek Restrained Obsidian-Iron Eclipse Crown behind shoulders (frames boss without burying it!).
  const eclipse = joint(body, 'ascension-abyss', 0, 0.96, -0.62);
  smoothMesh(eclipse, material, b => {
    const ringPts = [];
    const innerPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ringPts.push([Math.cos(a) * 1.08, Math.sin(a) * 1.08, -0.04]);
      innerPts.push([Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0.02]);
    }
    b.tube(ringPts, [0.036, 0.036], { radialSegs: 6, tubularSegs: 24, capStart: false, capEnd: false, colorFn: () => OBSIDIAN, energyFn: () => 0.06 });
    b.tube(innerPts, [0.018, 0.018], { radialSegs: 6, tubularSegs: 24, capStart: false, capEnd: false, colorFn: () => SCARLET, energyFn: () => 0.72 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      b.tube(
        [[ca * 1.08, sa * 1.08, -0.02], [ca * 1.32, sa * 1.32, 0.02]],
        [0.038, 0.004],
        { radialSegs: 5, tubularSegs: 4, colorFn: t => lerpHex(OBSIDIAN, BRONZE, t), energyFn: t => 0.08 + 0.45 * t }
      );
    }
  }, 'abyss-eclipse-crown');
  eclipse.visible = false;

  function awaken(time, rage, windup, hit) {
    eclipse.visible = rage > 0.018;
    const sc = 0.25 + 0.78 * rage;
    eclipse.scale.set(sc * (1 + 0.06 * windup), sc * (1 + 0.03 * Math.sin(time * 3.0)), sc);
    eclipse.rotation.z = time * (0.36 + 0.7 * rage + 1.0 * windup);
    eclipse.rotation.x = 0.12 * windup - 0.14 * hit;
  }

  return {
    root,
    head,
    core,
    material,
    awaken,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      const breath = Math.sin(time * (2.2 + rage * 1.2));
      const sway = Math.cos(time * 1.4);
      const hover = fallen ? -0.44 : 0.18 + 0.08 * breath + 0.2 * rage + 0.14 * windup;

      body.position.y = approach(body.position.y, 1.24 + hover, 8, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.12 : stunned ? 0.44 : strike ? 0.34 : 0.08 - 0.18 * windup + 0.03 * breath, 10, dt);
      body.rotation.y = approach(body.rotation.y, 0.12 * sway + action.hit * action.side * 0.4, 10, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? 0.18 * Math.sin(time * 9) : 0.035 * sway, 9, dt);

      head.rotation.x = approach(head.rotation.x, fallen || stunned ? 0.54 : 0.04 + 0.2 * windup - 0.14 * rage - 0.025 * breath, 10, dt);
      head.rotation.y = approach(head.rotation.y, -0.1 * sway + Math.sin(time * 1.1) * 0.1, 9, dt);

      // Symmetrical swept-back bat wings framing silhouette cleanly without clipping face!
      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.4 + rage * 1.6) + side * 0.18);
        const sweepY = fallen ? -0.56 : 0.34 + 0.14 * beat + 0.36 * windup + 0.22 * rage - 0.38 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * sweepY, 9, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (0.04 + 0.12 * beat + 0.18 * rage), 9, dt);
        wing.rotation.x = approach(wing.rotation.x, -0.1 + 0.08 * beat + 0.14 * windup, 9, dt);
        wing.scale.setScalar(approach(wing.scale.x, 1 + 0.14 * rage + 0.08 * windup, 7, dt));
      }

      // Arms flared slightly wider so both weapons stay crisp & clear of torso!
      for (const { shoulder, elbow, side } of arms) {
        const lead = side === action.side;
        const rightScythe = side === -1;
        const restLift = rightScythe ? -0.14 : -0.34;
        const lift = fallen || stunned
          ? 0.42
          : restLift + 0.05 * breath - windup * (lead ? 1.8 : 1.05) - action.hit * (lead ? 1.25 : 0.55) - (strike ? 0.28 : 0);
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (0.14 + 0.42 * windup - action.hit * (lead ? 0.96 : 0.46)), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (0.28 + 0.12 * rage + 0.28 * windup + 0.04 * breath), 11, dt);
        const elbowFlex = fallen ? -0.15 : -(rightScythe ? 0.56 : 0.72) - 0.24 * windup + 0.52 * action.hit;
        elbow.rotation.x = approach(elbow.rotation.x, elbowFlex, 12, dt);
        elbow.rotation.z = approach(elbow.rotation.z, side * (0.12 + 0.2 * action.hit), 11, dt);
      }

      for (const { leg, side } of legs) {
        const basePitch = side < 0 ? -0.24 + 0.05 * breath : 0.2 - 0.04 * breath;
        leg.rotation.x = approach(leg.rotation.x, fallen ? -0.45 : basePitch - 0.1 * rage + 0.07 * windup * side, 8, dt);
        leg.rotation.z = approach(leg.rotation.z, side * (0.07 + 0.03 * rage), 8, dt);
      }
    }
  };
}
