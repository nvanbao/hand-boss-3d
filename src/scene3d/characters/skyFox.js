import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';
import { createHaloMaterial, createSpiritMaterial } from './spiritMaterial.js';

const FUR_LIGHT = 0xf2f7ff;
const FUR_SOFT = 0xc5daf8;
const FUR_SHADE = 0x4b63a8;
const FUR_DEEP = 0x1b2957;
const GOLD = 0xffc864;
const CRIMSON = 0xd93556;
const CYAN_CORE = 0x7ef8ff;
const INK_NOSE = 0x101830;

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
  const mat = createSpiritMaterial(0x42f6ff, 0x7c8dff, 1.85);
  const haloMat = createHaloMaterial(0x56f6ff, 0.52);

  const spine = joint(root, 'fox-spine', 0, 1.48, 0);

  // Muscular, fluid, velvety celestial fox body + neck mane + flowing silk ribbons.
  smoothMesh(spine, mat, b => {
    // Sleek arched torso curving from pelvis to deep majestic chest & graceful neck.
    b.tube(
      [[0, 0.14, -1.05], [0, 0.22, -0.58], [0, 0.28, 0.08], [0, 0.42, 0.68], [0, 0.68, 1.05], [0, 0.94, 1.24]],
      [[0.22, 0.24], [0.46, 0.5], [0.44, 0.5], [0.52, 0.6], [0.46, 0.54], [0.33, 0.36]],
      {
        radialSegs: 18,
        tubularSegs: 34,
        colorFn: t => lerpHex(FUR_SHADE, FUR_LIGHT, Math.min(1, t * 1.15)),
        energyFn: t => (t > 0.72 ? (t - 0.72) * 0.6 : 0.06)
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
        energyFn: t => 0.12 + 0.18 * t
      }
    );

    // Lush collar mane ruff (layered smooth flowing fur locks wrapping the neck & chest).
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const sx = Math.sin(a) * 0.42;
      const sy = 0.52 + Math.cos(a) * 0.36;
      const sz = 0.92 - Math.abs(Math.sin(a)) * 0.12;
      const flare = 0.36 + (Math.cos(a) < 0 ? 0.26 : 0.12);
      b.tube(
        [
          [sx * 0.82, sy + 0.12, sz + 0.12],
          [sx * 1.18, sy - 0.06, sz - 0.16],
          [sx * 1.32, sy - flare, sz - 0.56]
        ],
        [[0.18, 0.16], [0.22, 0.18], [0.025, 0.025]],
        {
          radialSegs: 10,
          tubularSegs: 14,
          colorFn: t => lerpHex(i % 2 ? FUR_SOFT : FUR_LIGHT, CYAN_CORE, Math.pow(t, 2.2) * 0.55),
          energyFn: t => Math.pow(t, 2.0) * 0.58
        }
      );
    }

    // Ornate celestial crimson & gold collar sash resting smoothly on the shoulders.
    b.tube(
      [[-0.46, 0.62, 0.92], [-0.32, 0.34, 1.18], [0, 0.22, 1.28], [0.32, 0.34, 1.18], [0.46, 0.62, 0.92]],
      [0.095, 0.11, 0.125, 0.11, 0.095],
      {
        radialSegs: 12,
        tubularSegs: 20,
        colorFn: t => lerpHex(CRIMSON, GOLD, Math.abs(Math.sin(t * Math.PI * 2)) * 0.35),
        energyFn: () => 0.22
      }
    );
    b.orb(0, 0.23, 1.32, 0.12, 0.16, 0.09, GOLD, 0.45, 14, 10);
    b.orb(0, 0.23, 1.38, 0.06, 0.09, 0.05, CYAN_CORE, 0.96, 10, 8);

    // Dual flowing celestial silk ribbons streaming organically behind the fox.
    for (const side of [-1, 1]) {
      b.ribbon(
        [
          [side * 0.42, 0.66, 0.86],
          [side * 0.96, 1.12, 0.05],
          [side * 1.48, 0.92, -0.95],
          [side * 1.85, 1.24, -1.95],
          [side * 2.15, 0.72, -2.75]
        ],
        [0.18, 0.28, 0.24, 0.15, 0.02],
        {
          segL: 26,
          segW: 4,
          colorBase: CRIMSON,
          colorTip: GOLD,
          energyBase: 0.22,
          energyTip: 0.82,
          normalHint: [side * 0.25, 1, 0]
        }
      );

      // Luminous inner spirit edge accent along back shoulders.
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
          energyFn: t => 0.55 + 0.35 * t
        }
      );
    }
  }, 'fox-body');

  // Floating celestial moon-spirit halo behind the shoulders.
  const halo = joint(spine, 'fox-halo', 0, 1.05, -0.35);
  const haloGeo = new THREE.TorusGeometry(1.38, 0.055, 12, 64);
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  halo.add(haloMesh);
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.028, 10, 56), haloMat);
  halo.add(innerHalo);

  // Refined, graceful sculpted fox head with sweeping ears & glowing almond eyes.
  const head = joint(spine, 'fox-crown', 0, 1.02, 1.3);
  const source = joint(head, 'fox-muzzle', 0, -0.08, 1.15);

  smoothMesh(head, mat, b => {
    // Smooth vulpine cranium & sculpted cheekbones.
    b.orb(0, 0.06, 0.02, 0.48, 0.42, 0.5, FUR_LIGHT, 0.1, 20, 14);

    // Tapered sleek snout arching cleanly to the nose.
    b.tube(
      [[0, -0.04, 0.18], [0, -0.08, 0.56], [0, -0.09, 0.96]],
      [[0.31, 0.27], [0.19, 0.17], [0.085, 0.075]],
      {
        radialSegs: 16,
        tubularSegs: 18,
        colorFn: t => lerpHex(FUR_LIGHT, FUR_SOFT, t * 0.45),
        energyFn: t => 0.08 + t * 0.1
      }
    );

    // Delicate dark snout tip & sleek chin/lower jaw.
    b.orb(0, -0.06, 1.0, 0.072, 0.055, 0.068, INK_NOSE, 0.02, 12, 8);
    b.tube(
      [[0, -0.18, 0.26], [0, -0.22, 0.62], [0, -0.2, 0.88]],
      [[0.18, 0.11], [0.11, 0.075], [0.05, 0.04]],
      {
        radialSegs: 10,
        tubularSegs: 12,
        colorFn: () => FUR_LIGHT,
        energyFn: () => 0.12
      }
    );

    // Forehead celestial spirit crest gem.
    b.orb(0, 0.31, 0.43, 0.08, 0.13, 0.05, GOLD, 0.55, 12, 8);
    b.orb(0, 0.32, 0.47, 0.042, 0.082, 0.035, CYAN_CORE, 1.0, 10, 8);

    // Symmetrical sweeping ears, cheek tufts, glowing almond eyes & kitsune flame marks.
    for (const side of [-1, 1]) {
      // Lush swept fox ear.
      b.tube(
        [
          [side * 0.26, 0.28, -0.04],
          [side * 0.42, 0.72, -0.14],
          [side * 0.52, 1.16, -0.26]
        ],
        [[0.17, 0.11], [0.13, 0.08], [0.018, 0.015]],
        {
          radialSegs: 12,
          tubularSegs: 16,
          colorFn: t => lerpHex(FUR_LIGHT, t > 0.68 ? FUR_DEEP : FUR_SHADE, Math.min(1, t * 1.15)),
          energyFn: t => (t > 0.7 ? (t - 0.7) * 1.2 : 0.08)
        }
      );

      // Glowing inner ear aura.
      b.feather({
        origin: [side * 0.27, 0.36, 0.06],
        dir: [side * 0.24, 0.94, -0.18],
        normal: [0, 0, 1],
        length: 0.72,
        width: 0.2,
        arch: 0.06,
        sweep: 0,
        camber: 0.025,
        colorBase: CYAN_CORE,
        colorTip: GOLD,
        energyBase: 0.72,
        energyTip: 0.95,
        segL: 10,
        segW: 3
      });

      // Flowing silky cheek whisker tufts.
      for (let k = 0; k < 3; k++) {
        b.tube(
          [
            [side * (0.34 + k * 0.04), -0.02 - k * 0.07, 0.24],
            [side * (0.58 + k * 0.05), -0.1 - k * 0.09, 0.0],
            [side * (0.76 + k * 0.06), -0.22 - k * 0.12, -0.34]
          ],
          [[0.09, 0.07], [0.075, 0.05], [0.01, 0.01]],
          {
            radialSegs: 8,
            tubularSegs: 12,
            colorFn: t => lerpHex(FUR_LIGHT, CYAN_CORE, Math.pow(t, 2.0) * 0.65),
            energyFn: t => Math.pow(t, 2.0) * 0.68
          }
        );
      }

      // Luminous crescent almond spirit eye.
      b.tube(
        [
          [side * 0.17, 0.05, 0.43],
          [side * 0.29, 0.11, 0.37],
          [side * 0.39, 0.19, 0.24]
        ],
        [0.024, 0.052, 0.02],
        {
          radialSegs: 8,
          tubularSegs: 10,
          colorFn: () => CYAN_CORE,
          energyFn: () => 1.0
        }
      );

      // Crimson kitsune spirit mark beneath each eye.
      b.tube(
        [
          [side * 0.21, -0.08, 0.44],
          [side * 0.36, -0.12, 0.3],
          [side * 0.47, -0.16, 0.12]
        ],
        [0.024, 0.036, 0.014],
        {
          radialSegs: 8,
          tubularSegs: 10,
          colorFn: () => CRIMSON,
          energyFn: () => 0.45
        }
      );
    }
  }, 'fox-head');

  // Four smooth athletic legs with golden spirit anklets & rounded paws.
  const feet = [];
  const strikes=[];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const leg = joint(spine, 'fox-leg', side * 0.44, 0.06, end * 0.86);
      smoothMesh(leg, mat, b => {
        const kneeZ = end === 1 ? -0.14 : -0.22;
        b.tube(
          [
            [0, 0.26, 0],
            [side * 0.05, -0.28, -0.04],
            [side * 0.03, -0.78, kneeZ],
            [0, -1.28, 0.05]
          ],
          [[0.29, 0.34], [0.22, 0.24], [0.15, 0.16], [0.13, 0.15]],
          {
            radialSegs: 14,
            tubularSegs: 20,
            colorFn: t => lerpHex(FUR_LIGHT, t > 0.72 ? FUR_DEEP : FUR_SHADE, Math.min(1, t * 1.1)),
            energyFn: t => (t > 0.82 ? (t - 0.82) * 3.5 : 0.06)
          }
        );
        // Golden ankle spirit ring.
        b.tube(
          [[-0.14, -1.14, 0.04], [0, -1.14, 0.19], [0.14, -1.14, 0.04], [0, -1.14, -0.12], [-0.14, -1.14, 0.04]],
          [0.038, 0.044, 0.044, 0.038, 0.038],
          {
            radialSegs: 8,
            tubularSegs: 16,
            colorFn: () => GOLD,
            energyFn: () => 0.65,
            capStart: false,
            capEnd: false
          }
        );
        // Rounded velvety paw & luminous claw tips.
        b.orb(0, -1.36, 0.14, 0.19, 0.11, 0.27, FUR_SHADE, 0.18, 12, 8);
        for (const ox of [-0.095, 0, 0.095]) {
          b.orb(ox, -1.38, 0.35, 0.04, 0.04, 0.09, CYAN_CORE, 0.92, 8, 6);
        }
      }, 'fox-limb');
      if(end===1) strikes.push(joint(leg,'claw-strike',0,-1.38,.41));
      feet.push({ leg, side, end });
    }
  }

  // Seven HUGE, lush, gracefully arched smooth comet tails radiating like a mythic fan.
  const tails = [];
  for (let i = -3; i <= 3; i++) {
    const tail = joint(spine, 'comet-tail', i * 0.11, 0.24, -0.92);
    const arcBoost = 1 - Math.abs(i) * 0.04;
    smoothMesh(tail, mat, b => {
      b.tube(
        [
          [0, 0, 0],
          [0, 0.56 * arcBoost, -0.62],
          [0, 1.38 * arcBoost, -1.08],
          [0, 2.28 * arcBoost, -1.02],
          [0, 2.98 * arcBoost, -0.45],
          [0, 3.36 * arcBoost, -0.14]
        ],
        [
          [0.14, 0.14],
          [0.29, 0.27],
          [0.44, 0.4],
          [0.36, 0.33],
          [0.17, 0.16],
          [0.015, 0.015]
        ],
        {
          radialSegs: 16,
          tubularSegs: 34,
          ridgeAmp: 0.06,
          ridgeCount: 5,
          colorFn: t => {
            if (t < 0.35) return lerpHex(FUR_SHADE, FUR_LIGHT, t / 0.35);
            if (t < 0.68) return lerpHex(FUR_LIGHT, GOLD, (t - 0.55) / 0.22);
            return lerpHex(FUR_LIGHT, CYAN_CORE, Math.min(1, (t - 0.6) / 0.38));
          },
          energyFn: t => (t < 0.45 ? 0.08 : Math.pow((t - 0.45) / 0.55, 1.5) * 0.98)
        }
      );
    }, 'fox-tail-plume');
    tails.push({ tail, i });
  }

  return {
    root,
    source,
    strikes,
    pose(t, hit, final, distance, lead=0) {
      const run = Math.sin(t * 7.6);
      spine.position.z = Math.min(distance * 0.2, 1.25) * hit;
      spine.position.y = 1.48 + Math.sin(t * 4.2) * 0.08 + hit * 0.36;
      spine.rotation.x = 0.14 * hit - 0.05;
      spine.rotation.y = (1 - Math.min(1, t / 0.95)) * 1.4 + run * 0.11;
      head.rotation.set(-0.06 + 0.3 * hit, -0.18 * run, 0.07 * run);
      halo.rotation.z = t * 0.45;
      innerHalo.rotation.z = -t * 0.72;
      for (const { tail, i } of tails) {
        tail.rotation.z = -i * (0.37 + hit * 0.065) + 0.085 * Math.sin(t * 3.4 + i * 0.72);
        tail.rotation.x = -0.34 + 0.16 * Math.sin(t * 3.8 + i * 0.55) + 0.18 * hit;
        tail.scale.set(
          0.98 + 0.03 * Math.sin(t * 4.5 + i),
          0.95 + 0.06 * Math.abs(i) + 0.05 * Math.sin(t * 4.1 + i),
          0.98 + 0.03 * Math.cos(t * 4.5 + i)
        );
      }
      for (const { leg, side, end } of feet) {
        const paw=side===lead && end===1;
        const reach=paw ? 1.68 : lead ? .48 : 1.02;
        leg.rotation.x=side*end*run*.21-hit*(end===1 ? reach : -.52);
        leg.rotation.z=paw ? side*.43*hit : 0;
        leg.rotation.y=paw ? -side*.44*hit : 0;
      }
      mat.uniforms.uTime.value = t;
      mat.uniforms.strength.value = 1.48 + hit * (final ? 1.3 : 0.62);
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.0 + hit * (final ? 1.1 : 0.55);
    }
  };
}
