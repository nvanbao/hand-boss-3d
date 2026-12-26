import * as THREE from 'three';
import { addSpiritEyes } from './spiritEyes.js';
import { smoothMesh } from './smoothGeometry.js';
import {
  createHaloMaterial,
  createHardArmorMaterial,
  createSoftPlumeMaterial,
  createSpiritAuraParticles,
  createSpiritMaterial
} from './spiritMaterial.js';

const FUR_LIGHT = 0xdbeafe;
const FUR_SOFT = 0x7ba4e0;
const FUR_SHADE = 0x24346c;
const FUR_DEEP = 0x0b1330;
const GOLD = 0xd98a1e;
const CRIMSON = 0xa8132e;
const CYAN_CORE = 0x3ef2ff;
const INK_NOSE = 0x090e20;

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

export function createSkyFox(scene) {
  const root = joint(scene, 'sky-fox');
  // True Soft-vs-Hard separation: plush velvety fur, flowing silk ribbons, hard forged gold armor, and silky GPU-waving tails.
  const furMat = createSpiritMaterial(0x42f6ff, 0x7c8dff, 1.72, { finish: 'fur', waveAmp: 0 });
  const maneMat = createSoftPlumeMaterial(0x42f6ff, 0x7c8dff, 1.78, {
    finish: 'fur', waveAmp: 0.08, waveFreq: 4.5, waveSpeed: 3.4, flutterAxis: [0.85, 0.3, 0.45]
  });
  const silkMat = createSoftPlumeMaterial(0xffb454, 0xd93556, 1.65, {
    finish: 'silk', waveAmp: 0.28, waveFreq: 5.2, waveSpeed: 4.3, flutterAxis: [0.95, 0.55, 0.35]
  });
  const metalMat = createHardArmorMaterial(0x5cf6ff, 0xffc864, 1.85);
  const haloMat = createHaloMaterial(0x56f6ff, 0.52);

  const spine = joint(root, 'fox-spine', 0, 1.48, 0);

  // SOFT: Muscular, plush velvety celestial fox torso & belly.
  smoothMesh(spine, furMat, b => {
    // Sleek arched torso curving from pelvis to deep majestic chest & graceful neck.
    b.tube(
      [[0, 0.14, -1.05], [0, 0.22, -0.58], [0, 0.28, 0.08], [0, 0.42, 0.68], [0, 0.68, 1.05], [0, 0.94, 1.24]],
      [[0.22, 0.24], [0.46, 0.5], [0.44, 0.5], [0.52, 0.6], [0.46, 0.54], [0.33, 0.36]],
      {
        radialSegs: 18,
        tubularSegs: 34,
        colorFn: t => lerpHex(FUR_SHADE, FUR_LIGHT, Math.min(1, t * 1.15)),
        energyFn: t => (t > 0.72 ? (t - 0.72) * 0.55 : 0.05)
      }
    );

    // Soft bright underbelly & chest crest fur sweep.
    b.tube(
      [[0, -0.02, -0.68], [0, -0.04, 0.05], [0, 0.16, 0.78], [0, 0.56, 1.18]],
      [[0.24, 0.18], [0.36, 0.26], [0.48, 0.38], [0.32, 0.28]],
      {
        radialSegs: 14,
        tubularSegs: 22,
        colorFn: t => lerpHex(FUR_SOFT, FUR_LIGHT, t),
        energyFn: t => 0.1 + 0.16 * t
      }
    );

    // Sculpted muscular shoulder blades (scapulae) & rear haunches seamlessly bridging torso to all 4 legs!
    for (const side of [-1, 1]) {
      b.orb(side * 0.34, 0.32, 0.78, 0.3, 0.36, 0.38, FUR_LIGHT, 0.06, 16, 12);
      b.orb(side * 0.32, 0.24, -0.78, 0.32, 0.38, 0.44, FUR_SOFT, 0.06, 16, 12);
      b.tube(
        [
          [side * 0.26, 0.54, 0.58],
          [side * 0.36, 0.52, -0.1],
          [side * 0.22, 0.42, -0.78]
        ],
        [0.06, 0.048, 0.015],
        {
          radialSegs: 8,
          tubularSegs: 14,
          colorFn: () => CYAN_CORE,
          energyFn: t => 0.52 + 0.36 * t
        }
      );
    }
  }, 'fox-body');

  // SOFT FLUTTERING: Lush layered collar mane ruff gently swaying in the breeze.
  smoothMesh(spine, maneMat, b => {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const sx = Math.sin(a) * 0.42;
      const sy = 0.52 + Math.cos(a) * 0.36;
      const sz = 0.92 - Math.abs(Math.sin(a)) * 0.12;
      const flare = 0.38 + (Math.cos(a) < 0 ? 0.28 : 0.14);
      b.tube(
        [
          [sx * 0.82, sy + 0.12, sz + 0.12],
          [sx * 1.18, sy - 0.06, sz - 0.16],
          [sx * 1.36, sy - flare, sz - 0.62]
        ],
        [[0.18, 0.16], [0.22, 0.18], [0.02, 0.02]],
        {
          radialSegs: 10,
          tubularSegs: 14,
          colorFn: t => lerpHex(i % 2 ? FUR_SOFT : FUR_LIGHT, CYAN_CORE, Math.pow(t, 2.2) * 0.52),
          energyFn: t => Math.pow(t, 2.1) * 0.54
        }
      );
    }
  }, 'fox-mane');

  // SOFT BILLOWING SILK: Dual flowing celestial crimson-gold ribbons streaming behind the fox.
  smoothMesh(spine, silkMat, b => {
    for (const side of [-1, 1]) {
      b.ribbon(
        [
          [side * 0.42, 0.66, 0.86],
          [side * 0.96, 1.12, 0.05],
          [side * 1.48, 0.92, -0.95],
          [side * 1.85, 1.24, -1.95],
          [side * 2.15, 0.72, -2.75]
        ],
        [0.18, 0.3, 0.26, 0.16, 0.02],
        {
          segL: 30,
          segW: 4,
          colorBase: CRIMSON,
          colorTip: GOLD,
          energyBase: 0.18,
          energyTip: 0.78,
          normalHint: [side * 0.25, 1, 0]
        }
      );
    }
  }, 'fox-silk-ribbons');

  // HARD METALLIC ARMOR: Forged gold collar amulet, sculpted shoulder war-pauldrons & dorsal blades!
  smoothMesh(spine, metalMat, b => {
    b.tube(
      [[-0.46, 0.62, 0.92], [-0.32, 0.34, 1.18], [0, 0.22, 1.28], [0.32, 0.34, 1.18], [0.46, 0.62, 0.92]],
      [0.095, 0.11, 0.125, 0.11, 0.095],
      {
        radialSegs: 12,
        tubularSegs: 20,
        colorFn: t => lerpHex(CRIMSON, GOLD, Math.abs(Math.sin(t * Math.PI * 2)) * 0.55),
        energyFn: () => 0.18
      }
    );
    b.orb(0, 0.23, 1.32, 0.12, 0.16, 0.09, GOLD, 0.36, 14, 10);
    b.orb(0, 0.23, 1.38, 0.06, 0.09, 0.05, CYAN_CORE, 0.96, 10, 8);

    for (const side of [-1, 1]) {
      b.feather({
        origin: [side * 0.42, 0.58, 0.72],
        dir: [side * 0.58, 0.46, -0.68],
        normal: [side * 0.4, 0.85, 0.25],
        length: 0.94,
        width: 0.4,
        arch: 0.16,
        sweep: side * 0.14,
        camber: 0.075,
        colorBase: GOLD,
        colorTip: CRIMSON,
        energyBase: 0.22,
        energyTip: 0.75,
        segL: 12,
        segW: 3
      });
    }
    for (let i = 0; i < 4; i++) {
      const z = 0.55 - i * 0.44;
      b.tube(
        [[0, 0.52 - i * 0.05, z], [0, 0.86 - i * 0.05, z - 0.18], [0, 1.05 - i * 0.06, z - 0.48]],
        [0.075, 0.052, 0.008],
        {
          radialSegs: 8,
          tubularSegs: 10,
          colorFn: t => lerpHex(GOLD, CYAN_CORE, t),
          energyFn: t => 0.22 + 0.65 * t
        }
      );
    }
  }, 'fox-armor');

  // Floating celestial moon-spirit halo + 6 orbiting Kitsune Foxfire spirit orbs (Hồ Hỏa)!
  const halo = joint(spine, 'fox-halo', 0, 1.08, -0.35);
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.058, 12, 64), haloMat);
  halo.add(haloMesh);
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.03, 10, 56), haloMat);
  halo.add(innerHalo);
  smoothMesh(halo, metalMat, b => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const cx = Math.cos(a) * 1.48;
      const cy = Math.sin(a) * 1.48;
      b.orb(cx, cy, 0.06, 0.14, 0.14, 0.14, i % 2 ? CYAN_CORE : GOLD, 0.96, 12, 8);
      b.tube(
        [[cx, cy, 0], [cx * 1.24, cy * 1.24, -0.05]],
        [0.055, 0.006],
        { radialSegs: 7, tubularSegs: 6, colorFn: () => GOLD, energyFn: t => 0.35 + 0.55 * t }
      );
    }
  }, 'fox-halo-orbs');

  const auraSparks = createSpiritAuraParticles(root, 0x38f2ff, 0xff5a7a, 64);

  // Refined, fierce sculpted Kitsune War-Fox head: soft velvety fur head + hard forged golden crown/antlers/brow!
  const head = joint(spine, 'fox-crown', 0, 1.02, 1.3);
  addSpiritEyes(head,furMat,true);
  const source = joint(head, 'fox-muzzle', 0, -0.08, 1.15);

  smoothMesh(head, furMat, b => {
    b.orb(0, 0.06, 0.02, 0.48, 0.42, 0.5, FUR_LIGHT, 0.08, 20, 14);
    b.tube(
      [[0, -0.04, 0.18], [0, -0.08, 0.56], [0, -0.09, 0.98]],
      [[0.31, 0.27], [0.19, 0.17], [0.082, 0.072]],
      {
        radialSegs: 16,
        tubularSegs: 18,
        colorFn: t => lerpHex(FUR_LIGHT, FUR_SOFT, t * 0.45),
        energyFn: t => 0.06 + t * 0.08
      }
    );
    b.orb(0, -0.06, 1.02, 0.072, 0.055, 0.068, INK_NOSE, 0.02, 12, 8);
    b.tube(
      [[0, -0.18, 0.26], [0, -0.22, 0.62], [0, -0.2, 0.9]],
      [[0.18, 0.11], [0.11, 0.075], [0.05, 0.04]],
      { radialSegs: 10, tubularSegs: 12, colorFn: () => FUR_LIGHT, energyFn: () => 0.1 }
    );

    for (const side of [-1, 1]) {
      b.tube(
        [
          [side * 0.26, 0.28, -0.04],
          [side * 0.45, 0.76, -0.14],
          [side * 0.58, 1.24, -0.26]
        ],
        [[0.18, 0.12], [0.135, 0.084], [0.018, 0.015]],
        {
          radialSegs: 12,
          tubularSegs: 16,
          colorFn: t => lerpHex(FUR_LIGHT, t > 0.62 ? FUR_DEEP : FUR_SHADE, Math.min(1, t * 1.15)),
          energyFn: t => (t > 0.65 ? (t - 0.65) * 1.2 : 0.06)
        }
      );
      b.feather({
        origin: [side * 0.27, 0.36, 0.06],
        dir: [side * 0.26, 0.94, -0.18],
        normal: [0, 0, 1],
        length: 0.78,
        width: 0.22,
        arch: 0.06,
        sweep: 0,
        camber: 0.025,
        colorBase: CRIMSON,
        colorTip: GOLD,
        energyBase: 0.68,
        energyTip: 0.94,
        segL: 10,
        segW: 3
      });
      // Flowing silky cheek whisker tufts.
      for (let k = 0; k < 3; k++) {
        b.tube(
          [
            [side * (0.34 + k * 0.04), -0.02 - k * 0.07, 0.24],
            [side * (0.62 + k * 0.06), -0.1 - k * 0.09, -0.02],
            [side * (0.86 + k * 0.08), -0.22 - k * 0.12, -0.4]
          ],
          [[0.095, 0.072], [0.078, 0.052], [0.01, 0.01]],
          {
            radialSegs: 8,
            tubularSegs: 12,
            colorFn: t => lerpHex(FUR_LIGHT, CYAN_CORE, Math.pow(t, 1.8) * 0.72),
            energyFn: t => Math.pow(t, 1.8) * 0.78
          }
        );
      }
      // Crimson war-paint below the eyes.
      b.tube(
        [
          [side * 0.21, -0.08, 0.44],
          [side * 0.36, -0.12, 0.3],
          [side * 0.49, -0.16, 0.1]
        ],
        [0.028, 0.042, 0.014],
        { radialSegs: 8, tubularSegs: 10, colorFn: () => CRIMSON, energyFn: () => 0.65 }
      );
    }
  }, 'fox-head');

  // HARD METALLIC HEAD CROWN: Antlers, nose ridge, diadem & obsidian brow plates!
  smoothMesh(head, metalMat, b => {
    b.tube(
      [[0, 0.22, 0.42], [0, 0.08, 0.72], [0, -0.02, 0.96]],
      [0.055, 0.038, 0.014],
      { radialSegs: 8, tubularSegs: 10, colorFn: t => lerpHex(CRIMSON, GOLD, t), energyFn: t => 0.22 + 0.45 * t }
    );
    b.orb(0, 0.31, 0.43, 0.095, 0.15, 0.055, GOLD, 0.45, 12, 8);
    b.orb(0, 0.32, 0.48, 0.048, 0.092, 0.038, CYAN_CORE, 1.0, 10, 8);
    for (const side of [-1, 1]) {
      b.tube(
        [
          [side * 0.16, 0.34, 0.08],
          [side * 0.34, 0.68, -0.18],
          [side * 0.54, 1.04, -0.48],
          [side * 0.44, 1.38, -0.68]
        ],
        [0.072, 0.054, 0.032, 0.005],
        { radialSegs: 10, tubularSegs: 16, colorFn: t => lerpHex(GOLD, CYAN_CORE, Math.pow(t, 1.6)), energyFn: t => 0.22 + 0.65 * t }
      );
      b.tube(
        [
          [side * 0.13, 0.12, 0.45],
          [side * 0.29, 0.19, 0.39],
          [side * 0.44, 0.29, 0.22]
        ],
        [0.028, 0.042, 0.014],
        { radialSegs: 8, tubularSegs: 10, colorFn: () => INK_NOSE, energyFn: () => 0.05 }
      );
    }
  }, 'fox-head-crown');

  // Four TRUE 2-JOINT ARTICULATED athletic canine legs (blended shoulder/haunch -> bent elbow/hock -> slender paw).
  const feet = [];
  const strikes = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const upper = joint(spine, 'fox-leg', side * 0.34, end === 1 ? 0.22 : 0.18, end * 0.82);
      const kneePos = end === 1 ? [side * 0.04, -0.66, -0.14] : [side * 0.03, -0.64, -0.26];
      const lower = joint(upper, 'fox-foreleg', kneePos[0], kneePos[1], kneePos[2]);

      // Upper muscular shoulder-arm / rear thigh tapering gracefully from inside the torso into the joint
      smoothMesh(upper, furMat, b => {
        b.orb(0, 0.04, 0, 0.25, 0.26, 0.28, end === 1 ? FUR_LIGHT : FUR_SOFT, 0.05, 14, 10);
        b.tube(
          [
            [0, 0.08, 0.02],
            [side * 0.04, -0.28, end === 1 ? -0.06 : 0.08],
            kneePos
          ],
          [[0.25, 0.29], [0.2, 0.22], [0.14, 0.15]],
          {
            radialSegs: 14,
            tubularSegs: 16,
            colorFn: t => lerpHex(FUR_LIGHT, FUR_SOFT, t),
            energyFn: () => 0.04
          }
        );
        b.orb(kneePos[0], kneePos[1], kneePos[2], 0.14, 0.14, 0.15, FUR_SOFT, 0.06, 10, 8);
      }, 'fox-upper-limb');

      // Lower foreleg / cannon bone + flexible ankle + velvety paw + spirit claws
      smoothMesh(lower, furMat, b => {
        b.tube(
          [
            [0, 0.02, 0],
            [0, -0.36, end === 1 ? 0.12 : 0.16],
            [0, -0.78, end === 1 ? 0.18 : 0.22]
          ],
          [[0.14, 0.15], [0.115, 0.125], [0.11, 0.12]],
          {
            radialSegs: 14,
            tubularSegs: 16,
            colorFn: t => lerpHex(FUR_SOFT, t > 0.55 ? FUR_DEEP : FUR_SHADE, Math.min(1, t * 1.15)),
            energyFn: t => (t > 0.78 ? (t - 0.78) * 2.8 : 0.04)
          }
        );
        b.orb(0, -0.84, end === 1 ? 0.28 : 0.3, 0.17, 0.1, 0.24, FUR_SHADE, 0.12, 12, 8);
      }, 'fox-lower-limb');

      smoothMesh(lower, metalMat, b => {
        const az = end === 1 ? 0.17 : 0.2;
        b.tube(
          [[-0.12, -0.66, az], [0, -0.66, az + 0.13], [0.12, -0.66, az], [0, -0.66, az - 0.12], [-0.12, -0.66, az]],
          [0.032, 0.038, 0.038, 0.032, 0.032],
          { radialSegs: 8, tubularSegs: 16, colorFn: () => GOLD, energyFn: () => 0.4, capStart: false, capEnd: false }
        );
        for (const ox of [-0.085, 0, 0.085]) {
          b.orb(ox, -0.86, (end === 1 ? 0.45 : 0.47), 0.035, 0.035, 0.085, CYAN_CORE, 0.9, 8, 6);
        }
      }, 'fox-limb-armor');

      if (end === 1) strikes.push(joint(lower, 'claw-strike', 0, -0.86, 0.52));
      feet.push({ upper, lower, side, end });
    }
  }

  // Seven SILKY, SMOOTH, 2-JOINT ARTICULATED CALLIGRAPHY-BRUSH KITSUNE TAILS (zero jagged coral spikes!).
  const tails = [];
  for (let i = -3; i <= 3; i++) {
    const tail = joint(spine, 'comet-tail', i * 0.085, 0.26, -0.94);
    const arcBoost = 1 - Math.abs(i) * 0.042;
    const midPos = [0, 1.48 * arcBoost, -1.12];
    const tailTip = joint(tail, 'comet-tail-tip', midPos[0], midPos[1], midPos[2]);

    const tailMat = createSoftPlumeMaterial(0x46f6ff, 0x8d88ff, 1.76, {
      finish: 'fur',
      waveAmp: 0.17,
      waveFreq: 2.15,
      waveSpeed: 2.65 + Math.abs(i) * 0.12,
      phaseOffset: i * 0.88,
      waveByDistance: 1.0,
      waveScale: 2.4,
      flutterAxis: [1.0, 0.22, 0.34]
    });

    // Lower half of tail: smooth swelling velvet plume rising from hips
    smoothMesh(tail, tailMat, b => {
      b.tube(
        [
          [0, 0, 0],
          [0, 0.42 * arcBoost, -0.58],
          [0, 0.96 * arcBoost, -0.98],
          midPos
        ],
        [
          [0.12, 0.12],
          [0.29, 0.27],
          [0.44, 0.4],
          [0.42, 0.38]
        ],
        {
          radialSegs: 20,
          tubularSegs: 24,
          ridgeAmp: 0.018,
          ridgeCount: 5,
          colorFn: t => lerpHex(FUR_SHADE, FUR_LIGHT, Math.min(1, t * 1.2)),
          energyFn: t => 0.04 + 0.14 * t
        }
      );
    }, 'fox-tail-plume');

    // Upper articulated half: graceful tapering brushstroke curling like silk in wind!
    smoothMesh(tailTip, tailMat, b => {
      b.tube(
        [
          [0, -0.06, 0.02],
          [0, 0.74 * arcBoost, 0.04],
          [0, 1.42 * arcBoost, 0.56],
          [0, 1.88 * arcBoost, 0.98],
          [0, 2.08 * arcBoost, 1.18]
        ],
        [
          [0.42, 0.38],
          [0.36, 0.33],
          [0.22, 0.2],
          [0.085, 0.08],
          [0.008, 0.008]
        ],
        {
          radialSegs: 20,
          tubularSegs: 28,
          ridgeAmp: 0.015,
          ridgeCount: 5,
          colorFn: t => {
            if (t < 0.45) return lerpHex(FUR_LIGHT, GOLD, Math.max(0, (t - 0.18) / 0.35));
            return lerpHex(FUR_LIGHT, CYAN_CORE, Math.min(1, (t - 0.36) / 0.62));
          },
          energyFn: t => 0.16 + Math.pow(t, 1.45) * 0.82
        }
      );
    }, 'fox-tail-tip-plume');

    tails.push({ tail, tailTip, i, tailMat });
  }

  return {
    root,
    source,
    strikes,
    pose(t, hit, final, distance, lead = 0, mode = 'idle') {
      const breath = Math.sin(t * 2.6);
      const trot = Math.sin(t * 6.8);
      const isTailSpin = mode === 'combo1' || mode === 'art2';
      const isCataclysm = mode === 'combo2' || mode === 'art3';
      const spinYaw = isTailSpin ? Math.sin(hit * Math.PI) * 1.45 : 0;
      const crouch = hit * (isCataclysm ? 0.64 : 0.26);

      spine.position.z = Math.min(distance * 0.2, 1.35) * hit;
      spine.position.y = 1.42 + breath * 0.045 + crouch;
      spine.rotation.x = (isCataclysm ? -0.24 : 0.12) * hit - 0.03 + breath * 0.025;
      spine.rotation.y = (1 - Math.min(1, t / 0.95)) * 1.4 + Math.sin(t * 1.9) * 0.06 + spinYaw;
      head.rotation.set(-0.04 + (isCataclysm ? -0.2 : 0.24) * hit + breath * 0.03, -0.1 * Math.sin(t * 2.1) - spinYaw * 0.35, 0.04 * Math.sin(t * 1.7));
      halo.rotation.z = t * (0.42 + hit * 0.8);
      innerHalo.rotation.z = -t * (0.68 + hit * 1.1);

      const motionPower = Math.min(1.5, hit * (isCataclysm ? 1.45 : isTailSpin ? 1.3 : 0.95));
      for (const { tail, tailTip, i, tailMat } of tails) {
        const fanSpread = isCataclysm ? 0.44 : isTailSpin ? 0.41 : 0.34;
        const baseWave = Math.sin(t * 2.2 + i * 0.7);
        const tipLag = Math.sin(t * 2.2 - 0.95 + i * 0.7);
        const tipCross = Math.cos(t * 1.85 - 0.8 + i * 0.55);
        tail.rotation.z = -i * (fanSpread + hit * 0.065) + 0.075 * baseWave;
        tail.rotation.x = -0.28 + 0.08 * Math.cos(t * 2.4 + i * 0.55) + (isCataclysm ? 0.26 : 0.12) * hit;
        // True secondary follow-through wave lag on upper tail segment!
        tailTip.rotation.z = 0.16 * tipLag + (isTailSpin ? hit * 0.28 : 0);
        tailTip.rotation.x = 0.14 * tipCross + 0.22 * hit;
        tailTip.rotation.y = 0.12 * tipLag;

        tailMat.uniforms.uTime.value = t;
        tailMat.uniforms.uMotion.value = motionPower;
        tailMat.uniforms.strength.value = 1.56 + hit * (final || isCataclysm ? 1.35 : 0.68);
      }

      // Authentic articulated 2-joint canine leg poise & pounce!
      for (const { upper, lower, side, end } of feet) {
        const paw = (side === lead || isCataclysm) && end === 1;
        const idleShift = breath * 0.045 * end;
        const stride = hit * 0.35 * side * end * trot;
        if (paw && hit > 0.02) {
          // Leading forepaw raises shoulder & extends elbow into a slashing strike!
          upper.rotation.x = -0.18 - hit * (isCataclysm ? 1.38 : 1.18);
          upper.rotation.z = side * 0.26 * hit;
          upper.rotation.y = -side * 0.32 * hit;
          lower.rotation.x = 0.24 - hit * 0.52;
        } else {
          const baseUpper = end === 1 ? (0.14 + idleShift) : (-0.22 - idleShift);
          const baseLower = end === 1 ? (-0.22 - idleShift * 1.4) : (0.34 + idleShift * 1.4);
          upper.rotation.x = baseUpper + stride + hit * (end === 1 ? -0.35 : 0.32);
          upper.rotation.z = side * 0.04;
          upper.rotation.y = 0;
          lower.rotation.x = baseLower - hit * (end === 1 ? -0.22 : 0.42);
        }
      }

      const str = 1.54 + hit * (final || isCataclysm ? 1.32 : 0.66);
      for (const m of [furMat, maneMat, silkMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.12 + hit * (final ? 1.2 : 0.6);
      auraSparks.update(t, Math.max(hit, final || isCataclysm ? 0.9 : 0.25));
    }
  };
}
