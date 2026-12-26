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

  // Two seamless anatomical Bird-of-Prey Wings (continuous full-feathered airfoil from shoulder -> wrist -> soaring primary tips!).
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'storm-wing', side * 0.36, 0.26, 0.12);
    const fan = joint(wing, 'primary-feathers', side * 1.48, 0.38, -0.06);

    // Subtle contoured golden wing-leading trim tucked cleanly INSIDE the upper covert plumage (zero bare pipe!)
    smoothMesh(wing, metalMat, b => {
      b.tube(
        [[0, 0.02, 0.14], [side * 0.56, 0.24, 0.22], [side * 1.14, 0.36, 0.1], [side * 1.48, 0.38, -0.05]],
        [[0.12, 0.12], [0.095, 0.095], [0.075, 0.075], [0.055, 0.055]],
        { radialSegs: 10, tubularSegs: 18, colorFn: t => lerpHex(INDIGO_DEEP, GOLD, t * 0.85), energyFn: t => 0.1 + t * 0.25 }
      );
    }, 'hawk-wing-spar');

    // FULL LUSH INNER WING PLUMAGE: broad shoulder cuff + 9 overlapping secondary feathers curving DOWN & BACK in the wing plane!
    smoothMesh(wing, featherMat, b => {
      b.orb(side * 0.24, 0.06, 0.04, 0.42, 0.3, 0.38, INDIGO_DEEP, 0.06, 14, 10);

      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        const ox = side * (0.1 + u * 1.38);
        const oy = 0.04 + Math.sin(u * Math.PI * 0.68) * 0.36;
        const oz = 0.12 - u * 0.18;
        b.feather({
          origin: [ox, oy, oz],
          dir: [side * (0.16 + u * 0.34), -0.68 - (1 - u) * 0.16, -0.62 - (1 - u) * 0.16],
          normal: [0, 0.36, 0.93],
          length: 1.72 + Math.sin(u * Math.PI) * 0.48,
          width: 0.46,
          arch: 0.18,
          sweep: side * (0.16 + u * 0.14),
          camber: 0.06,
          colorBase: i % 2 ? INDIGO_DEEP : INDIGO_MID,
          colorTip: i % 3 === 0 ? CYAN_BOLT : VIOLET_LIGHT,
          energyBase: 0.06,
          energyTip: 0.72,
          segL: 16,
          segW: 4
        });
      }

      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const ox = side * (0.14 + u * 1.28);
        const oy = 0.1 + Math.sin(u * Math.PI * 0.65) * 0.32;
        const oz = 0.18 - u * 0.16;
        b.feather({
          origin: [ox, oy, oz],
          dir: [side * (0.28 + u * 0.28), -0.42, -0.78],
          normal: [0, 0.42, 0.9],
          length: 1.04 + Math.sin(u * Math.PI) * 0.22,
          width: 0.38,
          arch: 0.11,
          sweep: side * 0.12,
          camber: 0.045,
          colorBase: i % 2 ? GOLD : INDIGO_MID,
          colorTip: i % 2 ? VIOLET_LIGHT : CYAN_BOLT,
          energyBase: 0.16,
          energyTip: 0.56,
          segL: 12,
          segW: 3
        });
      }
    }, 'hawk-inner-wing');

    // Sleek golden feathered wrist-alula crest (replaces chunky robotic ball joint!)
    smoothMesh(fan, metalMat, b => {
      b.feather({
        origin: [-side * 0.08, 0.02, 0.06],
        dir: [side * 0.88, 0.42, 0.08],
        normal: [0, 0.35, 0.93],
        length: 0.92,
        width: 0.26,
        arch: 0.12,
        sweep: side * 0.08,
        camber: 0.05,
        colorBase: GOLD,
        colorTip: CYAN_BOLT,
        energyBase: 0.22,
        energyTip: 0.72,
        segL: 12,
        segW: 3
      });
    }, 'hawk-wing-spur');

    // OUTER WING: 10 sweeping tapered primary flight feathers aligned seamlessly with inner wing!
    smoothMesh(fan, featherMat, b => {
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        const angle = 0.54 - t * 1.42;
        const dx = Math.cos(angle) * side;
        const dy = Math.sin(angle) * 0.82 - t * 0.18;
        const dz = -0.14 - t * 0.48;
        const length = 3.15 - t * 0.92;
        b.feather({
          origin: [-side * 0.12 * t, -0.04 * t, -0.02 * t],
          dir: [dx, dy, dz],
          normal: [0, 0.36, 0.93],
          length,
          width: 0.46 - t * 0.06,
          arch: 0.26,
          sweep: side * 0.16 * (1 - t),
          camber: 0.06,
          colorBase: i % 2 ? INDIGO_MID : INDIGO_DEEP,
          colorTip: i % 3 === 0 ? CYAN_BOLT : i % 2 ? VIOLET_LIGHT : GOLD,
          energyBase: 0.08,
          energyTip: i % 2 ? 0.88 : 0.98,
          segL: 20,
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
      // Authentic majestic Eagle/Raptor wingbeat cycle:
      // Downstroke spreads full airfoil & cups air; upstroke lifts inner arm while folding outer wrist with realistic lag!
      const phase = t * 3.7;
      const stroke = Math.sin(phase);
      const liftPhase = Math.sin(phase - 1.05);
      const wristLag = Math.sin(phase - 0.92);
      const isCrossSlash = mode === 'combo1' || mode === 'art2';
      const isSkyCall = mode === 'combo2' || mode === 'art3';
      const dive = hit * (final || isSkyCall ? 1.0 : isCrossSlash ? 0.72 : 0.48);

      body.position.set(
        0,
        2.32 + liftPhase * 0.28 + (isSkyCall ? dive * 0.78 : -dive * 0.56),
        dive * Math.min(2.6, distance * 0.45)
      );
      body.rotation.set(
        0.12 + stroke * 0.06 + (isSkyCall ? -0.3 : 0.42) * dive,
        Math.max(0, 1 - t / 1.05) * 1.8 + (isCrossSlash ? Math.sin(hit * Math.PI) * 0.85 : 0),
        0.05 * Math.cos(phase) + (isCrossSlash ? lead * 0.34 * hit : 0)
      );
      head.rotation.x = -0.06 - stroke * 0.04 + (isSkyCall ? -0.3 : -0.18) * dive;
      halo.rotation.z = t * (0.48 + hit * 0.95);
      stormRing.rotation.z = -t * (0.78 + hit * 1.2);

      for (const { wing, fan, side } of wings) {
        const upLift = Math.max(0, stroke);
        const downPush = Math.max(0, -stroke);
        wing.rotation.z = side * (0.36 * stroke - 0.08 + (isSkyCall ? 0.42 * hit : -0.22 * dive));
        wing.rotation.x = 0.24 * downPush - 0.28 * upLift;
        fan.rotation.z = side * (0.38 * wristLag - 0.26 * upLift - 0.08);
        fan.rotation.x = -0.22 * upLift + 0.14 * downPush;

        const cast = (side === lead || isCrossSlash || isSkyCall) ? hit : 0;
        fan.rotation.y = side * (-0.12 + 0.32 * upLift + 0.58 * dive - 0.62 * cast);
        wing.rotation.y = side * (-0.18 + 0.16 * stroke) - side * 0.44 * cast;
      }

      const motionPower = Math.min(1.5, hit * (isSkyCall ? 1.45 : 1.05) + Math.abs(stroke) * 0.32);
      const str = 1.65 + 1.22 * hit;
      for (const m of [bodyMat, featherMat, tailMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.15 + hit * (final || isSkyCall ? 1.2 : 0.62);
      auraSparks.update(t, Math.max(hit, final || isSkyCall ? 0.9 : 0.28));
    }
  };
}
