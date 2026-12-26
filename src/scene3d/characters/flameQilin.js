import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';
import { createSusanooMaterial } from './susanooMaterial.js';
import { createHaloMaterial, createSpiritAuraParticles } from './spiritMaterial.js';
import { addSpiritEyes } from './spiritEyes.js';

const RUBY_DARK = 0x3b060f;
const CHAKRA_CRIMSON = 0xb81822;
const CHAKRA_FLAME = 0xff4c18;
const CHAKRA_GOLD = 0xffb336;
const CHAKRA_CORE = 0xffe484;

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
 * 3rd Mythic Spirit Avatar: Viêm Thần — Authentic Naruto-Inspired Perfect Susanoo!
 * - Translucent-look solidified blazing crimson-orange Uchiha chakra armor shader (susanooMaterial.js)
 * - Exposed glowing skeletal CHAKRA RIBCAGE beneath criss-crossed Samurai Haori & layered Kusazuri skirt tassets
 * - Iconic stacked 3-tier Samurai Sode shoulder shields + fierce demonic TENGU war-mask (beak-crest nose,
 *   forked Yamabushi horns, forehead Magatama jewel, wild upward-blazing chakra flame hair & 3D 'spirit-irises')
 * - Colossal articulated arched PERFECT SUSANOO TENGU WINGS with GPU flame-waving chakra pinions
 * - Twin 2-joint articulated arms wielding a roaring Totsuka Chakra Odachi (right) & spinning Yasaka Magatama Ring + Yata Shield (left)
 */
export function createFlameQilin(scene) {
  const root = joint(scene, 'flame-ashura');

  const ribMat = createSusanooMaterial({
    coreHex: 0x2a030a, chakraHex: 0xff3b18, rimHex: 0xffba42, strength: 1.85, finish: 0
  });
  const armorMat = createSusanooMaterial({
    coreHex: 0x1d030b, chakraHex: 0xff3614, rimHex: 0xffb83a, strength: 1.88, finish: 1
  });
  const flameMat = createSusanooMaterial({
    coreHex: 0x4e0910, chakraHex: 0xff4e18, rimHex: 0xffd058, strength: 1.96, finish: 2,
    waveAmp: 0.22, waveFreq: 3.0, waveSpeed: 4.8, flutterAxis: [0.85, 0.52, 0.4]
  });
  const vortexMat = createSusanooMaterial({
    coreHex: 0x3b060d, chakraHex: 0xff4518, rimHex: 0xffc042, strength: 1.85, finish: 2,
    waveAmp: 0.16, waveFreq: 3.1, waveSpeed: 4.4, waveByDistance: 1.0, waveScale: 2.2, flutterAxis: [0.65, 0.42, 0.65]
  });
  const haloMat = createHaloMaterial(0xff7824, 0.56);

  // 1. ROARING SUSANOO CHAKRA-FLAME VORTEX BASE (rising flame tongues enveloping waist!)
  const vortex = joint(root, 'ashura-vortex', 0, 0.68, 0);
  smoothMesh(vortex, vortexMat, b => {
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const pts = [];
      for (let s = 0; s < 5; s++) {
        const u = s / 4;
        const ang = a0 + u * 1.95;
        const rad = 1.42 * (1 - u * 0.56);
        pts.push([Math.cos(ang) * rad, -0.42 + u * 1.48, Math.sin(ang) * rad]);
      }
      b.tube(pts, [0.05, 0.2, 0.24, 0.15, 0.025], {
        radialSegs: 8,
        tubularSegs: 16,
        colorFn: t => lerpHex(RUBY_DARK, t > 0.55 ? CHAKRA_GOLD : CHAKRA_FLAME, t),
        energyFn: t => 0.18 + Math.pow(t, 1.35) * 0.78
      });
    }
  }, 'susanoo-chakra-vortex');

  const torso = joint(root, 'ashura-torso', 0, 1.62, 0);

  // 2. ICONIC EXPOSED SUSANOO CHAKRA RIBCAGE & INNER SPECTRAL SPINE CORE!
  smoothMesh(torso, ribMat, b => {
    // Inner glowing skeletal torso/spine silhouette
    b.tube(
      [[0, -0.46, -0.02], [0, 0.15, 0.0], [0, 0.85, 0.04], [0, 1.48, 0.06], [0, 1.78, 0.03]],
      [[0.36, 0.3], [0.46, 0.38], [0.76, 0.52], [0.84, 0.54], [0.36, 0.32]],
      { radialSegs: 14, tubularSegs: 20, colorFn: t => lerpHex(RUBY_DARK, CHAKRA_CRIMSON, t), energyFn: t => 0.1 + 0.18 * t }
    );
    // Glowing sternum spine & host ninja-crystal nexus right in chest center!
    b.tube([[0, 0.24, 0.48], [0, 0.76, 0.58], [0, 1.32, 0.54]], [0.08, 0.11, 0.09], {
      radialSegs: 8, tubularSegs: 10, colorFn: () => CHAKRA_FLAME, energyFn: () => 0.72
    });
    b.orb(0, 1.02, 0.62, 0.14, 0.2, 0.08, CHAKRA_CORE, 1.0, 10, 8);

    // 5 PAIRS OF ICONIC CURVED SUSANOO CHAKRA RIBS wrapping cleanly around the torso!
    for (let r = 0; r < 5; r++) {
      const y = 0.22 + r * 0.24;
      const spread = 0.52 + Math.sin((r / 4) * Math.PI * 0.85) * 0.38;
      const depth = 0.44 + Math.sin((r / 4) * Math.PI * 0.8) * 0.18;
      for (const side of [-1, 1]) {
        b.tube(
          [
            [side * 0.12, y - 0.04, -depth * 0.85],
            [side * (spread * 0.92), y + 0.02, -0.04],
            [side * (spread * 0.86), y + 0.06, depth * 0.62],
            [side * 0.1, y + 0.03, depth]
          ],
          [0.055, 0.072, 0.068, 0.052],
          { radialSegs: 7, tubularSegs: 12, colorFn: t => lerpHex(CHAKRA_CRIMSON, CHAKRA_GOLD, t), energyFn: t => 0.25 + 0.52 * t }
        );
      }
    }
  }, 'susanoo-ribcage');

  // 3. PERFECT SUSANOO TENGU SAMURAI ARMOR: Criss-Cross Haori, Braided Obi, Kusazuri Waist Skirt & Stacked 3-Tier Sode Shoulder Shields!
  smoothMesh(torso, armorMat, b => {
    // Braided Chakra Obi Waist Belt
    b.tube(
      [[-0.58, 0.12, 0.14], [-0.42, 0.08, 0.46], [0, 0.05, 0.56], [0.42, 0.08, 0.46], [0.58, 0.12, 0.14]],
      [0.095, 0.11, 0.12, 0.11, 0.095],
      { radialSegs: 8, tubularSegs: 14, colorFn: () => CHAKRA_GOLD, energyFn: () => 0.45 }
    );
    // 6 Layered Overlapping Samurai Kusazuri Waist Tasset Skirt Plates!
    for (let i = 0; i < 6; i++) {
      const a = -1.25 + (i / 5) * 2.5;
      const ox = Math.sin(a) * 0.54;
      const oz = Math.cos(a) * 0.48;
      b.feather({
        origin: [ox, 0.1, oz],
        dir: [Math.sin(a) * 0.34, -0.92, Math.cos(a) * 0.24],
        normal: [Math.sin(a), 0.15, Math.cos(a)],
        length: 0.96,
        width: 0.44,
        arch: 0.1,
        sweep: 0,
        camber: 0.05,
        colorBase: RUBY_DARK,
        colorTip: CHAKRA_FLAME,
        energyBase: 0.18,
        energyTip: 0.72,
        segL: 8,
        segW: 3
      });
    }

    for (const side of [-1, 1]) {
      // Iconic Criss-Cross Samurai Haori V-Collar Bands crossing the chest!
      b.ribbon(
        [[side * 0.58, 1.56, 0.14], [side * 0.36, 1.12, 0.52], [0, 0.52, 0.62], [-side * 0.36, 0.16, 0.5]],
        [0.24, 0.28, 0.24, 0.18],
        { segL: 12, segW: 3, colorBase: RUBY_DARK, colorTip: CHAKRA_FLAME, energyBase: 0.16, energyTip: 0.62, normalHint: [0, 0.2, 1] }
      );
      // Tall Samurai Armored Collar Framing Neck
      b.ribbon(
        [[side * 0.24, 1.56, -0.06], [side * 0.52, 1.84, -0.22], [side * 0.64, 2.18, -0.34]],
        [0.18, 0.24, 0.02],
        { segL: 9, segW: 2, colorBase: CHAKRA_CRIMSON, colorTip: CHAKRA_GOLD, energyBase: 0.24, energyTip: 0.8, normalHint: [0, 0.1, 1] }
      );
      // ICONIC PERFECT SUSANOO 3-TIER STACKED SAMURAI "SODE" SHOULDER ARMOR SHIELDS!
      for (let t = 0; t < 3; t++) {
        b.feather({
          origin: [side * (0.72 + t * 0.14), 1.62 - t * 0.26, 0.06],
          dir: [side * 0.78, -0.58 - t * 0.06, -0.14],
          normal: [side * 0.56, 0.8, 0.22],
          length: 0.92 - t * 0.06,
          width: 0.58 - t * 0.05,
          arch: 0.16,
          sweep: 0,
          camber: 0.09,
          colorBase: RUBY_DARK,
          colorTip: t === 0 ? CHAKRA_GOLD : CHAKRA_FLAME,
          energyBase: 0.16,
          energyTip: 0.76,
          segL: 9,
          segW: 3
        });
      }
    }
  }, 'susanoo-samurai-armor');

  // 4. ICONIC FIERCE NARUTO TENGU WAR-GOD HEAD, LONG TENGU NOSE CREST, YAMABUSHI HORNS & BLAZING FLAME HAIR!
  const head = joint(torso, 'qilin-crown', 0, 2.02, 0.14);
  smoothMesh(head, armorMat, b => {
    // Sculpted fierce Tengu skull & angular jawline
    b.tube(
      [[0, -0.24, 0.04], [0, -0.02, 0.05], [0, 0.22, 0.02], [0, 0.42, -0.02]],
      [[0.18, 0.2], [0.3, 0.34], [0.34, 0.36], [0.18, 0.22]],
      { radialSegs: 14, tubularSegs: 12, colorFn: t => lerpHex(RUBY_DARK, CHAKRA_CRIMSON, t), energyFn: t => 0.14 + 0.18 * t }
    );
    // SIGNATURE TENGU MASK LONG PROJECTING NOSE BRIDGE (centered at x=0, cleanly below eyes!)
    b.tube(
      [[0, -0.02, 0.33], [0, -0.07, 0.54], [0, -0.13, 0.65]],
      [0.072, 0.052, 0.024],
      { radialSegs: 8, tubularSegs: 8, colorFn: t => lerpHex(CHAKRA_CRIMSON, CHAKRA_GOLD, t), energyFn: t => 0.28 + 0.65 * t }
    );
    // Fierce Grimacing Tengu Fang-Guard Chinplate & Cheek Horns
    b.tube(
      [[-0.26, -0.14, 0.24], [-0.14, -0.24, 0.36], [0, -0.28, 0.4], [0.14, -0.24, 0.36], [0.26, -0.14, 0.24]],
      [0.055, 0.072, 0.08, 0.072, 0.055],
      { radialSegs: 7, tubularSegs: 10, colorFn: () => CHAKRA_CRIMSON, energyFn: () => 0.35 }
    );
    // Glowing Forehead Chakra Magatama Jewel & Towering Central Tengu Forehead Blade!
    b.orb(0, 0.34, 0.36, 0.072, 0.11, 0.055, CHAKRA_CORE, 1.0, 10, 8);
    b.tube([[0, 0.36, 0.28], [0, 0.72, 0.22], [0, 1.04, 0.08]], [0.09, 0.055, 0.008], {
      radialSegs: 7, tubularSegs: 10, colorFn: t => lerpHex(CHAKRA_FLAME, CHAKRA_CORE, t), energyFn: t => 0.45 + 0.55 * t
    });

    for (const side of [-1, 1]) {
      // Swept Fierce Tengu Brow Ridge (above y=0.22 so eyes at y=0.10 remain 100% unobstructed!)
      b.tube(
        [[side * 0.08, 0.22, 0.36], [side * 0.28, 0.3, 0.32], [side * 0.44, 0.38, 0.12]],
        [0.042, 0.048, 0.016],
        { radialSegs: 6, tubularSegs: 8, colorFn: () => CHAKRA_GOLD, energyFn: () => 0.62 }
      );
      // Flared Demonic Tengu Cheek-Fins sweeping backward (behind z=0.06 so profile eye rays stay clean!)
      b.feather({
        origin: [side * 0.32, -0.08, 0.05],
        dir: [side * 0.58, 0.12, -0.8],
        normal: [side * 0.75, 0.2, 0.62],
        length: 0.56,
        width: 0.22,
        arch: 0.08,
        sweep: 0.04,
        camber: 0.03,
        colorBase: RUBY_DARK,
        colorTip: CHAKRA_GOLD,
        energyBase: 0.18,
        energyTip: 0.74,
        segL: 7,
        segW: 2
      });
      // TALL FORKED YAMABUSHI / TENGU SUSANOO HORNS!
      b.tube(
        [[side * 0.2, 0.36, 0.12], [side * 0.52, 0.66, 0.0], [side * 0.76, 1.04, -0.08], [side * 0.66, 1.3, 0.02]],
        [0.082, 0.068, 0.044, 0.008],
        { radialSegs: 8, tubularSegs: 12, colorFn: t => lerpHex(CHAKRA_CRIMSON, CHAKRA_CORE, t), energyFn: t => 0.32 + 0.68 * t }
      );
    }
  }, 'susanoo-tengu-mask');

  // WILD UPWARD-BLAZING CHAKRA FLAME HAIR billowing behind the Tengu helm!
  smoothMesh(head, flameMat, b => {
    for (let i = 0; i < 9; i++) {
      const f = (i - 4) / 4;
      b.feather({
        origin: [f * 0.34, 0.24 + (1 - Math.abs(f)) * 0.18, -0.22 - Math.abs(f) * 0.08],
        dir: [f * 0.56, 0.68 - Math.abs(f) * 0.16, -0.52],
        normal: [f * 0.3, 0.4, 0.85],
        length: 1.05 - Math.abs(f) * 0.22,
        width: 0.34,
        arch: 0.2,
        sweep: f * 0.16,
        camber: 0.04,
        colorBase: CHAKRA_FLAME,
        colorTip: CHAKRA_CORE,
        energyBase: 0.45,
        energyTip: 0.98,
        segL: 9,
        segW: 3
      });
    }
  }, 'susanoo-flame-hair');

  // Expressive glowing 3D Susanoo Eyes ('spirit-irises') clearly visible head-on and in profile!
  addSpiritEyes(head, armorMat, true);

  // 5. COLOSSAL ARTICULATED PERFECT SUSANOO TENGU WINGS!
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(torso, 'susanoo-wing', side * 0.46, 1.38, -0.42);
    // Curved skeletal-chakra Tengu wing arch bone
    smoothMesh(wing, armorMat, b => {
      b.tube(
        [[0, 0, 0], [side * 0.62, 0.58, -0.14], [side * 1.36, 0.94, -0.2], [side * 1.96, 0.72, -0.1], [side * 2.28, 0.34, 0.04]],
        [0.14, 0.125, 0.105, 0.075, 0.02],
        { radialSegs: 8, tubularSegs: 14, colorFn: t => lerpHex(CHAKRA_CRIMSON, CHAKRA_GOLD, t), energyFn: t => 0.25 + 0.6 * t }
      );
      // Clawed upper wing knuckle talon
      b.tube(
        [[side * 1.32, 0.92, -0.18], [side * 1.5, 1.24, -0.06], [side * 1.62, 1.46, 0.04]],
        [0.068, 0.042, 0.008],
        { radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(CHAKRA_GOLD, CHAKRA_CORE, t), energyFn: t => 0.5 + 0.5 * t }
      );
    }, 'susanoo-wing-arch');

    // 8 Sweeping Curved Chakra-Flame Wing Pinions fanning majestically along the arch!
    smoothMesh(wing, flameMat, b => {
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const ox = side * (0.28 + u * 1.9);
        const oy = 0.24 + Math.sin(u * Math.PI * 0.78) * 0.68;
        const oz = -0.08 - Math.sin(u * Math.PI) * 0.12;
        const len = 1.24 + Math.sin(u * Math.PI * 0.85) * 0.86;
        b.feather({
          origin: [ox, oy, oz],
          dir: [side * (0.38 + u * 0.42), -0.84 + u * 0.24, -0.22],
          normal: [0, 0.22, 0.97],
          length: len,
          width: 0.34 - u * 0.05,
          arch: 0.16,
          sweep: side * (0.14 + u * 0.18),
          camber: 0.04,
          colorBase: CHAKRA_FLAME,
          colorTip: CHAKRA_CORE,
          energyBase: 0.38,
          energyTip: 0.98,
          segL: 9,
          segW: 3
        });
      }
    }, 'susanoo-wing-feathers');
    wings.push({ wing, side });
  }

  // 6. TWIN 2-JOINT ARTICULATED ARMS (Right: Totsuka Chakra Odachi / Left: Yasaka Magatama Ring + Yata Aegis Shield!)
  const arms = [];
  let magatamaRing = null;
  for (const side of [-1, 1]) {
    const shoulder = joint(torso, 'ashura-shoulder', side * 1.06, 1.34, 0.06);
    const elbow = joint(shoulder, 'ashura-elbow', side * 0.18, -0.78, 0.04);
    const hand = joint(elbow, 'ashura-hand', 0, -0.74, 0.16);

    // Muscular Chakra Upper Arm & Armored Bicep Guard
    smoothMesh(shoulder, armorMat, b => {
      b.tube([[0, 0.08, 0], [side * 0.08, -0.34, 0.02], [side * 0.16, -0.74, 0.04]], [0.22, 0.18, 0.15], {
        radialSegs: 10, tubularSegs: 10, colorFn: t => lerpHex(RUBY_DARK, CHAKRA_CRIMSON, t), energyFn: t => 0.18 + 0.3 * t
      });
    }, 'susanoo-upper-arm');

    // Samurai Chakra Forearm Bracer & Clawed Gauntlet
    smoothMesh(elbow, armorMat, b => {
      b.tube([[0, 0.06, 0], [0, -0.34, 0.06], [0, -0.72, 0.14]], [0.165, 0.175, 0.135], {
        radialSegs: 10, tubularSegs: 10, colorFn: t => lerpHex(CHAKRA_CRIMSON, CHAKRA_FLAME, t), energyFn: t => 0.22 + 0.36 * t
      });
      b.feather({
        origin: [side * 0.1, -0.06, -0.08],
        dir: [side * 0.42, 0.42, -0.8],
        normal: [side, 0, 0],
        length: 0.46,
        width: 0.22,
        arch: 0.06,
        sweep: 0.04,
        camber: 0.03,
        colorBase: RUBY_DARK,
        colorTip: CHAKRA_GOLD,
        energyBase: 0.22,
        energyTip: 0.78,
        segL: 7,
        segW: 2
      });
      // YATA MIRROR HEXAGONAL CHAKRA AEGIS SHIELD mounted on Left Forearm!
      if (side === -1) {
        b.orb(-0.22, -0.44, 0.22, 0.1, 0.56, 0.44, CHAKRA_FLAME, 0.65, 6, 6);
        b.orb(-0.28, -0.44, 0.22, 0.05, 0.36, 0.28, CHAKRA_CORE, 0.96, 6, 6);
      }
    }, 'susanoo-forearm');

    if (side === 1) {
      // RIGHT HAND: COLOSSAL BLAZING TOTSUKA / SUSANOO CHAKRA ODACHI!
      smoothMesh(hand, armorMat, b => {
        b.tube([[0, -0.58, 0], [0, 0.08, 0]], [0.055, 0.068], { radialSegs: 8, tubularSegs: 6, colorFn: () => RUBY_DARK, energyFn: () => 0.3 });
        b.orb(0, 0.12, 0, 0.26, 0.075, 0.22, CHAKRA_GOLD, 0.72, 10, 6);
        // Long sweeping curved Susanoo Chakra Blade!
        b.ribbon(
          [[0, 0.16, 0], [0.06, 0.88, 0.08], [0.02, 1.72, 0.24], [-0.08, 2.48, 0.46], [-0.14, 2.84, 0.58]],
          [0.24, 0.32, 0.28, 0.16, 0.014],
          { segL: 16, segW: 3, colorBase: CHAKRA_FLAME, colorTip: CHAKRA_CORE, energyBase: 0.68, energyTip: 1.0, normalHint: [1, 0, 0] }
        );
      }, 'susanoo-totsuka-odachi');
      // Spiraling flame ribbons licking off the Totsuka Blade!
      smoothMesh(hand, flameMat, b => {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const a = t * Math.PI * 3.5;
          pts.push([Math.cos(a) * (0.2 - t * 0.12), 0.24 + t * 2.45, Math.sin(a) * (0.2 - t * 0.12) + t * 0.46]);
        }
        b.tube(pts, [0.05, 0.07, 0.045, 0.012], { radialSegs: 6, tubularSegs: 16, colorFn: t => lerpHex(CHAKRA_FLAME, CHAKRA_CORE, t), energyFn: () => 0.92 });
      }, 'susanoo-blade-flame');
      hand.rotation.set(1.06, -0.18, -0.24);
    } else {
      // LEFT HAND: SPINNING YASAKA MAGATAMA BEAD RING (3 iconic Uchiha comma-shaped chakra jewels!)
      magatamaRing = joint(hand, 'susanoo-yasaka-magatama', 0, -0.04, 0.36);
      smoothMesh(magatamaRing, flameMat, b => {
        const ringPts = [];
        for (let i = 0; i <= 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          ringPts.push([Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0]);
        }
        b.tube(ringPts, [0.025, 0.025], { radialSegs: 6, tubularSegs: 18, capStart: false, capEnd: false, colorFn: () => CHAKRA_GOLD, energyFn: () => 0.95 });
        for (let k = 0; k < 3; k++) {
          const a0 = (k / 3) * Math.PI * 2;
          const bx = Math.cos(a0) * 0.36, by = Math.sin(a0) * 0.36;
          const tx = -Math.sin(a0), ty = Math.cos(a0);
          b.orb(bx, by, 0, 0.105, 0.105, 0.085, CHAKRA_CORE, 1.0, 10, 8);
          // Curved comma tail of each Yasaka Magatama bead
          b.tube(
            [[bx, by, 0], [bx + tx * 0.16, by + ty * 0.16, 0.02], [bx + tx * 0.28 - Math.cos(a0) * 0.08, by + ty * 0.28 - Math.sin(a0) * 0.08, 0.03]],
            [0.075, 0.045, 0.008],
            { radialSegs: 6, tubularSegs: 7, colorFn: () => CHAKRA_FLAME, energyFn: () => 0.98 }
          );
        }
      }, 'yasaka-magatama-mesh');
    }

    arms.push({ shoulder, elbow, hand, side });
  }

  // 7. SPINNING SOLAR SUSANOO HALO & RISING CHAKRA SPARKS
  const halo = joint(torso, 'flame-halo', 0, 1.48, -0.62);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.046, 12, 56), haloMat));
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.026, 10, 44), haloMat));

  const aura = createSpiritAuraParticles(torso, 0xff6b24, 0xffd058, 72);

  const mats = [ribMat, armorMat, flameMat, vortexMat];

  function pose(t, pounce = 0, burst = false, reach = 0, claw = 0, mode = 'idle') {
    const surge = Math.max(0, Math.min(1, pounce));
    const motion = Math.max(mode === 'idle' ? 0.25 : 0.9, surge, burst ? 1.0 : 0);
    for (const m of mats) {
      m.uniforms.uTime.value = t;
      m.uniforms.strength.value = 1.72 + (burst ? 0.55 : 0.22 * surge);
      m.uniforms.uMotion.value = motion;
      m.uniforms.awakening.value = burst || mode === 'art3' || mode === 'combo2' ? 0.92 : mode === 'idle' ? 0.28 : 0.62;
    }
    haloMat.uniforms.uTime.value = t;
    haloMat.uniforms.opacity.value = burst ? 0.84 : 0.56;
    aura.update(t, burst ? 1.0 : 0.35 + surge * 0.55);

    const breathe = Math.sin(t * 2.8);
    const isSlash1 = mode === 'combo0' || mode === 'attack';
    const isCross2 = mode === 'combo1';
    const isSlam3 = mode === 'combo2' || mode === 'art3';
    const isArt1 = mode === 'art1';
    const isArt2 = mode === 'art2';
    const isRoar = mode === 'roar';

    vortex.rotation.y = t * 1.35;
    halo.rotation.z = t * 0.85;
    if (magatamaRing) magatamaRing.rotation.z = -t * 3.6;

    torso.position.y = 1.62 + breathe * 0.08 + (isSlam3 ? surge * 0.26 : isRoar ? surge * 0.22 : 0);
    torso.rotation.x = isSlam3 ? -0.14 + surge * 0.36 : isSlash1 ? 0.08 + surge * 0.18 : 0.04 + breathe * 0.03;
    torso.rotation.y = isSlash1 ? -0.28 + surge * 0.64 : isCross2 ? 0.28 - surge * 0.62 : Math.sin(t * 1.2) * 0.06 + claw * 0.14;
    torso.rotation.z = Math.sin(t * 1.4) * 0.03;

    head.rotation.x = isRoar ? -0.22 * surge : -0.02 + breathe * 0.03;
    head.rotation.y = -torso.rotation.y * 0.45;

    // Dramatic Perfect Susanoo Tengu Wing breathing & flaring wide on attacks!
    for (const { wing, side } of wings) {
      const beat = Math.sin(t * 2.6 + side * 0.25);
      wing.rotation.y = side * (0.28 + 0.12 * beat + (isRoar || isSlam3 || burst ? surge * 0.34 : surge * 0.16));
      wing.rotation.z = side * (0.06 + 0.08 * beat + (isSlam3 ? surge * 0.2 : 0));
      wing.rotation.x = -0.06 + 0.06 * beat;
    }

    // 2-Joint Articulated Susanoo Arms (Totsuka Odachi cleave + Yasaka Magatama cast!)
    for (const { shoulder, elbow, hand, side } of arms) {
      const isSword = side === 1;
      let sx = isSword ? -0.34 : -0.5;
      let sy = side * 0.24;
      let sz = side * (0.26 + 0.04 * breathe);
      let ex = isSword ? -0.64 : -0.9;

      if (isSlash1 && isSword) {
        sx = -1.24 + surge * 1.62;
        sy = 0.58 - surge * 1.12;
        sz = 0.52 - surge * 0.34;
        ex = -0.76 + surge * 0.5;
      } else if (isCross2) {
        sx = isSword ? -0.68 + surge * 1.05 : -1.04 + surge * 0.62;
        sy = side * (0.44 - surge * 0.88);
        ex = -0.52 + surge * 0.36;
      } else if (isSlam3 || isArt1 || isArt2) {
        sx = isSword ? -1.62 + surge * 1.88 : -1.28 + surge * 0.48;
        sy = side * (0.18 + (isArt2 ? 0.34 * surge : 0));
        sz = side * (0.38 + (isRoar ? 0.3 : 0));
        ex = -0.82 + surge * 0.58;
      } else if (isRoar) {
        sx = -1.08 * surge;
        sz = side * (0.34 + 0.58 * surge);
        ex = -0.42;
      } else if (surge > 0.05) {
        sx = (isSword ? -0.92 : -0.86) + surge * 1.15;
        ex = -0.68 + surge * 0.42;
      }

      shoulder.rotation.set(sx, sy, sz);
      elbow.rotation.x = ex;
      if (isSword) hand.rotation.set(1.06 + (isSlam3 ? surge * 0.32 : 0), -0.18, -0.24);
    }
  }

  return {
    root,
    head,
    source: head,
    strikes: [arms[1].hand, arms[0].hand],
    pose
  };
}
