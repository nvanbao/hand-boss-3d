import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';
import { createSusanooMaterial } from './susanooMaterial.js';
import { createHaloMaterial, createSpiritAuraParticles } from './spiritMaterial.js';
import { addSpiritEyes } from './spiritEyes.js';

const OBSIDIAN_RUBY = 0x1a0309;
const ARMOR_CRIMSON = 0x6e0b16;
const CHAKRA_RED = 0xd91822;
const CHAKRA_FLAME = 0xff4216;
const CHAKRA_GOLD = 0xd68c28;
const EMBER_CORE = 0xffb845;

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
 * 3rd Mythic Spirit Avatar: Viêm Thần — Grimdark Naruto Perfect Susanoo!
 * - Deep dark obsidian-crimson solidified chakra armor + razor glowing vermilion edge (susanooMaterial.js)
 * - Heroic broad-shouldered, narrow-waisted samurai silhouette rising from dark volcanic chakra mist
 * - Recessed 4-pair glowing crimson chakra ribcage behind angular V-layered cuirass
 * - Massive curved 3-tier Samurai "Sode" shoulder shields facing outward clearly
 * - Straight-hanging overlapping rectangular "Kusazuri" samurai skirt tassets (NO banana flower!)
 * - Solid bat-Tengu chakra wings built with stretched veined membranes (`b.sail`) + broad overlapping pinions (NO comb gaps!)
 * - Fierce angular Samurai Kabuto + winged Fukigaeshi + Kuwagata horns + Tengu Menpo mask + narrow slit eyes ('susanoo')
 * - Broad flat readable Totsuka Great-Katana + crisp ruby-gold 3-Magatama ring + Yata forearm shield
 */
export function createFlameQilin(scene) {
  const root = joint(scene, 'flame-ashura');

  const ribMat = createSusanooMaterial({
    coreHex: 0x1b0206, chakraHex: 0xd91620, rimHex: 0xff5a18, strength: 1.5, finish: 0
  });
  const armorMat = createSusanooMaterial({
    coreHex: 0x110207, chakraHex: 0xc91422, rimHex: 0xff4c18, strength: 1.48, finish: 1
  });
  const flameMat = createSusanooMaterial({
    coreHex: 0x2a0309, chakraHex: 0xe62418, rimHex: 0xff9224, strength: 1.55, finish: 2,
    waveAmp: 0.16, waveFreq: 2.8, waveSpeed: 4.2, flutterAxis: [0.75, 0.42, 0.36]
  });
  const vortexMat = createSusanooMaterial({
    coreHex: 0x120207, chakraHex: 0x9e101c, rimHex: 0xff4818, strength: 1.42, finish: 2,
    waveAmp: 0.12, waveFreq: 2.8, waveSpeed: 3.6, waveByDistance: 1.0, waveScale: 2.4, flutterAxis: [0.55, 0.32, 0.55]
  });
  const haloMat = createHaloMaterial(0xe62e1e, 0.38);

  // 1. Subtle low ground-hugging volcanic mist base (no octopus tentacles!).
  const vortex = joint(root, 'ashura-vortex', 0, 0.16, 0);
  smoothMesh(vortex, vortexMat, b => {
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      const pts = [];
      for (let s = 0; s < 5; s++) {
        const u = s / 4;
        const ang = a0 + u * 1.45;
        const rad = 1.08 + u * 0.36;
        pts.push([Math.cos(ang) * rad, -0.06 + u * 0.28, Math.sin(ang) * rad]);
      }
      b.tube(pts, [0.06, 0.12, 0.14, 0.09, 0.02], {
        radialSegs: 7, tubularSegs: 12,
        colorFn: t => lerpHex(OBSIDIAN_RUBY, ARMOR_CRIMSON, t),
        energyFn: t => Math.pow(t, 2.2) * 0.36
      });
    }
  }, 'susanoo-chakra-vortex');

  const torso = joint(root, 'ashura-torso', 0, 1.54, 0);

  // 2. Slim recessed dark inner spine core wrapped cleanly by 4-pair glowing crimson Susanoo ribs!
  smoothMesh(torso, ribMat, b => {
    b.tube(
      [[0, -0.44, -0.04], [0, 0.2, -0.02], [0, 0.88, 0.0], [0, 1.46, 0.0], [0, 1.72, -0.02]],
      [[0.26, 0.22], [0.3, 0.24], [0.46, 0.28], [0.5, 0.28], [0.24, 0.2]],
      { radialSegs: 12, tubularSegs: 16, colorFn: () => OBSIDIAN_RUBY, energyFn: () => 0.04 }
    );
    b.orb(0, 0.96, 0.44, 0.1, 0.15, 0.06, EMBER_CORE, 0.96, 10, 8);
    // 4 sharp iconic curved Susanoo ribs clearly framing the chest window!
    for (let r = 0; r < 4; r++) {
      const y = 0.36 + r * 0.27;
      const w = 0.56 + Math.sin((r / 3) * Math.PI * 0.8) * 0.26;
      const d = 0.48 + Math.sin((r / 3) * Math.PI * 0.8) * 0.12;
      for (const side of [-1, 1]) {
        b.tube(
          [
            [side * 0.12, y - 0.02, -d * 0.8],
            [side * w, y + 0.02, -0.04],
            [side * (w * 0.86), y + 0.03, d * 0.68],
            [side * 0.16, y + 0.02, d * 0.96]
          ],
          [0.036, 0.056, 0.052, 0.038],
          { radialSegs: 7, tubularSegs: 12, colorFn: t => lerpHex(ARMOR_CRIMSON, CHAKRA_FLAME, t), energyFn: t => 0.32 + 0.55 * t }
        );
      }
    }
  }, 'susanoo-ribcage');

  // 3. Broad dark-obsidian Samurai Cuirass (Do), Obi Belt & VERTICAL FLAT SQUARE Kusazuri skirt plates!
  smoothMesh(torso, armorMat, b => {
    b.tube(
      [[-0.56, 0.14, 0.08], [-0.42, 0.1, 0.42], [0, 0.08, 0.52], [0.42, 0.1, 0.42], [0.56, 0.14, 0.08]],
      [0.11, 0.125, 0.135, 0.125, 0.11],
      { radialSegs: 8, tubularSegs: 14, colorFn: () => CHAKRA_GOLD, energyFn: () => 0.24 }
    );
    // 6 crisp rectangular Kusazuri samurai skirt plates hanging straight down around hips (zero banana flare!).
    for (let i = 0; i < 6; i++) {
      const a = -1.3 + (i / 5) * 2.6;
      const sx = Math.sin(a), cz = Math.cos(a);
      b.ribbon(
        [
          [sx * 0.52, 0.12, cz * 0.48],
          [sx * 0.56, -0.34, cz * 0.52],
          [sx * 0.6, -0.84, cz * 0.55],
          [sx * 0.62, -1.08, cz * 0.56]
        ],
        [0.44, 0.46, 0.48, 0.46],
        {
          segL: 6, segW: 2,
          colorBase: OBSIDIAN_RUBY, colorTip: ARMOR_CRIMSON,
          energyBase: 0.06, energyTip: 0.22,
          normalHint: [sx, 0, cz]
        }
      );
    }
    // Bold raised X-crossed Samurai Haori chest armor flanks clearly outside the glowing ribcage!
    for (const side of [-1, 1]) {
      b.ribbon(
        [[side * 0.72, 1.54, 0.16], [side * 0.48, 1.12, 0.58], [0, 0.48, 0.66], [-side * 0.36, 0.14, 0.56]],
        [0.34, 0.38, 0.3, 0.22],
        { segL: 10, segW: 3, colorBase: OBSIDIAN_RUBY, colorTip: ARMOR_CRIMSON, energyBase: 0.06, energyTip: 0.24, normalHint: [0, 0.1, 1] }
      );
      b.ribbon(
        [[side * 0.26, 1.54, -0.06], [side * 0.54, 1.88, -0.22], [side * 0.68, 2.24, -0.34]],
        [0.24, 0.3, 0.04],
        { segL: 8, segW: 2, colorBase: OBSIDIAN_RUBY, colorTip: CHAKRA_GOLD, energyBase: 0.06, energyTip: 0.34, normalHint: [0, 0.1, 1] }
      );
    }
  }, 'susanoo-samurai-armor');

  // 4. Sharp Angular Samurai Kabuto Helm, Fierce Tengu Menpo & Swept-Back Chakra Flame Hair!
  const head = joint(torso, 'qilin-crown', 0, 2.04, 0.12);
  smoothMesh(head, armorMat, b => {
    // Tall angular Kabuto crown dome (sharp silhouette, never chubby!)
    b.tube(
      [[0, -0.22, 0.04], [0, 0.0, 0.06], [0, 0.22, 0.02], [0, 0.44, -0.04]],
      [[0.18, 0.22], [0.28, 0.34], [0.36, 0.38], [0.2, 0.22]],
      { radialSegs: 10, tubularSegs: 10, colorFn: t => lerpHex(OBSIDIAN_RUBY, ARMOR_CRIMSON, t), energyFn: () => 0.04 }
    );
    // Sharp menacing downward-angled Tengu crest nose!
    b.tube(
      [[0, 0.01, 0.34], [0, -0.07, 0.6], [0, -0.18, 0.72]],
      [0.058, 0.042, 0.012],
      { radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(OBSIDIAN_RUBY, CHAKRA_GOLD, t), energyFn: () => 0.1 }
    );
    // Sharp V-jaw Menpo battle mask
    b.tube(
      [[-0.24, -0.1, 0.24], [-0.14, -0.24, 0.36], [0, -0.32, 0.42], [0.14, -0.24, 0.36], [0.24, -0.1, 0.24]],
      [0.042, 0.052, 0.058, 0.052, 0.042],
      { radialSegs: 5, tubularSegs: 8, colorFn: () => OBSIDIAN_RUBY, energyFn: () => 0.08 }
    );
    // Forehead Magatama & sharp samurai visor crest
    b.orb(0, 0.34, 0.36, 0.062, 0.095, 0.048, EMBER_CORE, 0.92, 8, 6);
    b.tube([[0, 0.36, 0.28], [0, 0.76, 0.2], [0, 1.12, 0.06]], [0.072, 0.044, 0.006], {
      radialSegs: 5, tubularSegs: 8, colorFn: t => lerpHex(ARMOR_CRIMSON, EMBER_CORE, t), energyFn: t => 0.2 + 0.62 * t
    });

    for (const side of [-1, 1]) {
      // Crisp angular brow visor overhanging eyes (strictly ABOVE y=0.2!)
      b.ribbon(
        [[0, 0.26, 0.38], [side * 0.24, 0.3, 0.34], [side * 0.48, 0.28, 0.06]],
        [0.08, 0.1, 0.06],
        { segL: 6, segW: 2, colorBase: CHAKRA_GOLD, colorTip: OBSIDIAN_RUBY, energyBase: 0.28, energyTip: 0.08, normalHint: [0, 1, 0.2] }
      );
      // Flared angular Samurai Fukigaeshi cheek-wing plates (behind z=0.04 so profile eye rays stay 100% clean!)
      b.ribbon(
        [[side * 0.34, 0.24, 0.04], [side * 0.56, 0.04, -0.18], [side * 0.64, -0.22, -0.34]],
        [0.24, 0.32, 0.2],
        { segL: 6, segW: 2, colorBase: OBSIDIAN_RUBY, colorTip: CHAKRA_GOLD, energyBase: 0.06, energyTip: 0.24, normalHint: [side, 0, 0.2] }
      );
      // Towering swept crescent Samurai Kuwagata Horns!
      b.tube(
        [[side * 0.18, 0.34, 0.16], [side * 0.5, 0.68, 0.02], [side * 0.82, 1.1, -0.06], [side * 0.62, 1.44, 0.06]],
        [0.088, 0.072, 0.046, 0.008],
        { radialSegs: 6, tubularSegs: 12, colorFn: t => lerpHex(OBSIDIAN_RUBY, CHAKRA_GOLD, t), energyFn: t => 0.14 + 0.58 * t }
      );
    }
  }, 'susanoo-tengu-mask');

  // Long swept-back jagged dark-crimson chakra hair flowing far behind shoulders (zero rooster comb!).
  smoothMesh(head, flameMat, b => {
    for (let i = 0; i < 7; i++) {
      const f = (i - 3) / 3;
      b.ribbon(
        [
          [f * 0.28, 0.24 - Math.abs(f) * 0.06, -0.24],
          [f * 0.52, 0.36 - Math.abs(f) * 0.1, -0.68],
          [f * 0.72, 0.12 - Math.abs(f) * 0.16, -1.24]
        ],
        [0.28, 0.32, 0.04],
        { segL: 8, segW: 2, colorBase: OBSIDIAN_RUBY, colorTip: CHAKRA_FLAME, energyBase: 0.1, energyTip: 0.62, normalHint: [0, 0.65, 0.75] }
      );
    }
  }, 'susanoo-flame-hair');

  // Fierce narrow glowing Susanoo anime demon eyes (NEVER goofy round cartoon fox eyes!).
  addSpiritEyes(head, armorMat, true, 'susanoo');

  // 5. SOLID, DRAMATIC PERFECT SUSANOO BAT-TENGU WINGS (`b.sail` veined crimson-obsidian membrane + bone spars — ZERO comb gaps!).
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(torso, 'susanoo-wing', side * 0.44, 1.4, -0.38);
    const wrist = new THREE.Vector3(side * 1.18, 0.86, -0.06);
    const tips = [
      [side * 2.86, 1.56, -0.26],
      [side * 2.74, 0.36, -0.4],
      [side * 2.22, -0.62, -0.48],
      [side * 1.44, -1.12, -0.5],
      [side * 0.44, -1.02, -0.36]
    ];
    const rays = tips.map(([x, y, z], i) => new THREE.QuadraticBezierCurve3(
      wrist,
      new THREE.Vector3(
        (x + wrist.x) * 0.5 + side * (i === 0 ? 0.16 : 0.08),
        (y + wrist.y) * 0.5 + (i === 0 ? 0.36 : 0.14),
        (z + wrist.z) * 0.5 + 0.08
      ),
      new THREE.Vector3(x, y, z)
    ));

    smoothMesh(wing, armorMat, b => {
      // Heavy curved wing arm bone spar + upper wing talon claw
      b.tube(
        [[0, 0, 0], [side * 0.46, 0.36, -0.14], [side * 0.86, 0.68, -0.1], wrist],
        [0.14, 0.115, 0.095, 0.085],
        { radialSegs: 8, tubularSegs: 12, colorFn: t => lerpHex(OBSIDIAN_RUBY, ARMOR_CRIMSON, t), energyFn: t => 0.1 + 0.22 * t }
      );
      b.tube([wrist, [side * 1.34, 1.22, 0.06], [side * 1.54, 1.48, 0.02]], [0.072, 0.044, 0.006], {
        radialSegs: 7, tubularSegs: 8, colorFn: t => lerpHex(CHAKRA_GOLD, EMBER_CORE, t), energyFn: t => 0.24 + 0.58 * t
      });
      for (const [i, ray] of rays.entries()) {
        b.tube(ray.getPoints(5), [i === 0 ? 0.082 : 0.052, 0.038, 0.022, 0.004], {
          radialSegs: 6, tubularSegs: 11,
          colorFn: t => (t > 0.72 ? CHAKRA_FLAME : OBSIDIAN_RUBY),
          energyFn: t => 0.08 + 0.44 * t * t
        });
      }
      // Solid scalloped crimson-obsidian wing membrane spanning every ray cleanly!
      b.sail(rays, {
        segU: 6, segV: 9, scallop: 0.2, camber: 0.1,
        colorBase: 0x16030a, colorEdge: 0x7c0c16, energyValue: -1
      });
    }, 'susanoo-wing-membrane');
    wings.push({ wing, side });
  }

  // 6. TWIN 2-JOINT ARTICULATED ARMS WITH MASSIVE 3-TIER SAMURAI "SODE" SHOULDER ARMOR!
  const arms = [];
  let magatamaRing = null;
  for (const side of [-1, 1]) {
    const shoulder = joint(torso, 'ashura-shoulder', side * 1.04, 1.36, 0.06);
    const elbow = joint(shoulder, 'ashura-elbow', side * 0.16, -0.76, 0.04);
    const hand = joint(elbow, 'ashura-hand', 0, -0.72, 0.16);

    // Massive visible 3-Tier Flat Curved Samurai "Sode" Shoulder Shields + Muscular Upper Arm!
    smoothMesh(shoulder, armorMat, b => {
      b.tube([[0, 0.08, 0], [side * 0.06, -0.34, 0.02], [side * 0.14, -0.72, 0.04]], [0.22, 0.18, 0.145], {
        radialSegs: 10, tubularSegs: 10, colorFn: t => lerpHex(OBSIDIAN_RUBY, ARMOR_CRIMSON, t), energyFn: () => 0.06
      });
      for (let t = 0; t < 3; t++) {
        b.ribbon(
          [
            [side * (0.04 + t * 0.08), 0.32 - t * 0.22, 0.02],
            [side * (0.28 + t * 0.09), 0.14 - t * 0.24, 0.08],
            [side * (0.44 + t * 0.1), -0.06 - t * 0.24, 0.04]
          ],
          [0.72 - t * 0.04, 0.76 - t * 0.04, 0.72 - t * 0.04],
          {
            segL: 5, segW: 2,
            colorBase: t === 0 ? ARMOR_CRIMSON : OBSIDIAN_RUBY, colorTip: CHAKRA_GOLD,
            energyBase: 0.06, energyTip: 0.26,
            normalHint: [side * 0.65, 0.25, 0.72]
          }
        );
      }
    }, 'susanoo-upper-arm');

    // Heavy Samurai Forearm Bracer + Yata Shield (left)
    smoothMesh(elbow, armorMat, b => {
      b.tube([[0, 0.06, 0], [0, -0.34, 0.06], [0, -0.7, 0.14]], [0.16, 0.175, 0.135], {
        radialSegs: 10, tubularSegs: 10, colorFn: t => lerpHex(OBSIDIAN_RUBY, ARMOR_CRIMSON, t), energyFn: () => 0.08
      });
      if (side === -1) {
        // Dark-armored hexagonal Yata Aegis Crest Shield mounted clearly on left forearm.
        b.orb(-0.24, -0.4, 0.2, 0.085, 0.56, 0.44, OBSIDIAN_RUBY, 0.12, 6, 6);
        b.orb(-0.29, -0.4, 0.2, 0.045, 0.34, 0.26, CHAKRA_RED, 0.68, 6, 6);
      }
    }, 'susanoo-forearm');

    if (side === 1) {
      // RIGHT HAND: BROAD, CLEANLY READABLE TOTSUKA / SUSANOO GREAT-KATANA (normal angled facing camera 3/4!).
      smoothMesh(hand, armorMat, b => {
        b.tube([[0, -0.6, 0], [0, 0.08, 0]], [0.055, 0.068], { radialSegs: 8, tubularSegs: 6, colorFn: () => OBSIDIAN_RUBY, energyFn: () => 0.1 });
        b.orb(0, 0.1, 0, 0.26, 0.065, 0.18, CHAKRA_GOLD, 0.35, 10, 6);
        // Wide dark-obsidian sword spine + blazing crimson razor cutting edge facing cleanly outward!
        b.ribbon(
          [[0, 0.14, 0], [0.04, 0.92, 0.06], [0.02, 1.76, 0.18], [-0.04, 2.48, 0.32], [-0.08, 2.84, 0.4]],
          [0.28, 0.36, 0.32, 0.18, 0.018],
          { segL: 16, segW: 3, colorBase: OBSIDIAN_RUBY, colorTip: ARMOR_CRIMSON, energyBase: 0.16, energyTip: 0.45, normalHint: [0.35, 0, 0.94] }
        );
        b.ribbon(
          [[0.12, 0.16, 0.02], [0.18, 0.92, 0.08], [0.14, 1.76, 0.2], [0.04, 2.48, 0.33], [-0.06, 2.82, 0.4]],
          [0.06, 0.085, 0.075, 0.048, 0.008],
          { segL: 14, segW: 2, colorBase: CHAKRA_RED, colorTip: EMBER_CORE, energyBase: 0.85, energyTip: 1.0, normalHint: [0.35, 0, 0.94] }
        );
      }, 'susanoo-totsuka-odachi');
      hand.rotation.set(0.86, -0.35, -0.38);
    } else {
      // LEFT HAND: CRISP RUBY-GOLD 3-MAGATAMA RING (zero white blowout!).
      magatamaRing = joint(hand, 'susanoo-yasaka-magatama', 0, -0.02, 0.34);
      smoothMesh(magatamaRing, armorMat, b => {
        const ringPts = [];
        for (let i = 0; i <= 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          ringPts.push([Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0]);
        }
        b.tube(ringPts, [0.026, 0.026], { radialSegs: 6, tubularSegs: 18, capStart: false, capEnd: false, colorFn: () => CHAKRA_GOLD, energyFn: () => 0.35 });
        for (let k = 0; k < 3; k++) {
          const a0 = (k / 3) * Math.PI * 2;
          const bx = Math.cos(a0) * 0.36, by = Math.sin(a0) * 0.36;
          const tx = -Math.sin(a0), ty = Math.cos(a0);
          b.orb(bx, by, 0, 0.1, 0.1, 0.08, CHAKRA_RED, 0.85, 10, 8);
          b.tube(
            [[bx, by, 0], [bx + tx * 0.16, by + ty * 0.16, 0.02], [bx + tx * 0.28 - Math.cos(a0) * 0.08, by + ty * 0.28 - Math.sin(a0) * 0.08, 0.03]],
            [0.072, 0.044, 0.008],
            { radialSegs: 6, tubularSegs: 7, colorFn: () => EMBER_CORE, energyFn: () => 0.72 }
          );
        }
      }, 'yasaka-magatama-mesh');
    }

    arms.push({ shoulder, elbow, hand, side });
  }

  // 7. Restrained thin Uchiha Chakra Halo behind shoulders.
  const halo = joint(torso, 'flame-halo', 0, 1.48, -0.74);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.032, 10, 52), haloMat));

  const aura = createSpiritAuraParticles(torso, 0xd91822, 0xff9224, 54);
  const mats = [ribMat, armorMat, flameMat, vortexMat];

  function pose(t, pounce = 0, burst = false, reach = 0, claw = 0, mode = 'idle') {
    const surge = Math.max(0, Math.min(1, pounce));
    const motion = Math.max(mode === 'idle' ? 0.22 : 0.9, surge, burst ? 1.0 : 0);
    for (const m of mats) {
      m.uniforms.uTime.value = t;
      m.uniforms.strength.value = 1.46 + (burst ? 0.36 : 0.16 * surge);
      m.uniforms.uMotion.value = motion;
      m.uniforms.awakening.value = burst || mode === 'art3' || mode === 'combo2' ? 0.78 : mode === 'idle' ? 0.2 : 0.5;
    }
    haloMat.uniforms.uTime.value = t;
    haloMat.uniforms.opacity.value = burst ? 0.62 : 0.38;
    aura.update(t, burst ? 0.9 : 0.3 + surge * 0.45);

    const breathe = Math.sin(t * 2.6);
    const isSlash1 = mode === 'combo0' || mode === 'attack';
    const isCross2 = mode === 'combo1';
    const isSlam3 = mode === 'combo2' || mode === 'art3';
    const isArt1 = mode === 'art1';
    const isArt2 = mode === 'art2';
    const isRoar = mode === 'roar';

    vortex.rotation.y = t * 1.15;
    halo.rotation.z = t * 0.65;
    if (magatamaRing) magatamaRing.rotation.z = -t * 3.2;

    torso.position.y = 1.54 + breathe * 0.07 + (isSlam3 ? surge * 0.24 : isRoar ? surge * 0.2 : 0);
    torso.rotation.x = isSlam3 ? -0.14 + surge * 0.34 : isSlash1 ? 0.08 + surge * 0.18 : 0.04 + breathe * 0.03;
    torso.rotation.y = isSlash1 ? -0.26 + surge * 0.62 : isCross2 ? 0.26 - surge * 0.58 : Math.sin(t * 1.15) * 0.05 + claw * 0.12;
    torso.rotation.z = Math.sin(t * 1.35) * 0.025;

    head.rotation.x = isRoar ? -0.2 * surge : -0.02 + breathe * 0.025;
    head.rotation.y = -torso.rotation.y * 0.42;

    for (const { wing, side } of wings) {
      const beat = Math.sin(t * 2.4 + side * 0.22);
      wing.rotation.y = side * (0.28 + 0.1 * beat + (isRoar || isSlam3 || burst ? surge * 0.3 : surge * 0.14));
      wing.rotation.z = side * (0.04 + 0.07 * beat + (isSlam3 ? surge * 0.18 : 0));
      wing.rotation.x = -0.06 + 0.05 * beat;
    }

    for (const { shoulder, elbow, hand, side } of arms) {
      const isSword = side === 1;
      let sx = isSword ? -0.32 : -0.46;
      let sy = side * 0.22;
      let sz = side * (0.24 + 0.035 * breathe);
      let ex = isSword ? -0.58 : -0.84;

      if (isSlash1 && isSword) {
        sx = -1.18 + surge * 1.56;
        sy = 0.54 - surge * 1.06;
        sz = 0.48 - surge * 0.3;
        ex = -0.72 + surge * 0.46;
      } else if (isCross2) {
        sx = isSword ? -0.64 + surge * 1.0 : -0.98 + surge * 0.58;
        sy = side * (0.42 - surge * 0.84);
        ex = -0.48 + surge * 0.34;
      } else if (isSlam3 || isArt1 || isArt2) {
        sx = isSword ? -1.56 + surge * 1.8 : -1.24 + surge * 0.46;
        sy = side * (0.16 + (isArt2 ? 0.3 * surge : 0));
        sz = side * (0.36 + (isRoar ? 0.28 : 0));
        ex = -0.78 + surge * 0.54;
      } else if (isRoar) {
        sx = -1.04 * surge;
        sz = side * (0.32 + 0.52 * surge);
        ex = -0.38;
      } else if (surge > 0.05) {
        sx = (isSword ? -0.88 : -0.82) + surge * 1.1;
        ex = -0.64 + surge * 0.38;
      }

      shoulder.rotation.set(sx, sy, sz);
      elbow.rotation.x = ex;
      if (isSword) hand.rotation.set(0.86 + (isSlam3 ? surge * 0.3 : 0), -0.35, -0.38);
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
