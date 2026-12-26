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

const CHARCOAL = 0x16121f;
const CRIMSON_DEEP = 0x6e0e1e;
const CRIMSON_HOT = 0xd92536;
const EMBER = 0xff6b24;
const GOLD = 0xe59b28;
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
 * 3rd Mythic Spirit Beast: Hỏa Lân (Imperial Flame Qilin / Solar War-Lion).
 * Built with strict Soft-vs-Hard material contrast:
 * - Soft velvety obsidian-crimson fur body + GPU-flowing blazing flame mane & 3 fire-plume tails
 * - Hard forged obsidian-gold war-antlers, imperial shoulder pauldrons, spine blades, greaves & Solar Sun-Wheel
 * - Expressive 3D predator irises ('spirit-irises') visible head-on and in profile
 */
export function createFlameQilin(scene) {
  const root = joint(scene, 'flame-qilin');
  const furMat = createSpiritMaterial(0xff7a2e, 0xd92536, 1.75, { finish: 'fur', waveAmp: 0 });
  const maneMat = createSoftPlumeMaterial(0xffb845, 0xd92536, 1.88, {
    finish: 'fur', waveAmp: 0.14, waveFreq: 5.2, waveSpeed: 4.5, flutterAxis: [0.85, 0.45, 0.4]
  });
  const silkMat = createSoftPlumeMaterial(0xffcf5a, 0xb8162c, 1.72, {
    finish: 'silk', waveAmp: 0.3, waveFreq: 5.0, waveSpeed: 4.4, flutterAxis: [0.95, 0.55, 0.35]
  });
  const metalMat = createHardArmorMaterial(0xffb845, 0xff4928, 1.9);
  const haloMat = createHaloMaterial(0xff8e36, 0.56);

  const spine = joint(root, 'qilin-spine', 0, 1.54, 0);

  // SOFT: Heavy muscular obsidian-crimson leonine/qilin body & glowing magma chest core.
  smoothMesh(spine, furMat, b => {
    b.tube(
      [[0, 0.12, -1.08], [0, 0.24, -0.55], [0, 0.34, 0.12], [0, 0.52, 0.72], [0, 0.78, 1.08], [0, 1.02, 1.24]],
      [[0.25, 0.28], [0.48, 0.52], [0.52, 0.56], [0.64, 0.68], [0.54, 0.58], [0.36, 0.38]],
      {
        radialSegs: 18,
        tubularSegs: 34,
        colorFn: t => lerpHex(CHARCOAL, CRIMSON_DEEP, Math.pow(t, 0.85)),
        energyFn: t => (t > 0.7 ? (t - 0.7) * 0.55 : 0.04)
      }
    );
    b.tube(
      [[0, -0.02, -0.66], [0, 0.02, 0.08], [0, 0.22, 0.82], [0, 0.62, 1.18]],
      [[0.26, 0.2], [0.4, 0.3], [0.52, 0.42], [0.34, 0.3]],
      {
        radialSegs: 14,
        tubularSegs: 20,
        colorFn: t => lerpHex(CRIMSON_DEEP, CRIMSON_HOT, t),
        energyFn: t => 0.12 + 0.22 * t
      }
    );
  }, 'qilin-body');

  // SOFT FLOWING: Colossal blazing imperial lion-flame mane wrapping chest & shoulders!
  smoothMesh(spine, maneMat, b => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sx = Math.sin(a) * 0.48;
      const sy = 0.62 + Math.cos(a) * 0.4;
      const sz = 0.94 - Math.abs(Math.sin(a)) * 0.14;
      const flare = 0.46 + (Math.cos(a) < 0 ? 0.3 : 0.22);
      b.tube(
        [
          [sx * 0.8, sy + 0.12, sz + 0.12],
          [sx * 1.25, sy + 0.06, sz - 0.22],
          [sx * 1.48, sy - flare * 0.55, sz - 0.76]
        ],
        [[0.2, 0.18], [0.24, 0.2], [0.018, 0.018]],
        {
          radialSegs: 10,
          tubularSegs: 14,
          colorFn: t => lerpHex(i % 2 ? CRIMSON_HOT : EMBER, SUN_CORE, Math.pow(t, 1.85)),
          energyFn: t => Math.pow(t, 1.65) * 0.88
        }
      );
    }
  }, 'qilin-mane');

  // SOFT BILLOWING SILK: Flowing golden-crimson flame sashes streaming back.
  smoothMesh(spine, silkMat, b => {
    for (const side of [-1, 1]) {
      b.ribbon(
        [
          [side * 0.48, 0.74, 0.84],
          [side * 1.04, 1.18, 0.02],
          [side * 1.56, 0.96, -0.96],
          [side * 1.92, 1.26, -1.94],
          [side * 2.18, 0.78, -2.68]
        ],
        [0.18, 0.3, 0.26, 0.16, 0.02],
        {
          segL: 28,
          segW: 4,
          colorBase: CRIMSON_HOT,
          colorTip: SUN_CORE,
          energyBase: 0.22,
          energyTip: 0.86,
          normalHint: [side * 0.25, 1, 0]
        }
      );
    }
  }, 'qilin-silk');

  // HARD METALLIC ARMOR: Forged imperial gold shoulder war-pauldrons, chest furnace reactor & spine flame crests!
  smoothMesh(spine, metalMat, b => {
    b.orb(0, 0.32, 1.32, 0.18, 0.22, 0.11, GOLD, 0.32, 14, 10);
    b.orb(0, 0.32, 1.39, 0.1, 0.13, 0.06, SUN_CORE, 0.98, 12, 8);
    for (const side of [-1, 1]) {
      b.feather({
        origin: [side * 0.48, 0.66, 0.7],
        dir: [side * 0.62, 0.5, -0.64],
        normal: [side * 0.4, 0.85, 0.25],
        length: 1.08,
        width: 0.48,
        arch: 0.18,
        sweep: side * 0.16,
        camber: 0.085,
        colorBase: CHARCOAL,
        colorTip: GOLD,
        energyBase: 0.14,
        energyTip: 0.72,
        segL: 12,
        segW: 3
      });
    }
    for (let i = 0; i < 5; i++) {
      const z = 0.62 - i * 0.38;
      b.tube(
        [[0, 0.58 - i * 0.06, z], [0, 0.98 - i * 0.05, z - 0.16], [0, 1.24 - i * 0.07, z - 0.46]],
        [0.085, 0.058, 0.008],
        { radialSegs: 8, tubularSegs: 10, colorFn: t => lerpHex(GOLD, SUN_CORE, t), energyFn: t => 0.28 + 0.68 * t }
      );
    }
  }, 'qilin-armor');

  // Colossal spinning Solar Sun-Wheel Halo with 8 blazing forged flame spears!
  const halo = joint(spine, 'qilin-halo', 0, 1.18, -0.36);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.062, 12, 64), haloMat));
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.032, 10, 56), haloMat);
  halo.add(innerHalo);
  smoothMesh(halo, metalMat, b => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      b.tube(
        [[ca * 1.44, sa * 1.44, 0], [ca * 2.02, sa * 2.02, -0.06]],
        [0.08, 0.006],
        { radialSegs: 7, tubularSegs: 6, colorFn: t => lerpHex(GOLD, SUN_CORE, t), energyFn: t => 0.32 + 0.66 * t }
      );
      b.orb(ca * 1.58, sa * 1.58, 0.06, 0.11, 0.11, 0.11, i % 2 ? SUN_CORE : EMBER, 0.98, 10, 8);
    }
  }, 'qilin-halo-blades');

  const auraSparks = createSpiritAuraParticles(root, 0xff9d3b, 0xff2846, 72);

  // Fierce Imperial Qilin / War-Lion Head with curved dragon-flame antlers & expressive 3D irises!
  const head = joint(spine, 'qilin-crown', 0, 1.1, 1.32);
  const source = joint(head, 'qilin-muzzle', 0, -0.08, 1.12);

  smoothMesh(head, furMat, b => {
    b.orb(0, 0.06, 0.02, 0.5, 0.44, 0.5, CHARCOAL, 0.06, 20, 14);
    b.tube(
      [[0, -0.04, 0.2], [0, -0.08, 0.58], [0, -0.1, 0.94]],
      [[0.34, 0.29], [0.24, 0.2], [0.14, 0.11]],
      { radialSegs: 16, tubularSegs: 16, colorFn: t => lerpHex(CHARCOAL, CRIMSON_DEEP, t * 0.7), energyFn: () => 0.06 }
    );
    b.tube(
      [[0, -0.2, 0.26], [0, -0.26, 0.64], [0, -0.24, 0.9]],
      [[0.22, 0.12], [0.14, 0.08], [0.07, 0.05]],
      { radialSegs: 10, tubularSegs: 12, colorFn: () => CRIMSON_DEEP, energyFn: () => 0.1 }
    );
    for (const side of [-1, 1]) {
      // Flowing blazing cheek mane tufts
      for (let k = 0; k < 3; k++) {
        b.tube(
          [
            [side * (0.36 + k * 0.04), -0.02 - k * 0.08, 0.22],
            [side * (0.68 + k * 0.06), -0.1 - k * 0.1, -0.08],
            [side * (0.94 + k * 0.08), -0.22 - k * 0.12, -0.46]
          ],
          [[0.11, 0.08], [0.085, 0.06], [0.01, 0.01]],
          { radialSegs: 8, tubularSegs: 12, colorFn: t => lerpHex(CRIMSON_HOT, SUN_CORE, Math.pow(t, 1.6)), energyFn: t => Math.pow(t, 1.5) * 0.85 }
        );
      }
    }
  }, 'qilin-head');

  // HARD METALLIC CROWN: Towering twin forked dragon-flame antlers, armored brow, nose crest & fierce fangs!
  smoothMesh(head, metalMat, b => {
    b.tube(
      [[0, 0.24, 0.42], [0, 0.1, 0.74], [0, -0.02, 0.94]],
      [0.068, 0.048, 0.02],
      { radialSegs: 8, tubularSegs: 10, colorFn: t => lerpHex(GOLD, EMBER, t), energyFn: t => 0.2 + 0.5 * t }
    );
    b.orb(0, 0.34, 0.42, 0.11, 0.17, 0.06, GOLD, 0.42, 12, 8);
    b.orb(0, 0.35, 0.47, 0.056, 0.1, 0.04, SUN_CORE, 1.0, 10, 8);
    for (const side of [-1, 1]) {
      // Towering forked imperial Qilin dragon-antler horns!
      b.tube(
        [
          [side * 0.16, 0.34, 0.08],
          [side * 0.42, 0.74, -0.18],
          [side * 0.66, 1.24, -0.46],
          [side * 0.52, 1.64, -0.68]
        ],
        [0.09, 0.068, 0.042, 0.006],
        { radialSegs: 10, tubularSegs: 18, colorFn: t => lerpHex(GOLD, SUN_CORE, Math.pow(t, 1.5)), energyFn: t => 0.24 + 0.68 * t }
      );
      // Secondary forward horn branch
      b.tube(
        [[side * 0.44, 0.8, -0.22], [side * 0.72, 1.05, 0.06], [side * 0.84, 1.28, 0.18]],
        [0.048, 0.03, 0.005],
        { radialSegs: 8, tubularSegs: 10, colorFn: t => lerpHex(GOLD, EMBER, t), energyFn: t => 0.32 + 0.62 * t }
      );
      // Fierce serrated obsidian-gold brow visor & ivory-gold fangs
      b.tube(
        [[side * 0.12, 0.13, 0.46], [side * 0.31, 0.22, 0.39], [side * 0.48, 0.34, 0.18]],
        [0.036, 0.052, 0.014],
        { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: () => 0.18 }
      );
      b.tube(
        [[side * 0.14, -0.14, 0.78], [side * 0.16, -0.32, 0.84]],
        [0.038, 0.005],
        { radialSegs: 8, tubularSegs: 6, colorFn: () => SUN_CORE, energyFn: () => 0.42 }
      );
    }
  }, 'qilin-head-crown');
  addSpiritEyes(head, furMat, true);

  // Four heavy armored war-legs with golden greaves & molten burning claws!
  const feet = [];
  const strikes = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const leg = joint(spine, 'qilin-leg', side * 0.5, 0.06, end * 0.88);
      smoothMesh(leg, furMat, b => {
        const kneeZ = end === 1 ? -0.14 : -0.24;
        b.tube(
          [[0, 0.3, 0], [side * 0.06, -0.28, -0.04], [side * 0.04, -0.82, kneeZ], [0, -1.32, 0.06]],
          [[0.34, 0.38], [0.26, 0.28], [0.18, 0.2], [0.16, 0.18]],
          { radialSegs: 14, tubularSegs: 20, colorFn: t => lerpHex(CHARCOAL, CRIMSON_DEEP, t), energyFn: t => (t > 0.78 ? (t - 0.78) * 3.0 : 0.04) }
        );
        b.orb(0, -1.4, 0.16, 0.22, 0.12, 0.3, CHARCOAL, 0.12, 12, 8);
      }, 'qilin-limb');
      smoothMesh(leg, metalMat, b => {
        // Forged golden shin greave & blazing lion claws!
        b.tube(
          [[0, -0.62, 0.1], [0, -1.02, 0.14], [0, -1.28, 0.12]],
          [[0.19, 0.12], [0.17, 0.11], [0.15, 0.1]],
          { radialSegs: 10, tubularSegs: 10, colorFn: () => GOLD, energyFn: () => 0.3 }
        );
        for (const ox of [-0.11, 0, 0.11]) {
          b.orb(ox, -1.42, 0.38, 0.048, 0.048, 0.11, SUN_CORE, 0.94, 8, 6);
        }
      }, 'qilin-limb-armor');
      if (end === 1) strikes.push(joint(leg, 'claw-strike', 0, -1.42, 0.44));
      feet.push({ leg, side, end });
    }
  }

  // Three colossal soft flowing fire-plume tails with staggered GPU wave deformation!
  const tails = [];
  for (let i = -1; i <= 1; i++) {
    const tail = joint(spine, 'flame-tail', i * 0.18, 0.26, -0.96);
    const arcBoost = i === 0 ? 1.06 : 0.94;
    const tailMat = createSoftPlumeMaterial(0xffb845, 0xd92536, 1.88, {
      finish: 'fur',
      waveAmp: 0.4,
      waveFreq: 4.3,
      waveSpeed: 3.9 + Math.abs(i) * 0.25,
      phaseOffset: i * 1.15,
      waveByDistance: 1.0,
      waveScale: 3.5,
      flutterAxis: [1.0, 0.32, 0.42]
    });
    smoothMesh(tail, tailMat, b => {
      b.tube(
        [
          [0, 0, 0],
          [0, 0.58 * arcBoost, -0.68],
          [0, 1.46 * arcBoost, -1.24],
          [0, 2.38 * arcBoost, -1.06],
          [0, 3.12 * arcBoost, -0.42],
          [0, 3.62 * arcBoost, 0.02]
        ],
        [
          [0.16, 0.16],
          [0.36, 0.33],
          [0.52, 0.46],
          [0.44, 0.38],
          [0.22, 0.19],
          [0.014, 0.014]
        ],
        {
          radialSegs: 18,
          tubularSegs: 38,
          ridgeAmp: 0.1,
          ridgeCount: 6,
          colorFn: t => {
            if (t < 0.3) return lerpHex(CHARCOAL, CRIMSON_HOT, t / 0.3);
            if (t < 0.68) return lerpHex(CRIMSON_HOT, EMBER, (t - 0.3) / 0.38);
            return lerpHex(EMBER, SUN_CORE, (t - 0.68) / 0.32);
          },
          energyFn: t => (t < 0.35 ? 0.08 : Math.pow((t - 0.35) / 0.65, 1.45) * 0.98)
        }
      );
      for (const side of [-1, 1]) {
        b.feather({
          origin: [side * 0.28, 1.32 * arcBoost, -1.1],
          dir: [side * 0.34, 0.88, -0.16],
          normal: [side * 0.25, 0.15, 0.95],
          length: 1.62 * arcBoost,
          width: 0.46,
          arch: 0.25,
          sweep: side * 0.26,
          camber: 0.05,
          colorBase: CRIMSON_HOT,
          colorTip: SUN_CORE,
          energyBase: 0.22,
          energyTip: 0.95,
          segL: 16,
          segW: 4
        });
      }
    }, 'qilin-tail-plume');
    tails.push({ tail, i, tailMat });
  }

  return {
    root,
    source,
    strikes,
    pose(t, hit, final, distance, lead = 0, mode = 'idle') {
      const run = Math.sin(t * 7.2);
      const isRoar = mode === 'combo2' || mode === 'art3';
      const isSpin = mode === 'combo1' || mode === 'art2';
      spine.position.z = Math.min(distance * 0.22, 1.35) * hit;
      spine.position.y = 1.54 + Math.sin(t * 3.8) * 0.08 + hit * (isRoar ? 0.78 : 0.38);
      spine.rotation.x = (isRoar ? -0.32 : 0.16) * hit - 0.04;
      spine.rotation.y = (1 - Math.min(1, t / 0.95)) * 1.4 + run * 0.1 + (isSpin ? Math.sin(hit * Math.PI) * 1.3 : 0);
      head.rotation.set(-0.04 + (isRoar ? -0.28 : 0.24) * hit, -0.16 * run, 0.06 * run);
      halo.rotation.z = t * (0.52 + hit * 0.95);
      innerHalo.rotation.z = -t * (0.85 + hit * 1.2);

      const motionPower = Math.min(1.65, hit * (isRoar ? 1.55 : isSpin ? 1.35 : 1.0));
      for (const { tail, i, tailMat } of tails) {
        tail.rotation.z = -i * (0.48 + hit * 0.08) + 0.06 * Math.sin(t * 3.0 + i);
        tail.rotation.x = -0.3 + 0.12 * Math.sin(t * 3.2 + i * 0.8) + (isRoar ? 0.3 : 0.14) * hit;
        tailMat.uniforms.uTime.value = t;
        tailMat.uniforms.uMotion.value = motionPower;
        tailMat.uniforms.strength.value = 1.65 + hit * (final || isRoar ? 1.45 : 0.75);
      }
      for (const { leg, side, end } of feet) {
        const paw = (side === lead || isRoar) && end === 1;
        const reach = paw ? (isRoar ? 1.9 : 1.72) : lead ? 0.48 : 1.05;
        leg.rotation.x = side * end * run * 0.2 - hit * (end === 1 ? reach : -0.52);
        leg.rotation.z = paw ? side * 0.44 * hit : 0;
        leg.rotation.y = paw ? -side * 0.38 * hit : 0;
      }
      const str = 1.62 + hit * (final || isRoar ? 1.42 : 0.72);
      for (const m of [furMat, maneMat, silkMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.18 + hit * (final || isRoar ? 1.3 : 0.65);
      auraSparks.update(t, Math.max(hit, final || isRoar ? 0.95 : 0.28));
    }
  };
}
