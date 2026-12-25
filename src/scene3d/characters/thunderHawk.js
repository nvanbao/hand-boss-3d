import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';
import { createHaloMaterial, createSpiritMaterial } from './spiritMaterial.js';

const INDIGO_DEEP = 0x1c144a;
const INDIGO_MID = 0x3b2a8c;
const VIOLET_LIGHT = 0xa98aff;
const SILVER_HEAD = 0xebeaff;
const GOLD = 0xffc65e;
const CYAN_BOLT = 0x62f4ff;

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
  const mat = createSpiritMaterial(0x64f2ff, 0xa26eff, 1.9);
  const haloMat = createHaloMaterial(0x88d8ff, 0.54);

  const body = joint(root, 'hawk-body', 0, 2.25, 0);
  const head = joint(body, 'eagle-crest', 0, 0.52, 0.96);
  const source = joint(head, 'thunder-beak', 0, -0.08, 0.98);

  // Muscular, streamlined avian torso, glowing chest core, tucked talons & flowing tail streamers.
  smoothMesh(body, mat, b => {
    // Deep proud raptor torso arcing smoothly from tail root to broad chest & neck.
    b.tube(
      [[0, -0.34, -0.95], [0, -0.08, -0.4], [0, 0.14, 0.25], [0, 0.34, 0.78], [0, 0.54, 1.05]],
      [[0.18, 0.18], [0.46, 0.42], [0.64, 0.6], [0.52, 0.52], [0.34, 0.34]],
      {
        radialSegs: 18,
        tubularSegs: 32,
        colorFn: t => lerpHex(INDIGO_DEEP, INDIGO_MID, t),
        energyFn: t => (t > 0.65 ? (t - 0.65) * 0.45 : 0.05)
      }
    );

    // Gilded layered breast collar armor sculpted smoothly onto the chest.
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
          camber: 0.04,
          colorBase: row === 0 ? GOLD : INDIGO_MID,
          colorTip: row === 0 ? SILVER_HEAD : CYAN_BOLT,
          energyBase: row === 0 ? 0.3 : 0.12,
          energyTip: row === 0 ? 0.7 : 0.78,
          segL: 10,
          segW: 3
        });
      }
    }

    // Glowing thunder core gem embedded cleanly in the chest.
    b.orb(0, 0.16, 0.88, 0.17, 0.24, 0.12, GOLD, 0.52, 14, 10);
    b.orb(0, 0.16, 0.94, 0.095, 0.15, 0.075, CYAN_BOLT, 1.0, 12, 8);

    // Tucked raptor thighs & golden curved storm talons.
    for (const side of [-1, 1]) {
      b.tube(
        [
          [side * 0.32, -0.14, 0.08],
          [side * 0.38, -0.46, 0.32],
          [side * 0.34, -0.78, 0.44]
        ],
        [[0.22, 0.26], [0.15, 0.16], [0.085, 0.085]],
        {
          radialSegs: 12,
          tubularSegs: 14,
          colorFn: t => lerpHex(INDIGO_DEEP, GOLD, Math.pow(t, 1.8)),
          energyFn: t => Math.pow(t, 2.0) * 0.42
        }
      );
      for (const ox of [-0.08, 0, 0.08]) {
        b.tube(
          [
            [side * 0.34 + ox, -0.78, 0.44],
            [side * 0.34 + ox * 1.4, -0.94, 0.64],
            [side * 0.34 + ox * 1.6, -1.06, 0.5]
          ],
          [0.048, 0.036, 0.008],
          {
            radialSegs: 8,
            tubularSegs: 10,
            colorFn: () => GOLD,
            energyFn: t => 0.35 + t * 0.45
          }
        );
      }
    }

    // 5 long graceful undulating phoenix-hawk tail streamer feathers fanning dramatically behind.
    for (let i = -2; i <= 2; i++) {
      const center = i === 0;
      const len = center ? 4.1 : 3.55 - Math.abs(i) * 0.32;
      b.feather({
        origin: [i * 0.12, -0.26, -0.78],
        dir: [i * 0.24, -0.34 - Math.abs(i) * 0.04, -0.92],
        normal: [0, 1, -0.25],
        length: len,
        width: center ? 0.46 : 0.34,
        arch: 0.48,
        sweep: i * 0.28,
        camber: 0.07,
        colorBase: INDIGO_DEEP,
        colorTip: center ? CYAN_BOLT : VIOLET_LIGHT,
        energyBase: 0.08,
        energyTip: center ? 1.0 : 0.85,
        segL: 22,
        segW: 4
      });
    }
  }, 'hawk-torso');

  // Floating crackling storm halo behind the shoulders.
  const halo = joint(body, 'hawk-halo', 0, 0.55, -0.28);
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.052, 12, 64), haloMat);
  halo.add(haloMesh);
  const stormRing = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.026, 10, 56), haloMat);
  halo.add(stormRing);

  // Sleek regal raptor head with hooked gilded beak, fierce eyes & sweeping lightning crest plumes.
  smoothMesh(head, mat, b => {
    b.orb(0, 0.04, 0.06, 0.38, 0.34, 0.46, SILVER_HEAD, 0.14, 18, 14);

    // Sharp curved golden eagle beak.
    b.tube(
      [[0, 0.05, 0.32], [0, 0.04, 0.68], [0, -0.1, 0.94], [0, -0.24, 0.88]],
      [[0.19, 0.21], [0.14, 0.16], [0.065, 0.07], [0.012, 0.012]],
      {
        radialSegs: 14,
        tubularSegs: 18,
        colorFn: t => lerpHex(GOLD, 0xfff0b8, Math.sin(t * Math.PI) * 0.35),
        energyFn: t => 0.28 + t * 0.38
      }
    );

    // Forehead thunder diadem gem.
    b.orb(0, 0.33, 0.34, 0.085, 0.12, 0.06, GOLD, 0.58, 12, 8);
    b.orb(0, 0.34, 0.39, 0.048, 0.078, 0.035, CYAN_BOLT, 1.0, 10, 8);

    for (const side of [-1, 1]) {
      // Glowing electric eagle eyes.
      b.tube(
        [
          [side * 0.16, 0.09, 0.41],
          [side * 0.26, 0.14, 0.34],
          [side * 0.35, 0.2, 0.2]
        ],
        [0.02, 0.048, 0.018],
        {
          radialSegs: 8,
          tubularSegs: 10,
          colorFn: () => CYAN_BOLT,
          energyFn: () => 1.0
        }
      );

      // Sweeping regal storm crest feathers arching back from the crown.
      for (let i = 0; i < 3; i++) {
        b.feather({
          origin: [side * (0.11 + i * 0.09), 0.26 - i * 0.05, 0.08 - i * 0.08],
          dir: [side * (0.28 + i * 0.16), 0.38 - i * 0.12, -0.88],
          normal: [side * 0.3, 0.9, 0.2],
          length: 1.38 - i * 0.18,
          width: 0.22 - i * 0.02,
          arch: 0.18,
          sweep: side * 0.1,
          camber: 0.03,
          colorBase: i === 1 ? GOLD : INDIGO_MID,
          colorTip: CYAN_BOLT,
          energyBase: 0.18,
          energyTip: 0.95,
          segL: 14,
          segW: 3
        });
      }
    }
  }, 'hawk-head');

  // Two colossal arched two-segment wings built from smooth leading spars & dense curved feathers.
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'storm-wing', side * 0.42, 0.22, 0.08);
    const fan = joint(wing, 'primary-feathers', side * 1.56, 0.56, -0.14);

    // Inner wing: muscular arched leading edge + layered covert & secondary feathers.
    smoothMesh(wing, mat, b => {
      // Swept gilded leading-edge wing arm.
      b.tube(
        [[0, 0, 0.22], [side * 0.65, 0.34, 0.3], [side * 1.24, 0.52, 0.16], [side * 1.62, 0.56, -0.12]],
        [[0.19, 0.18], [0.16, 0.15], [0.12, 0.11], [0.095, 0.09]],
        {
          radialSegs: 12,
          tubularSegs: 20,
          colorFn: t => lerpHex(GOLD, CYAN_BOLT, Math.pow(t, 2.2) * 0.45),
          energyFn: t => 0.34 + t * 0.45
        }
      );

      // Soft upper wing shoulder plumage mantle.
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        b.feather({
          origin: [side * (0.18 + u * 1.28), 0.08 + u * 0.42, 0.18 - u * 0.2],
          dir: [side * (0.18 + u * 0.22), -0.06, -0.96],
          normal: [0, 1, 0.15],
          length: 1.55 + Math.sin(u * Math.PI) * 0.38,
          width: 0.46,
          arch: 0.16,
          sweep: side * 0.18,
          camber: 0.055,
          colorBase: i % 2 ? INDIGO_DEEP : INDIGO_MID,
          colorTip: i % 2 ? VIOLET_LIGHT : CYAN_BOLT,
          energyBase: 0.08,
          energyTip: 0.68,
          segL: 16,
          segW: 4
        });
      }

      // Secondary golden-edged covert row overlapping smoothly.
      for (let i = 0; i < 5; i++) {
        const u = i / 4;
        b.feather({
          origin: [side * (0.24 + u * 1.15), 0.14 + u * 0.36, 0.24 - u * 0.14],
          dir: [side * (0.24 + u * 0.16), 0.02, -0.95],
          normal: [0, 1, 0.15],
          length: 0.92 + Math.sin(u * Math.PI) * 0.18,
          width: 0.36,
          arch: 0.1,
          sweep: side * 0.08,
          camber: 0.04,
          colorBase: GOLD,
          colorTip: VIOLET_LIGHT,
          energyBase: 0.22,
          energyTip: 0.52,
          segL: 12,
          segW: 3
        });
      }
    }, 'hawk-inner-wing');

    // Outer wing: massive soaring primary feather fan radiating gracefully skyward & wide.
    smoothMesh(fan, mat, b => {
      // Shoulder crest orb accent.
      b.orb(0, 0, 0.08, 0.22, 0.22, 0.16, GOLD, 0.52, 14, 10);
      b.orb(0, 0, 0.18, 0.11, 0.11, 0.08, CYAN_BOLT, 1.0, 10, 8);

      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const angle = 0.88 - t * 1.28;
        const dx = Math.cos(angle) * side;
        const dy = Math.sin(angle) * 0.85;
        const dz = -0.22 - t * 0.42;
        const length = 3.25 - t * 0.72;
        b.feather({
          origin: [0, 0, 0],
          dir: [dx, dy, dz],
          normal: [0, 0.28, 0.96],
          length,
          width: 0.48 - t * 0.06,
          arch: 0.32,
          sweep: side * 0.18 * (1 - t),
          camber: 0.065,
          colorBase: i % 2 ? INDIGO_MID : INDIGO_DEEP,
          colorTip: i % 3 === 0 ? CYAN_BOLT : i % 2 ? VIOLET_LIGHT : GOLD,
          energyBase: 0.12,
          energyTip: i % 2 ? 0.92 : 1.0,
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
    strikes:wings.map(({fan})=>fan),
    pose(t, hit, final, distance, lead=0) {
      const beat = Math.sin(t * 4.8);
      const dive = hit * (final ? 1 : 0.48);
      body.position.set(
        0,
        2.35 + Math.cos(t * 4.8) * 0.34 - dive * 0.72,
        dive * Math.min(2.8, distance * 0.48)
      );
      body.rotation.set(0.1 + 0.48 * dive, Math.max(0, 1 - t / 1.05) * 1.8, 0.12 * beat);
      head.rotation.x = -0.06 - 0.24 * dive;
      halo.rotation.z = t * 0.55;
      stormRing.rotation.z = -t * 0.88;
      for (const { wing, fan, side } of wings) {
        wing.rotation.z = side * (0.42 * beat - 0.24 * dive);
        fan.rotation.z = side * (0.28 * Math.sin(t * 4.8 - 0.62) - 0.14);
        const cast=side===lead ? hit : 0;
        fan.rotation.y = side*(.12+.68*dive-.67*cast);
        wing.rotation.y = -side*.48*cast;
      }
      mat.uniforms.uTime.value = t;
      mat.uniforms.strength.value = 1.62 + 1.2 * hit;
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.0 + hit * (final ? 1.15 : 0.6);
    }
  };
}
