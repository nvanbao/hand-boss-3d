import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';
import {
  createHaloMaterial,
  createHardArmorMaterial,
  createSoftPlumeMaterial,
  createSpiritAuraParticles,
  createSpiritMaterial
} from './spiritMaterial.js';
import { addSpiritEyes } from './spiritEyes.js';

const OBSIDIAN = 0x120d1a;
const ARMOR_IRON = 0x261a2e;
const CRIMSON_DEEP = 0x6e0c1d;
const CRIMSON_HOT = 0xd92234;
const EMBER = 0xff6b24;
const GOLD = 0xe59824;
const SUN_CORE = 0xffdf78;

function joint(parent, name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function lerpHex(a, b, t) {
  const c1 = new THREE.Color(a);
  const c2 = new THREE.Color(b);
  return c1.lerp(c2, Math.max(0, Math.min(1, t))).getHex();
}

/**
 * 3rd Mythic Spirit Avatar: Viêm Thần (Colossal Floating Spectral Ashura / Susanoo Flame War-God).
 * 100% distinct from quadruped Thiên Hồ & winged Thiên Ưng:
 * - Rises waist-up out of a swirling volcanic cloud vortex hovering in mid-air
 * - Broad sculpted obsidian-gold Ashura samurai armor + blazing Solar Furnace chest
 * - Twin TRUE 2-JOINT ARTICULATED ARMS (shoulder -> elbow -> forearm) wielding a colossal Blazing Sun-Odachi & Solar Plasma Orb
 * - Four curved spectral flame wing-blades, flowing GPU-waving imperial war-mantle ribbons & spinning Sun-God Halo
 * - Expressive 3D predator irises ('spirit-irises') visible head-on and in profile
 */
export function createFlameQilin(scene) {
  const root = joint(scene, 'flame-ashura');
  const bodyMat = createSpiritMaterial(0xff7a2e, 0xd92234, 1.72, { finish: 'fur', waveAmp: 0 });
  const flameMat = createSoftPlumeMaterial(0xffb845, 0xd92234, 1.88, {
    finish: 'silk', waveAmp: 0.24, waveFreq: 3.4, waveSpeed: 3.9, flutterAxis: [0.9, 0.38, 0.45]
  });
  const vortexMat = createSoftPlumeMaterial(0xff6b24, 0x7c0e22, 1.75, {
    finish: 'fur', waveAmp: 0.14, waveFreq: 3.2, waveSpeed: 3.4, waveByDistance: 1.0, waveScale: 2.2, flutterAxis: [0.65, 0.35, 0.65]
  });
  const metalMat = createHardArmorMaterial(0xffb845, 0xff4928, 1.9);
  const haloMat = createHaloMaterial(0xff8c34, 0.56);

  // Swirling volcanic obsidian-ember cloud vortex supporting the floating War-God waist-up!
  const vortex = joint(root, 'ashura-vortex', 0, 0.72, 0);
  smoothMesh(vortex, vortexMat, b => {
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      const pts = [];
      for (let s = 0; s < 5; s++) {
        const u = s / 4;
        const ang = a0 + u * 2.15;
        const rad = 1.48 * (1 - u * 0.62);
        pts.push([Math.cos(ang) * rad, -0.42 + u * 1.38, Math.sin(ang) * rad]);
      }
      b.tube(pts, [0.06, 0.22, 0.28, 0.18, 0.04], {
        radialSegs: 10,
        tubularSegs: 18,
        colorFn: t => lerpHex(OBSIDIAN, t > 0.55 ? EMBER : CRIMSON_HOT, t),
        energyFn: t => 0.1 + Math.pow(t, 1.4) * 0.75
      });
    }
  }, 'ashura-cloud-vortex');

  const torso = joint(root, 'ashura-torso', 0, 1.65, 0);

  // Broad heroic V-tapered Ashura War-God torso (deep obsidian muscle & armored sash waist)
  smoothMesh(torso, bodyMat, b => {
    b.tube(
      [[0, -0.45, 0], [0, 0.18, 0.02], [0, 0.85, 0.06], [0, 1.48, 0.08], [0, 1.78, 0.04]],
      [[0.44, 0.36], [0.54, 0.42], [0.88, 0.58], [0.96, 0.6], [0.4, 0.38]],
      {
        radialSegs: 18,
        tubularSegs: 24,
        colorFn: t => lerpHex(OBSIDIAN, CRIMSON_DEEP, Math.pow(t, 0.85)),
        energyFn: t => (t > 0.75 ? (t - 0.75) * 0.5 : 0.05)
      }
    );
  }, 'ashura-body');

  // HARD FORGED ASHURA SAMURAI ARMOR: Layered obsidian-gold breastplate, solar furnace core, cathedral shoulder pauldrons & waist plates!
  smoothMesh(torso, metalMat, b => {
    // Blazing Solar Furnace Reactor embedded in chest
    b.orb(0, 1.02, 0.6, 0.26, 0.32, 0.14, GOLD, 0.36, 16, 12);
    b.orb(0, 1.02, 0.69, 0.15, 0.2, 0.08, SUN_CORE, 1.0, 12, 8);
    // Layered samurai belly-lamellae belt
    for (let r = 0; r < 3; r++) {
      const y = 0.26 + r * 0.2;
      b.tube(
        [[-0.56, y, 0.18], [-0.36, y - 0.05, 0.46], [0, y - 0.08, 0.54], [0.36, y - 0.05, 0.46], [0.56, y, 0.18]],
        [0.075, 0.09, 0.1, 0.09, 0.075],
        { radialSegs: 8, tubularSegs: 16, colorFn: () => (r === 1 ? GOLD : ARMOR_IRON), energyFn: () => (r === 1 ? 0.32 : 0.1) }
      );
    }
    for (const side of [-1, 1]) {
      // Sculpted pectoral armor ridges & glowing flame vents
      b.feather({
        origin: [side * 0.18, 1.24, 0.54],
        dir: [side * 0.86, 0.22, -0.36],
        normal: [0, 0.25, 0.96],
        length: 0.92,
        width: 0.46,
        arch: 0.14,
        sweep: side * 0.08,
        camber: 0.07,
        colorBase: ARMOR_IRON,
        colorTip: GOLD,
        energyBase: 0.12,
        energyTip: 0.56,
        segL: 12,
        segW: 3
      });
      // Colossal layered Samurai Sode shoulder-pauldrons curving cleanly over the shoulders
      for (let tier = 0; tier < 2; tier++) {
        b.feather({
          origin: [side * (0.76 + tier * 0.12), 1.46 - tier * 0.18, 0.08],
          dir: [side * 0.72, 0.46 - tier * 0.34, -0.32],
          normal: [side * 0.25, 0.88, 0.38],
          length: 1.18 - tier * 0.18,
          width: 0.56,
          arch: 0.22,
          sweep: side * 0.12,
          camber: 0.09,
          colorBase: tier === 0 ? CRIMSON_DEEP : OBSIDIAN,
          colorTip: GOLD,
          energyBase: 0.18,
          energyTip: 0.72,
          segL: 12,
          segW: 3
        });
      }
      // Flaring samurai kusazuri waist tasset armor
      b.feather({
        origin: [side * 0.48, 0.05, 0.18],
        dir: [side * 0.42, -0.88, 0.12],
        normal: [side * 0.55, 0.15, 0.82],
        length: 0.98,
        width: 0.48,
        arch: 0.12,
        sweep: 0,
        camber: 0.06,
        colorBase: OBSIDIAN,
        colorTip: GOLD,
        energyBase: 0.1,
        energyTip: 0.46,
        segL: 10,
        segW: 3
      });
    }
  }, 'ashura-armor');

  // SOFT FLOWING: 4 sweeping spectral flame wing-blades & 2 billowing crimson-gold imperial sashes!
  const flameWings = [];
  for (const side of [-1, 1]) {
    const wing = joint(torso, 'ashura-flame-wing', side * 0.52, 1.38, -0.44);
    smoothMesh(wing, flameMat, b => {
      for (let k = 0; k < 3; k++) {
        b.feather({
          origin: [0, -k * 0.24, -k * 0.08],
          dir: [side * (0.82 - k * 0.08), 0.52 - k * 0.34, -0.28 - k * 0.12],
          normal: [0, 0.25, 0.96],
          length: 2.55 - k * 0.35,
          width: 0.52 - k * 0.06,
          arch: 0.34,
          sweep: side * 0.26,
          camber: 0.07,
          colorBase: CRIMSON_HOT,
          colorTip: SUN_CORE,
          energyBase: 0.28,
          energyTip: 0.96,
          segL: 20,
          segW: 4
        });
      }
      // Billowing imperial flame scarf ribbon trailing gracefully behind
      b.ribbon(
        [
          [0, 0.18, 0.15],
          [side * 0.72, 0.42, -0.58],
          [side * 1.24, -0.18, -1.35],
          [side * 1.56, -0.88, -1.85]
        ],
        [0.24, 0.34, 0.26, 0.03],
        {
          segL: 24,
          segW: 4,
          colorBase: CRIMSON_DEEP,
          colorTip: GOLD,
          energyBase: 0.18,
          energyTip: 0.85,
          normalHint: [0, 0.35, 0.94]
        }
      );
    }, 'flame-wing-plume');
    flameWings.push({ wing, side });
  }

  // Spinning Colossal Solar Ashura Halo behind the War-God's shoulders!
  const halo = joint(torso, 'ashura-halo', 0, 1.62, -0.68);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.064, 12, 64), haloMat));
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.034, 10, 56), haloMat);
  halo.add(innerHalo);
  smoothMesh(halo, metalMat, b => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      b.tube(
        [[ca * 1.54, sa * 1.54, 0], [ca * 2.18, sa * 2.18, -0.06]],
        [0.082, 0.006],
        { radialSegs: 7, tubularSegs: 6, colorFn: t => lerpHex(GOLD, SUN_CORE, t), energyFn: t => 0.34 + 0.64 * t }
      );
      b.orb(ca * 1.72, sa * 1.72, 0.06, 0.11, 0.11, 0.11, i % 2 ? SUN_CORE : EMBER, 0.98, 10, 8);
    }
  }, 'ashura-halo-blades');

  // Fierce War-God Samurai Demon Mask Head ('qilin-crown' + 'spirit-irises' for close-up exhibition!)
  const head = joint(torso, 'qilin-crown', 0, 2.04, 0.14);
  const source = joint(head, 'ashura-breath', 0, -0.08, 0.82);

  smoothMesh(head, bodyMat, b => {
    b.orb(0, 0.04, 0, 0.44, 0.42, 0.44, OBSIDIAN, 0.05, 18, 14);
    // Flowing fiery samurai war-mane trailing back from the kabuto helm!
    for (let i = -2; i <= 2; i++) {
      b.tube(
        [[i * 0.14, 0.24, -0.18], [i * 0.26, 0.32, -0.68], [i * 0.36, -0.06, -1.24]],
        [0.12, 0.095, 0.012],
        { radialSegs: 8, tubularSegs: 12, colorFn: t => lerpHex(CRIMSON_HOT, SUN_CORE, t), energyFn: t => 0.2 + 0.72 * t }
      );
    }
  }, 'ashura-head');

  smoothMesh(head, metalMat, b => {
    // Sculpted Kabuto samurai helmet crest + colossal sweeping golden Crescent Horn Maedate!
    b.orb(0, 0.26, -0.04, 0.46, 0.28, 0.46, ARMOR_IRON, 0.1, 16, 12);
    b.orb(0, 0.34, 0.4, 0.1, 0.16, 0.055, GOLD, 0.44, 12, 8);
    b.orb(0, 0.35, 0.45, 0.05, 0.095, 0.038, SUN_CORE, 1.0, 10, 8);
    // Menacing samurai Menpo demon jaw-mask
    b.tube(
      [[-0.3, -0.16, 0.28], [-0.16, -0.28, 0.42], [0, -0.32, 0.45], [0.16, -0.28, 0.42], [0.3, -0.16, 0.28]],
      [0.07, 0.085, 0.095, 0.085, 0.07],
      { radialSegs: 8, tubularSegs: 14, colorFn: () => CRIMSON_DEEP, energyFn: () => 0.16 }
    );
    for (const side of [-1, 1]) {
      // Sweeping golden Crescent Kabuto Sun-Horns!
      b.tube(
        [
          [side * 0.08, 0.36, 0.38],
          [side * 0.38, 0.68, 0.24],
          [side * 0.68, 1.18, 0.04],
          [side * 0.56, 1.54, -0.14]
        ],
        [0.08, 0.068, 0.044, 0.006],
        { radialSegs: 10, tubularSegs: 16, colorFn: t => lerpHex(GOLD, SUN_CORE, Math.pow(t, 1.5)), energyFn: t => 0.26 + 0.68 * t }
      );
      // Heavy forged samurai brow plate overhanging the blazing irises
      b.tube(
        [[side * 0.08, 0.17, 0.45], [side * 0.28, 0.23, 0.39], [side * 0.46, 0.32, 0.16]],
        [0.036, 0.05, 0.014],
        { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: () => 0.2 }
      );
      // Curved Kabuto neck-guard shikoro cheek-plates
      b.feather({
        origin: [side * 0.34, 0.1, -0.02],
        dir: [side * 0.45, -0.78, -0.32],
        normal: [side * 0.78, 0.12, 0.6],
        length: 0.74,
        width: 0.42,
        arch: 0.1,
        sweep: 0,
        camber: 0.06,
        colorBase: OBSIDIAN,
        colorTip: GOLD,
        energyBase: 0.08,
        energyTip: 0.42,
        segL: 10,
        segW: 3
      });
    }
  }, 'ashura-helm');
  addSpiritEyes(head, bodyMat, true);

  // TWO COLOSSAL 2-JOINT ARTICULATED ARMORED ARMS (Right: Blazing Sun-Odachi; Left: Solar Plasma Orb & Claw Gauntlet!)
  const arms = [];
  const strikes = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(torso, 'ashura-shoulder', side * 1.04, 1.38, 0.06);
    const elbow = joint(shoulder, 'ashura-elbow', side * 0.16, -0.96, 0.08);
    const hand = joint(elbow, 'ashura-hand', 0, -0.92, 0.26);

    // Muscular armored upper arm
    smoothMesh(shoulder, bodyMat, b => {
      b.orb(0, 0, 0, 0.32, 0.32, 0.32, OBSIDIAN, 0.06, 12, 10);
      b.tube([[0, 0, 0], [side * 0.12, -0.48, 0.04], [side * 0.16, -0.96, 0.08]], [[0.28, 0.28], [0.24, 0.24], [0.2, 0.2]], {
        radialSegs: 12, tubularSegs: 14, colorFn: t => lerpHex(OBSIDIAN, CRIMSON_DEEP, t), energyFn: () => 0.08
      });
    }, 'ashura-upper-arm');

    // Forged armored forearm gauntlet & elbow spike
    smoothMesh(elbow, metalMat, b => {
      b.orb(0, 0, 0, 0.22, 0.22, 0.22, GOLD, 0.22, 10, 8);
      b.tube([[0, 0, 0], [0, -0.46, 0.14], [0, -0.92, 0.26]], [[0.22, 0.22], [0.25, 0.25], [0.19, 0.2]], {
        radialSegs: 12, tubularSegs: 14, colorFn: t => lerpHex(ARMOR_IRON, GOLD, Math.pow(t, 1.4)), energyFn: t => 0.14 + 0.38 * t
      });
      // Elbow flame blade spur
      b.tube([[0, 0.04, -0.12], [side * 0.18, 0.18, -0.58]], [0.075, 0.008], {
        radialSegs: 7, tubularSegs: 8, colorFn: () => GOLD, energyFn: t => 0.3 + 0.6 * t
      });
    }, 'ashura-forearm');

    if (side === -1) {
      // RIGHT ARM (viewer left when facing): Colossal Curved Blazing Solar Odachi Greatsword!
      const blade = joint(hand, 'ashura-odachi', 0, 0, 0.14);
      smoothMesh(blade, metalMat, b => {
        b.tube([[0, -0.68, 0], [0, 0.15, 0]], [0.06, 0.075], { radialSegs: 8, tubularSegs: 8, colorFn: () => OBSIDIAN, energyFn: () => 0.1 });
        b.orb(0, 0.18, 0, 0.22, 0.07, 0.22, GOLD, 0.45, 12, 8);
        b.feather({
          origin: [0, 0.22, 0],
          dir: [0.08, 0.96, 0.24],
          normal: [1, 0, 0],
          length: 3.15,
          width: 0.44,
          arch: 0.26,
          sweep: 0.22,
          camber: 0.06,
          colorBase: CRIMSON_HOT,
          colorTip: SUN_CORE,
          energyBase: 0.45,
          energyTip: 1.0,
          segL: 22,
          segW: 4
        });
      }, 'ashura-blade-mesh');
      blade.rotation.set(1.18, 0, 0.12);
      strikes.push(joint(blade, 'odachi-tip', 0.12, 2.75, 0.55));
    } else {
      // LEFT ARM: Clawed War-Gauntlet channeling a Levitating Blazing Solar Orb!
      const orb = joint(hand, 'ashura-sun-orb', 0, -0.14, 0.42);
      smoothMesh(orb, metalMat, b => {
        b.orb(0, 0, 0, 0.34, 0.34, 0.34, SUN_CORE, 1.0, 14, 10);
      }, 'ashura-orb-mesh');
      orb.add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 8, 32), haloMat));
      strikes.push(orb);
    }
    arms.push({ shoulder, elbow, hand, side });
  }

  const auraSparks = createSpiritAuraParticles(root, 0xff9a2e, 0xff2846, 72);

  return {
    root,
    source,
    strikes,
    pose(t, hit, final, distance, lead = 0, mode = 'idle') {
      const breath = Math.sin(t * 2.4);
      const isSweep = mode === 'combo1' || mode === 'art2';
      const isSlam = mode === 'combo2' || mode === 'art3';
      const twist = isSweep ? Math.sin(hit * Math.PI) * 1.15 : 0;

      vortex.rotation.y = t * (1.2 + hit * 2.2);
      torso.position.y = 1.65 + breath * 0.12 + hit * (isSlam ? 0.58 : 0.24);
      torso.position.z = Math.min(distance * 0.18, 1.15) * hit;
      torso.rotation.set(
        0.06 + (isSlam ? 0.26 : -0.08) * hit + breath * 0.03,
        (1 - Math.min(1, t / 0.95)) * 1.35 + Math.sin(t * 1.5) * 0.09 + twist,
        breath * 0.035
      );
      head.rotation.set(-0.04 + (isSlam ? -0.18 : 0.12) * hit, -twist * 0.35 - Math.sin(t * 1.7) * 0.08, 0);
      halo.rotation.z = t * (0.45 + hit * 1.1);
      innerHalo.rotation.z = -t * (0.78 + hit * 1.4);

      for (const { wing, side } of flameWings) {
        wing.rotation.y = side * (0.28 + 0.12 * Math.sin(t * 2.8 + side) - 0.35 * hit);
        wing.rotation.z = side * (0.06 + 0.08 * breath + (isSlam ? 0.28 * hit : 0.12 * hit));
      }

      // Dynamic 2-joint articulated Samurai War-God arm choreography!
      for (const { shoulder, elbow, hand, side } of arms) {
        const rightBlade = side === -1;
        const activeArm = (side === lead) || isSlam || (rightBlade && !lead);
        if (rightBlade) {
          // Right arm raises colossal Odachi high and slashes across!
          shoulder.rotation.x = -0.35 + breath * 0.06 - hit * (isSlam ? 1.85 : activeArm ? 1.35 : 0.55);
          shoulder.rotation.z = -0.26 - 0.06 * breath - hit * (isSweep ? 0.65 : 0.25);
          shoulder.rotation.y = 0.24 + hit * (isSweep ? 1.1 : 0.45);
          elbow.rotation.x = -0.68 + hit * (isSlam ? 0.52 : 0.42);
          hand.rotation.z = hit * 0.45;
        } else {
          // Left arm thrusts forward channeling the Solar Plasma Orb!
          shoulder.rotation.x = -0.52 - breath * 0.06 - hit * (activeArm ? 1.1 : 0.4);
          shoulder.rotation.z = 0.32 + 0.06 * breath + hit * 0.22;
          shoulder.rotation.y = -0.22 - hit * 0.45;
          elbow.rotation.x = -0.82 + hit * 0.58;
          hand.rotation.z = -t * 1.8;
        }
      }

      const motionPower = Math.min(1.6, hit * (isSlam ? 1.5 : 1.05) + Math.abs(breath) * 0.2);
      const str = 1.62 + hit * (final || isSlam ? 1.35 : 0.7);
      for (const m of [bodyMat, flameMat, vortexMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.15 + hit * (final || isSlam ? 1.25 : 0.65);
      auraSparks.update(t, Math.max(hit, final || isSlam ? 0.92 : 0.3));
    }
  };
}
