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

const INDIGO_DEEP = 0x0f0a2c;
const INDIGO_MID = 0x261a6c;
const VIOLET_LIGHT = 0x7a52f5;
const SILVER_HEAD = 0xd5dcff;
const GOLD = 0xd98a1c;
const CYAN_BOLT = 0x3eeeff;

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

export function createThunderHawk(scene) {
  const root = joint(scene, 'thunder-hawk');
  // True Soft-vs-Hard separation: soft avian down torso, airy barb-textured fluttering wings/tail streamers,
  // and hard forged metallic Valkyrie helm, golden beak, armor breastplate, talons & wing spars.
  const bodyMat = createSpiritMaterial(0x64f2ff, 0xa26eff, 1.76, { finish: 'fur', waveAmp: 0 });
  const featherMat = createSoftPlumeMaterial(0x64f2ff, 0xa26eff, 1.85, {
    finish: 'feather', waveAmp: 0.16, waveFreq: 4.8, waveSpeed: 5.2, flutterAxis: [0.35, 0.9, 0.5]
  });
  const tailMat = createSoftPlumeMaterial(0x64f2ff, 0xb17bff, 1.88, {
    finish: 'feather', waveAmp: 0.34, waveFreq: 4.4, waveSpeed: 4.2, flutterAxis: [0.95, 0.5, 0.32]
  });
  const metalMat = createHardArmorMaterial(0x64f2ff, 0xffc65e, 1.9);
  const haloMat = createHaloMaterial(0x88d8ff, 0.54);

  const body = joint(root, 'hawk-body', 0, 2.25, 0);
  const head = joint(body, 'eagle-crest', 0, 0.52, 0.96);
  addSpiritEyes(head,bodyMat,false);
  const source = joint(head, 'thunder-beak', 0, -0.08, 0.98);

  // SOFT DOWN: Muscular streamlined avian torso & thighs.
  smoothMesh(body, bodyMat, b => {
    b.tube(
      [[0, -0.34, -0.95], [0, -0.08, -0.4], [0, 0.14, 0.25], [0, 0.34, 0.78], [0, 0.54, 1.05]],
      [[0.18, 0.18], [0.46, 0.42], [0.64, 0.6], [0.52, 0.52], [0.34, 0.34]],
      {
        radialSegs: 18,
        tubularSegs: 32,
        colorFn: t => lerpHex(INDIGO_DEEP, INDIGO_MID, t),
        energyFn: t => (t > 0.65 ? (t - 0.65) * 0.42 : 0.04)
      }
    );
    for (const side of [-1, 1]) {
      b.tube(
        [[side * 0.32, -0.14, 0.08], [side * 0.38, -0.46, 0.32], [side * 0.34, -0.78, 0.44]],
        [[0.22, 0.26], [0.15, 0.16], [0.085, 0.085]],
        {
          radialSegs: 12,
          tubularSegs: 14,
          colorFn: t => lerpHex(INDIGO_DEEP, GOLD, Math.pow(t, 2.2)),
          energyFn: t => Math.pow(t, 2.2) * 0.34
        }
      );
    }
  }, 'hawk-torso');

  // HARD METALLIC ARMOR: Gilded breast collar plates, chest core gem & curved golden storm talons!
  smoothMesh(body, metalMat, b => {
    for (let row = 0; row < 2; row++) {
      for (let i = -2; i <= 2; i++) {
        b.feather({
          origin: [i * 0.18, 0.38 - row * 0.18, 0.74 - Math.abs(i) * 0.09],
          dir: [i * 0.28, -0.92, 0.26],
          normal: [i * 0.35, 0.2, 0.9],
          length: 0.56 + (2 - Math.abs(i)) * 0.08,
          width: 0.26,
          arch: 0.09,
          sweep: 0,
          camber: 0.045,
          colorBase: row === 0 ? GOLD : INDIGO_MID,
          colorTip: row === 0 ? SILVER_HEAD : CYAN_BOLT,
          energyBase: row === 0 ? 0.22 : 0.1,
          energyTip: row === 0 ? 0.58 : 0.74,
          segL: 10,
          segW: 3
        });
      }
    }
    b.orb(0, 0.16, 0.88, 0.17, 0.24, 0.12, GOLD, 0.42, 14, 10);
    b.orb(0, 0.16, 0.94, 0.095, 0.15, 0.075, CYAN_BOLT, 1.0, 12, 8);
    for (const side of [-1, 1]) {
      for (const ox of [-0.08, 0, 0.08]) {
        b.tube(
          [
            [side * 0.34 + ox, -0.78, 0.44],
            [side * 0.34 + ox * 1.4, -0.94, 0.64],
            [side * 0.34 + ox * 1.6, -1.06, 0.5]
          ],
          [0.048, 0.036, 0.008],
          { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: t => 0.24 + t * 0.45 }
        );
      }
    }
  }, 'hawk-chest-armor');

  // SOFT BILLOWING TAIL PLUMES: 5 long undulating phoenix-hawk tail streamer feathers with GPU wind wave!
  smoothMesh(body, tailMat, b => {
    for (let i = -2; i <= 2; i++) {
      const center = i === 0;
      const len = center ? 4.25 : 3.65 - Math.abs(i) * 0.3;
      b.feather({
        origin: [i * 0.12, -0.26, -0.78],
        dir: [i * 0.24, -0.34 - Math.abs(i) * 0.04, -0.92],
        normal: [0, 1, -0.25],
        length: len,
        width: center ? 0.48 : 0.36,
        arch: 0.48,
        sweep: i * 0.28,
        camber: 0.07,
        colorBase: INDIGO_DEEP,
        colorTip: center ? CYAN_BOLT : VIOLET_LIGHT,
        energyBase: 0.06,
        energyTip: center ? 0.98 : 0.84,
        segL: 24,
        segW: 4
      });
    }
  }, 'hawk-tail-streamers');

  // Floating crackling storm halo + 8 radiant HARD metallic golden lightning spear nodes!
  const halo = joint(body, 'hawk-halo', 0, 0.58, -0.28);
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.056, 12, 64), haloMat);
  halo.add(haloMesh);
  const stormRing = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.028, 10, 56), haloMat);
  halo.add(stormRing);
  smoothMesh(halo, metalMat, b => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      b.tube(
        [[ca * 1.46, sa * 1.46, 0], [ca * 1.98, sa * 1.98, -0.08]],
        [0.072, 0.006],
        { radialSegs: 7, tubularSegs: 6, colorFn: t => lerpHex(GOLD, CYAN_BOLT, t), energyFn: t => 0.35 + 0.55 * t }
      );
      b.orb(ca * 1.62, sa * 1.62, 0.05, 0.09, 0.09, 0.09, i % 2 ? CYAN_BOLT : VIOLET_LIGHT, 1.0, 10, 8);
    }
  }, 'hawk-halo-spikes');

  const auraSparks = createSpiritAuraParticles(root, 0x62f4ff, 0xa855f7, 64);

  // SOFT HEAD DOWN + HARD METALLIC VALKYRIE HELM/BEAK + FLUTTERING CREST PLUMES!
  smoothMesh(head, bodyMat, b => {
    b.orb(0, 0.04, 0.06, 0.38, 0.34, 0.46, INDIGO_DEEP, 0.08, 18, 14);
    b.orb(0, 0.16, 0.02, 0.34, 0.24, 0.42, SILVER_HEAD, 0.14, 16, 12);
    b.orb(0, -0.09, 0.58, 0.09, 0.07, 0.14, CYAN_BOLT, 0.96, 10, 8);
  }, 'hawk-head');

  smoothMesh(head, metalMat, b => {
    b.tube(
      [[0, 0.06, 0.32], [0, 0.045, 0.72], [0, -0.11, 1.0], [0, -0.28, 0.92]],
      [[0.2, 0.22], [0.145, 0.165], [0.068, 0.072], [0.01, 0.01]],
      { radialSegs: 14, tubularSegs: 18, colorFn: t => lerpHex(GOLD, 0xfff5c4, Math.sin(t * Math.PI) * 0.45), energyFn: t => 0.24 + t * 0.48 }
    );
    b.orb(0, 0.34, 0.35, 0.1, 0.14, 0.065, GOLD, 0.45, 12, 8);
    b.orb(0, 0.35, 0.41, 0.054, 0.088, 0.038, CYAN_BOLT, 1.0, 10, 8);
    for (const side of [-1, 1]) {
      b.tube(
        [[side * 0.11, 0.15, 0.42], [side * 0.28, 0.22, 0.34], [side * 0.44, 0.31, 0.12]],
        [0.036, 0.048, 0.012],
        { radialSegs: 8, tubularSegs: 10, colorFn: () => GOLD, energyFn: t => 0.2 + 0.42 * t }
      );
    }
  }, 'hawk-head-armor');

  smoothMesh(head, featherMat, b => {
    b.feather({
      origin: [0, 0.34, 0.18],
      dir: [0, 0.55, -0.84],
      normal: [0, 0.85, 0.5],
      length: 1.54,
      width: 0.25,
      arch: 0.22,
      sweep: 0,
      camber: 0.04,
      colorBase: GOLD,
      colorTip: CYAN_BOLT,
      energyBase: 0.26,
      energyTip: 0.98,
      segL: 16,
      segW: 3
    });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        b.feather({
          origin: [side * (0.11 + i * 0.085), 0.27 - i * 0.055, 0.1 - i * 0.08],
          dir: [side * (0.3 + i * 0.16), 0.42 - i * 0.12, -0.86],
          normal: [side * 0.3, 0.9, 0.2],
          length: 1.6 - i * 0.18,
          width: 0.25 - i * 0.02,
          arch: 0.22,
          sweep: side * 0.12,
          camber: 0.035,
          colorBase: i % 2 ? GOLD : INDIGO_MID,
          colorTip: i === 0 ? CYAN_BOLT : VIOLET_LIGHT,
          energyBase: 0.2,
          energyTip: 0.96,
          segL: 16,
          segW: 3
        });
      }
    }
  }, 'hawk-crest-plumes');

  // Two colossal arched two-segment wings: HARD golden leading spars & spurs + SOFT fluttering barb feathers!
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'storm-wing', side * 0.42, 0.22, 0.08);
    const fan = joint(wing, 'primary-feathers', side * 1.56, 0.56, -0.14);

    smoothMesh(wing, metalMat, b => {
      // Sleek sculpted dark-obsidian & forged-gold wing blade spar (no chunky white pipe!).
      b.tube(
        [[0, 0, 0.22], [side * 0.65, 0.34, 0.3], [side * 1.24, 0.52, 0.16], [side * 1.62, 0.56, -0.12]],
        [[0.115, 0.13], [0.095, 0.11], [0.075, 0.085], [0.055, 0.065]],
        { radialSegs: 12, tubularSegs: 20, colorFn: t => lerpHex(INDIGO_DEEP, GOLD, Math.pow(t, 0.65)), energyFn: t => 0.12 + t * 0.28 }
      );
      b.feather({
        origin: [side * 0.12, 0.06, 0.24],
        dir: [side * 0.92, 0.34, -0.18],
        normal: [0, 0.9, 0.4],
        length: 1.56,
        width: 0.34,
        arch: 0.14,
        sweep: 0.08 * side,
        camber: 0.05,
        colorBase: GOLD,
        colorTip: CYAN_BOLT,
        energyBase: 0.16,
        energyTip: 0.62,
        segL: 14,
        segW: 3
      });
    }, 'hawk-wing-spar');

    smoothMesh(wing, featherMat, b => {
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        b.feather({
          origin: [side * (0.18 + u * 1.28), 0.08 + u * 0.42, 0.18 - u * 0.2],
          dir: [side * (0.18 + u * 0.22), -0.06, -0.96],
          normal: [0, 1, 0.15],
          length: 1.62 + Math.sin(u * Math.PI) * 0.38,
          width: 0.48,
          arch: 0.16,
          sweep: side * 0.18,
          camber: 0.055,
          colorBase: i % 2 ? INDIGO_DEEP : INDIGO_MID,
          colorTip: i % 2 ? VIOLET_LIGHT : CYAN_BOLT,
          energyBase: 0.06,
          energyTip: 0.68,
          segL: 18,
          segW: 4
        });
      }
      for (let i = 0; i < 5; i++) {
        const u = i / 4;
        b.feather({
          origin: [side * (0.24 + u * 1.15), 0.14 + u * 0.36, 0.24 - u * 0.14],
          dir: [side * (0.24 + u * 0.16), 0.02, -0.95],
          normal: [0, 1, 0.15],
          length: 0.96 + Math.sin(u * Math.PI) * 0.18,
          width: 0.38,
          arch: 0.1,
          sweep: side * 0.08,
          camber: 0.04,
          colorBase: GOLD,
          colorTip: VIOLET_LIGHT,
          energyBase: 0.18,
          energyTip: 0.52,
          segL: 14,
          segW: 3
        });
      }
    }, 'hawk-inner-wing');

    smoothMesh(fan, metalMat, b => {
      b.orb(0, 0, 0.08, 0.24, 0.24, 0.17, GOLD, 0.44, 14, 10);
      b.orb(0, 0, 0.19, 0.12, 0.12, 0.09, CYAN_BOLT, 1.0, 10, 8);
      b.tube(
        [[0, 0.06, 0.12], [side * 0.42, 0.44, 0.34], [side * 0.86, 0.72, 0.22]],
        [0.095, 0.064, 0.008],
        { radialSegs: 8, tubularSegs: 10, colorFn: t => lerpHex(GOLD, CYAN_BOLT, t), energyFn: t => 0.3 + 0.58 * t }
      );
    }, 'hawk-wing-spur');

    smoothMesh(fan, featherMat, b => {
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const angle = 0.88 - t * 1.28;
        const dx = Math.cos(angle) * side;
        const dy = Math.sin(angle) * 0.85;
        const dz = -0.22 - t * 0.42;
        const length = 3.32 - t * 0.72;
        b.feather({
          origin: [0, 0, 0],
          dir: [dx, dy, dz],
          normal: [0, 0.28, 0.96],
          length,
          width: 0.5 - t * 0.06,
          arch: 0.32,
          sweep: side * 0.18 * (1 - t),
          camber: 0.065,
          colorBase: i % 2 ? INDIGO_MID : INDIGO_DEEP,
          colorTip: i % 3 === 0 ? CYAN_BOLT : i % 2 ? VIOLET_LIGHT : GOLD,
          energyBase: 0.08,
          energyTip: i % 2 ? 0.9 : 1.0,
          segL: 22,
          segW: 4
        });
      }
    }, 'hawk-outer-wing');

    wings.push({ wing, fan, side });
  }

  return {
    root,
    source,
    strikes: wings.map(({ fan }) => fan),
    pose(t, hit, final, distance, lead = 0, mode = 'idle') {
      const beat = Math.sin(t * 4.8);
      const isCrossSlash = mode === 'combo1' || mode === 'art2';
      const isSkyCall = mode === 'combo2' || mode === 'art3';
      const dive = hit * (final || isSkyCall ? 1.0 : isCrossSlash ? 0.72 : 0.48);

      body.position.set(
        0,
        2.35 + Math.cos(t * 4.8) * 0.34 + (isSkyCall ? dive * 0.85 : -dive * 0.65),
        dive * Math.min(2.8, distance * 0.48)
      );
      body.rotation.set(
        0.1 + (isSkyCall ? -0.32 : 0.48) * dive,
        Math.max(0, 1 - t / 1.05) * 1.8 + (isCrossSlash ? Math.sin(hit * Math.PI) * 0.85 : 0),
        0.12 * beat + (isCrossSlash ? lead * 0.36 * hit : 0)
      );
      head.rotation.x = -0.06 + (isSkyCall ? -0.35 : -0.2) * dive;
      halo.rotation.z = t * (0.55 + hit * 1.0);
      stormRing.rotation.z = -t * (0.88 + hit * 1.25);

      for (const { wing, fan, side } of wings) {
        wing.rotation.z = side * (0.42 * beat + (isSkyCall ? 0.45 * hit : -0.24 * dive));
        fan.rotation.z = side * (0.28 * Math.sin(t * 4.8 - 0.62) - 0.14);
        const cast = (side === lead || isCrossSlash || isSkyCall) ? hit : 0;
        fan.rotation.y = side * (0.12 + 0.68 * dive - 0.68 * cast);
        wing.rotation.y = -side * 0.52 * cast;
      }

      const motionPower = Math.min(1.6, hit * (isSkyCall ? 1.5 : 1.1) + Math.abs(beat) * 0.25);
      const str = 1.7 + 1.28 * hit;
      for (const m of [bodyMat, featherMat, tailMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.18 + hit * (final || isSkyCall ? 1.25 : 0.68);
      auraSparks.update(t, Math.max(hit, final || isSkyCall ? 0.92 : 0.3));
    }
  };
}
