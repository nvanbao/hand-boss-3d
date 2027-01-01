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

const SLATE_DARK = 0x101424;
const SLATE_MID = 0x262e4d;
const FEATHER_BROWN = 0x3b3556;
const SILVER_WHITE = 0xe8eeff;
const GOLD_CERE = 0xd6962a;
const BEAK_TIP = 0x171a26;
const CYAN_BOLT = 0x4eeeff;
const VIOLET_EDGE = 0x7b63e8;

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
 * Thiên Ưng — Authentic Soaring Raptor / Storm-Eagle anatomy:
 * - Sleek streamlined falcon/eagle teardrop body + tucked feathered thighs & dark obsidian talons
 * - Flattened fierce eagle skull with overhanging brow ridge, proportional hooked beak (NO parrot horn!)
 * - Smooth swept-back layered neck hackles draping seamlessly over shoulders (NO goofy forehead antennae!)
 * - Continuous single-plane eagle airfoil wings: shoulder scapulars -> broad overlapping secondaries
 *   -> layered median/greater coverts -> seamlessly fanned slotted-finger primary wingtips (NO bare stick or gap!)
 * - Broad classic 9-feather eagle wedge tail with glowing silver-cyan subterminal band
 */
export function createThunderHawk(scene) {
  const root = joint(scene, 'thunder-hawk');
  const bodyMat = createSpiritMaterial(0x5ae8ff, 0x8a72ff, 1.48, { finish: 'fur', waveAmp: 0 });
  const featherMat = createSoftPlumeMaterial(0x5ae8ff, 0x8a72ff, 1.54, {
    finish: 'feather', waveAmp: 0.14, waveFreq: 3.8, waveSpeed: 4.4, flutterAxis: [0.25, 0.85, 0.45]
  });
  const tailMat = createSoftPlumeMaterial(0x5ae8ff, 0x9b7cff, 1.56, {
    finish: 'feather', waveAmp: 0.32, waveFreq: 3.6, waveSpeed: 3.8, flutterAxis: [0.8, 0.42, 0.25]
  });
  const metalMat = createHardArmorMaterial(0x5ae8ff, 0xd6962a, 1.62);
  const haloMat = createHaloMaterial(0x6bdcff, 0.38);

  const body = joint(root, 'hawk-body', 0, 2.24, 0);
  const head = joint(body, 'eagle-crest', 0, 0.42, 1.04);
  addSpiritEyes(head, bodyMat, false);
  const source = joint(head, 'thunder-beak', 0, -0.06, 0.88);

  // Sleek aerodynamic Eagle/Falcon torso + muscular feathered thighs (crus) tucked naturally in soaring stance.
  smoothMesh(body, bodyMat, b => {
    b.tube(
      [[0, -0.34, -1.16], [0, -0.14, -0.52], [0, 0.08, 0.18], [0, 0.28, 0.78], [0, 0.42, 1.08]],
      [[0.18, 0.16], [0.42, 0.36], [0.58, 0.52], [0.48, 0.48], [0.3, 0.31]],
      {
        radialSegs: 18,
        tubularSegs: 30,
        colorFn: t => lerpHex(SLATE_DARK, t > 0.78 ? SILVER_WHITE : SLATE_MID, Math.min(1, t * 1.05)),
        energyFn: () => 0.03
      }
    );
    // Feathered raptor breast fluff bridging neck smoothly to keel.
    b.tube(
      [[0, -0.16, 0.15], [0, -0.02, 0.58], [0, 0.22, 0.92]],
      [[0.3, 0.2], [0.44, 0.28], [0.3, 0.22]],
      { radialSegs: 12, tubularSegs: 14, colorFn: t => lerpHex(SLATE_MID, SILVER_WHITE, t * 0.72), energyFn: () => 0.02 }
    );
    // Tucked aerodynamic feathered raptor thighs angling cleanly back beneath belly.
    for (const side of [-1, 1]) {
      b.tube(
        [[side * 0.28, -0.14, -0.06], [side * 0.3, -0.44, -0.22], [side * 0.26, -0.68, -0.16]],
        [[0.22, 0.26], [0.14, 0.15], [0.068, 0.068]],
        { radialSegs: 12, tubularSegs: 12, colorFn: t => lerpHex(SLATE_DARK, FEATHER_BROWN, t), energyFn: () => 0.02 }
      );
    }
  }, 'hawk-torso');

  // Subtle sculpted raptor legs & fierce curved dark obsidian talons tucked naturally beneath thighs.
  smoothMesh(body, metalMat, b => {
    for (const side of [-1, 1]) {
      b.tube(
        [[side * 0.26, -0.68, -0.16], [side * 0.26, -0.82, -0.04]],
        [0.052, 0.042],
        { radialSegs: 8, tubularSegs: 6, colorFn: () => GOLD_CERE, energyFn: () => 0.12 }
      );
      for (const ox of [-0.06, 0, 0.06]) {
        b.tube(
          [
            [side * 0.26 + ox, -0.82, -0.04],
            [side * 0.26 + ox * 1.25, -0.92, 0.1],
            [side * 0.26 + ox * 1.35, -1.0, 0.02]
          ],
          [0.028, 0.02, 0.005],
          { radialSegs: 6, tubularSegs: 8, colorFn: t => lerpHex(GOLD_CERE, BEAK_TIP, t), energyFn: () => 0.04 }
        );
      }
      // Rear hallux claw for real raptor foot anatomy
      b.tube(
        [[side * 0.26, -0.82, -0.04], [side * 0.26, -0.9, -0.18], [side * 0.26, -0.96, -0.14]],
        [0.026, 0.018, 0.005],
        { radialSegs: 6, tubularSegs: 7, colorFn: t => lerpHex(GOLD_CERE, BEAK_TIP, t), energyFn: () => 0.04 }
      );
    }
    // Sleek small chest emblem nestled cleanly into breast feathers (not a giant plastic shield).
    b.orb(0, 0.14, 0.78, 0.085, 0.12, 0.045, GOLD_CERE, 0.25, 10, 8);
    b.orb(0, 0.14, 0.81, 0.045, 0.072, 0.028, CYAN_BOLT, 0.85, 8, 6);
  }, 'hawk-chest-armor');

  // Broad authentic 9-feather Eagle Wedge Tail (overlapping dark indigo fan with crisp silver-cyan band!).
  smoothMesh(body, tailMat, b => {
    for (let i = -4; i <= 4; i++) {
      const f = i / 4;
      const len = 2.65 - Math.abs(f) * 0.52;
      b.feather({
        origin: [i * 0.095, -0.26, -1.02],
        dir: [f * 0.54, -0.22 - Math.abs(f) * 0.04, -0.86],
        normal: [0, 0.96, -0.28],
        length: len,
        width: 0.48 - Math.abs(f) * 0.04,
        arch: 0.16,
        sweep: f * 0.08,
        camber: 0.045,
        colorBase: SLATE_DARK,
        colorTip: Math.abs(i) <= 1 ? CYAN_BOLT : SILVER_WHITE,
        energyBase: 0.02,
        energyTip: Math.abs(i) <= 1 ? 0.65 : 0.36,
        segL: 16,
        segW: 4
      });
    }
  }, 'hawk-tail-streamers');

  // Restrained storm halo neatly behind shoulders (doesn't clutter the feathered wings).
  const halo = joint(body, 'hawk-halo', 0, 0.54, -0.58);
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.036, 10, 56), haloMat);
  halo.add(haloMesh);
  const stormRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.018, 8, 48), haloMat);
  halo.add(stormRing);
  smoothMesh(halo, metalMat, b => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.orb(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.04, 0.075, 0.075, 0.075, i % 2 ? CYAN_BOLT : VIOLET_EDGE, 0.85, 8, 6);
    }
  }, 'hawk-halo-spikes');

  const auraSparks = createSpiritAuraParticles(root, 0x62f4ff, 0x8b6eff, 48);

  // Fierce realistic Eagle Head: sleek flattened skull, low brooding brow, proportional hooked beak & layered neck hackles!
  smoothMesh(head, bodyMat, b => {
    b.orb(0, 0.05, 0.04, 0.36, 0.28, 0.44, SILVER_WHITE, 0.04, 18, 14);
    b.orb(0, 0.14, -0.04, 0.34, 0.22, 0.44, SILVER_WHITE, 0.06, 16, 12);
    // Sleek feathered nape bridging head smoothly into the muscular neck.
    b.tube([[0, -0.06, -0.08], [0, -0.14, -0.34]], [[0.34, 0.28], [0.42, 0.36]], {
      radialSegs: 12, tubularSegs: 8, colorFn: t => lerpHex(SILVER_WHITE, SLATE_MID, t), energyFn: () => 0.02
    });
  }, 'hawk-head');

  // Proportional sharp hooked Raptor Beak (golden cere -> crisp dark slate hook, NOT a giant parrot horn!).
  smoothMesh(head, metalMat, b => {
    b.tube(
      [[0, 0.045, 0.36], [0, 0.03, 0.62], [0, -0.06, 0.82], [0, -0.17, 0.78]],
      [[0.15, 0.16], [0.11, 0.12], [0.052, 0.055], [0.008, 0.008]],
      {
        radialSegs: 12,
        tubularSegs: 16,
        colorFn: t => (t < 0.36 ? GOLD_CERE : lerpHex(GOLD_CERE, BEAK_TIP, (t - 0.36) / 0.55)),
        energyFn: () => 0.06
      }
    );
    // Lower mandible tucked cleanly under upper hook.
    b.tube([[0, -0.04, 0.34], [0, -0.065, 0.66]], [[0.11, 0.07], [0.028, 0.025]], {
      radialSegs: 8, tubularSegs: 8, colorFn: () => BEAK_TIP, energyFn: () => 0.03
    });
    // Fierce eagle overhanging brow ridge (above eye level so spirit-irises stay 100% unobstructed!).
    for (const side of [-1, 1]) {
      b.tube(
        [[side * 0.12, 0.19, 0.38], [side * 0.28, 0.24, 0.29], [side * 0.4, 0.28, 0.1]],
        [0.034, 0.038, 0.012],
        { radialSegs: 8, tubularSegs: 8, colorFn: () => SLATE_MID, energyFn: () => 0.06 }
      );
    }
  }, 'hawk-head-armor');

  // Tightly shingled flowing silver-slate eagle hackle feathers sweeping back over neck (NO spiky forehead antennae!).
  smoothMesh(head, featherMat, b => {
    for (let i = -3; i <= 3; i++) {
      const f = i / 3;
      b.feather({
        origin: [f * 0.22, 0.14 - Math.abs(f) * 0.08, -0.14 - Math.abs(f) * 0.06],
        dir: [f * 0.34, -0.22 - Math.abs(f) * 0.12, -0.94],
        normal: [f * 0.35, 0.9, 0.2],
        length: 0.78 - Math.abs(f) * 0.08,
        width: 0.26,
        arch: 0.12,
        sweep: f * 0.06,
        camber: 0.035,
        colorBase: SILVER_WHITE,
        colorTip: Math.abs(i) <= 1 ? CYAN_BOLT : SLATE_MID,
        energyBase: 0.04,
        energyTip: Math.abs(i) <= 1 ? 0.32 : 0.12,
        segL: 10,
        segW: 3
      });
    }
  }, 'hawk-crest-plumes');

  // CONTINUOUS, SEAMLESS, ANATOMICAL EAGLE AIRFOIL WINGS (zero bare stick, zero elbow gap, real layered plumage!).
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'storm-wing', side * 0.32, 0.2, 0.14);
    const wristPos = [side * 1.54, 0.28, 0.04];
    const fan = joint(wing, 'primary-feathers', wristPos[0], wristPos[1], wristPos[2]);

    // Feathered muscular leading wing-arm contour (blended completely inside plumage — NO exposed metal stick!).
    smoothMesh(wing, bodyMat, b => {
      b.tube(
        [[0, 0, 0.08], [side * 0.54, 0.16, 0.14], [side * 1.12, 0.26, 0.1], wristPos],
        [[0.26, 0.22], [0.22, 0.16], [0.18, 0.12], [0.14, 0.095]],
        { radialSegs: 12, tubularSegs: 16, colorFn: t => lerpHex(SLATE_MID, FEATHER_BROWN, t), energyFn: () => 0.02 }
      );
    }, 'hawk-wing-spar');

    // INNER WING: Scapulars bridging torso + 11 wide overlapping secondaries angled slightly DOWN-BACK so front view shows full lush plumage!
    smoothMesh(wing, featherMat, b => {
      for (let i = 0; i < 11; i++) {
        const u = i / 10;
        const ox = side * (0.04 + u * 1.52);
        const oy = 0.08 + Math.sin(u * Math.PI * 0.62) * 0.24;
        const oz = 0.12 - u * 0.06;
        b.feather({
          origin: [ox, oy, oz],
          dir: [side * (0.18 + u * 0.34), -0.46 - (1 - u) * 0.1, -0.78 + u * 0.18],
          normal: [0, 0.72, 0.69],
          length: 1.76 + Math.sin(u * Math.PI * 0.85) * 0.42,
          width: 0.62,
          arch: 0.14,
          sweep: side * (0.06 + u * 0.1),
          camber: 0.06,
          colorBase: i % 2 ? SLATE_MID : SLATE_DARK,
          colorTip: u > 0.5 ? VIOLET_EDGE : SLATE_MID,
          energyBase: 0.02,
          energyTip: 0.26 + u * 0.2,
          segL: 14,
          segW: 4
        });
      }
      // Median & greater upper covert feather blanket overlapping leading edge & secondary roots seamlessly!
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        const ox = side * (0.04 + u * 1.44);
        const oy = 0.16 + Math.sin(u * Math.PI * 0.62) * 0.24;
        const oz = 0.16 - u * 0.06;
        b.feather({
          origin: [ox, oy, oz],
          dir: [side * (0.2 + u * 0.3), -0.42, -0.82 + u * 0.16],
          normal: [0, 0.68, 0.73],
          length: 1.06 + Math.sin(u * Math.PI) * 0.22,
          width: 0.54,
          arch: 0.11,
          sweep: side * 0.06,
          camber: 0.05,
          colorBase: i % 2 ? FEATHER_BROWN : SLATE_MID,
          colorTip: i % 3 === 0 ? CYAN_BOLT : SILVER_WHITE,
          energyBase: 0.03,
          energyTip: 0.16,
          segL: 10,
          segW: 3
        });
      }
    }, 'hawk-inner-wing');

    // Sleek overlapping feathered alula tuft nestled tightly over carpal wrist (no ball joint!).
    smoothMesh(fan, metalMat, b => {
      b.feather({
        origin: [-side * 0.1, 0.06, 0.06],
        dir: [side * 0.9, 0.14, -0.4],
        normal: [0, 0.94, 0.34],
        length: 0.68,
        width: 0.26,
        arch: 0.08,
        sweep: side * 0.04,
        camber: 0.04,
        colorBase: GOLD_CERE,
        colorTip: SLATE_MID,
        energyBase: 0.08,
        energyTip: 0.22,
        segL: 10,
        segW: 3
      });
    }, 'hawk-wing-spur');

    // OUTER WING: 11 seamlessly shingled primary flight feathers curving out into classic slotted eagle wingtip fingers!
    smoothMesh(fan, featherMat, b => {
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        // t=0 hugs the outermost secondary (-Z), t=1 sweeps cleanly outward/forward (+X) with soaring upward curl!
        const angle = 0.24 - t * 1.48;
        const dx = Math.cos(angle) * side;
        const dz = Math.sin(angle) * 0.85 - 0.18;
        const outerCurl = Math.pow(1 - t, 2.2) * 0.24;
        const length = 2.75 - Math.abs(t - 0.32) * 0.95;
        b.feather({
          origin: [-side * 0.08 * t, 0.03 - 0.02 * t, 0.02 - 0.06 * t],
          dir: [dx, 0.04 + outerCurl - t * 0.16, dz],
          normal: [0, 0.94, 0.34],
          length,
          width: (t < 0.38 ? 0.36 : 0.48),
          arch: 0.16 + outerCurl * 0.5,
          sweep: side * (0.14 * (1 - t)),
          camber: 0.055,
          colorBase: i % 2 ? SLATE_MID : SLATE_DARK,
          colorTip: i < 4 ? CYAN_BOLT : VIOLET_EDGE,
          energyBase: 0.03,
          energyTip: i < 4 ? 0.72 : 0.34,
          segL: 16,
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
    pose(t, hit, final, distance, lead = 0, mode = 'idle', beat=0) {
      const plunge=mode==='dive';
      const snap=hit*Math.sin(beat*2.7);
      const phase = t * 3.5;
      const stroke = Math.sin(phase);
      const liftPhase = Math.sin(phase - 1.05);
      const wristLag = Math.sin(phase - 0.88);
      const isCrossSlash = mode === 'combo1' || mode === 'art2';
      const isSkyCall = mode === 'combo2' || mode === 'art3';
      const dive = hit * (plunge ? 1.22 : final || isSkyCall ? 1.0 : isCrossSlash ? 0.72 : 0.48);

      body.position.set(
        0,
        2.32 + liftPhase * 0.24 - (plunge ? 1.35 : .34)*snap + (isSkyCall ? dive * 0.72 : -dive * 0.5),
        dive * Math.min(2.4, distance * 0.42)
      );
      body.rotation.set(
        0.1 + stroke * 0.05 + (plunge ? .62 : .14)*snap + (isSkyCall ? -0.28 : 0.38) * dive,
        Math.max(0, 1 - t / 1.05) * 1.6 + (isCrossSlash ? snap * 1.12 : 0),
        0.04 * Math.cos(phase) - lead*.38*snap + (isCrossSlash ? lead * 0.3 * hit : 0)
      );
      head.rotation.x = -0.08 - stroke * 0.04 + (isSkyCall ? -0.28 : -0.16) * dive;
      halo.rotation.z = t * (0.42 + hit * 0.85);
      stormRing.rotation.z = -t * (0.72 + hit * 1.1);

      for (const { wing, fan, side } of wings) {
        const upLift = Math.max(0, stroke);
        const downPush = Math.max(0, -stroke);
        wing.rotation.z = side * (0.3 * stroke - (plunge ? 1.23 : .77)*snap + 0.04 + (isSkyCall ? 0.36 * hit : -0.2 * dive));
        wing.rotation.x = 0.16 * downPush - 0.2 * upLift;
        fan.rotation.z = side * (0.3 * wristLag - 0.22 * upLift + hit*.33 - .61*snap);
        fan.rotation.x = -0.14 * upLift + 0.08 * downPush;

        const cast = (side === lead || isCrossSlash || isSkyCall) ? hit : 0;
        fan.rotation.y = side * (-0.06 + 0.22 * upLift + 0.42 * dive - 0.48 * cast);
        wing.rotation.y = side * (-0.08 + 0.12 * stroke) - side * 0.34 * cast;
      }

      const motionPower = Math.min(1.4, hit * (isSkyCall ? 1.35 : 0.95) + Math.abs(stroke) * 0.28);
      const str = 1.48 + 0.96 * hit;
      for (const m of [bodyMat, featherMat, tailMat, metalMat]) {
        m.uniforms.uTime.value = t;
        m.uniforms.strength.value = str;
        m.uniforms.uMotion.value = motionPower;
      }
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.strength.value = 1.05 + hit * (final || isSkyCall ? 1.0 : 0.5);
      auraSparks.update(t, Math.max(hit, final || isSkyCall ? 0.85 : 0.22));
    }
  };
}
