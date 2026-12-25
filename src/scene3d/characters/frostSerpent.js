import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { approach } from './stance.js';
import { smoothMesh } from './smoothGeometry.js';
import { createSpiritMaterial, createHaloMaterial } from './spiritMaterial.js';

const ABYSS = 0x0b1736;
const SAPPHIRE = 0x16428a;
const GLACIER = 0x3b9be0;
const FROST = 0x79e2ff;
const AURORA = 0x8b6eff;
const BELLY = 0xb9dcff;
const IVORY = 0xdff6ff;

/**
 * Song Xà Hàn Băng (Twin-Headed Glacial Dragon-Serpent Boss):
 * - Every head is mounted directly on its neck pivot so it NEVER disconnects!
 * - Wide sculpted dragon-cobra silhouette: muscular lower pedestal coil, broad armored
 *   chest/belly plates, layered dorsal ice spines, wide crystalline cobra hoods, fierce
 *   angular horned dragon skulls with flared jaws, piercing eyes, and crisp sapphire core.
 * - Preserves contract names: 'glacial-coil', head, core, material, and 2× 'crystal-hood'.
 */
function buildSerpentHead(neckPivot, material, side) {
  const head = joint(neckPivot, side === 1 ? 'hydra-head-right' : 'hydra-head-left', 0, 0.92, 0.16);
  const jaw = joint(head, 'fang-jaw', 0, -0.08, 0.12);

  // Fierce broad dragon-cobra skull (wider cheeks, armored brow ridges, swept crystal crown).
  smoothMesh(head, material, ({ tube, orb, feather, ribbon }) => {
    // Muscular cranial base tapering into an aggressive ridged snout.
    tube(
      [[0, 0.0, -0.34], [0, 0.11, -0.08], [0, 0.13, 0.22], [0, 0.07, 0.56], [0, 0.02, 0.82]],
      [[0.34, 0.26], [0.42, 0.28], [0.36, 0.24], [0.24, 0.15], [0.14, 0.1]],
      {
        radialSegs: 16,
        tubularSegs: 16,
        colorFn: (t) => t < 0.35 ? ABYSS : t < 0.72 ? SAPPHIRE : GLACIER,
        energyFn: (t) => t > 0.7 ? 0.36 : 0.1
      }
    );

    // Armored central nose horn & crown crest jewel.
    tube(
      [[0, 0.16, 0.58], [0, 0.28, 0.68], [0, 0.36, 0.74]],
      [0.068, 0.036, 0.008],
      { radialSegs: 8, tubularSegs: 8, colorFn: () => IVORY, energyFn: () => 0.62 }
    );
    orb(0, 0.24, 0.18, 0.085, 0.11, 0.18, FROST, 0.88, 12, 10);

    // Heavy armored brow plates, cheekbones, swept dragon horns, slit eyes, fangs & whiskers.
    for (const s of [-1, 1]) {
      // Fierce angled brow ridge framing glowing eyes.
      tube(
        [[s * 0.12, 0.21, 0.38], [s * 0.28, 0.27, 0.2], [s * 0.38, 0.24, -0.06]],
        [0.065, 0.095, 0.06],
        { radialSegs: 10, tubularSegs: 10, colorFn: () => SAPPHIRE, energyFn: () => 0.14 }
      );
      // Flared angular jawline cheekplate (makes head look like a real dragon, not a worm!).
      feather({
        origin: [s * 0.22, -0.02, 0.18],
        dir: [s * 0.68, -0.14, -0.72],
        normal: [0, 1, 0],
        length: 0.56,
        width: 0.24,
        arch: 0.08,
        colorBase: SAPPHIRE,
        colorTip: FROST,
        energyBase: 0.12,
        energyTip: 0.55,
        segL: 8,
        segW: 3
      });
      // Main giant swept-back glacier horns.
      tube(
        [[s * 0.18, 0.2, -0.06], [s * 0.38, 0.48, -0.34], [s * 0.5, 0.72, -0.68], [s * 0.54, 0.86, -0.96]],
        [0.105, 0.072, 0.036, 0.008],
        {
          radialSegs: 10,
          tubularSegs: 14,
          colorFn: (t) => t < 0.35 ? ABYSS : t < 0.72 ? GLACIER : IVORY,
          energyFn: (t) => 0.18 + 0.65 * t
        }
      );
      // Secondary lower temple spike horns.
      tube(
        [[s * 0.28, 0.06, -0.14], [s * 0.52, 0.16, -0.38], [s * 0.66, 0.22, -0.58]],
        [0.062, 0.034, 0.008],
        { radialSegs: 8, tubularSegs: 8, colorFn: () => FROST, energyFn: () => 0.45 }
      );
      // Narrow piercing cyan-white predator eyes tucked under the brow ridge.
      orb(s * 0.245, 0.15, 0.24, 0.062, 0.034, 0.11, FROST, 0.92, 10, 8);
      // Paired razor-long ivory fangs.
      tube(
        [[s * 0.11, -0.02, 0.62], [s * 0.115, -0.18, 0.64], [s * 0.095, -0.3, 0.58]],
        [0.034, 0.02, 0.005],
        { radialSegs: 8, tubularSegs: 6, colorFn: () => IVORY, energyFn: () => 0.72 }
      );
      tube(
        [[s * 0.16, -0.01, 0.44], [s * 0.165, -0.12, 0.44]],
        [0.024, 0.006],
        { radialSegs: 6, tubularSegs: 4, colorFn: () => IVORY, energyFn: () => 0.62 }
      );
      // Long streaming frost-dragon whiskers.
      ribbon(
        [[s * 0.16, 0.02, 0.6], [s * 0.42, -0.08, 0.42], [s * 0.68, -0.02, 0.08], [s * 0.88, 0.14, -0.3]],
        [0.02, 0.048, 0.034, 0.006],
        { segL: 14, segW: 2, colorBase: FROST, colorTip: AURORA, energyBase: 0.48, energyTip: 0.88 }
      );
    }
    // Central dorsal mane spines sweeping back along skull.
    for (let k = 0; k < 3; k++) {
      feather({
        origin: [0, 0.22 - k * 0.04, -0.06 - k * 0.18],
        dir: [0, 0.55 - k * 0.08, -0.84],
        normal: [1, 0, 0],
        length: 0.68 - k * 0.08,
        width: 0.18,
        arch: 0.08,
        colorBase: SAPPHIRE,
        colorTip: FROST,
        energyBase: 0.16,
        energyTip: 0.74,
        segL: 8,
        segW: 2
      });
    }
  }, 'hydra-skull');

  // Heavy hinged lower dragon jaw with glowing inner mouth & lower teeth.
  smoothMesh(jaw, material, ({ tube, orb }) => {
    tube(
      [[0, -0.02, -0.22], [0, -0.08, 0.16], [0, -0.06, 0.56]],
      [[0.27, 0.12], [0.22, 0.11], [0.11, 0.06]],
      { radialSegs: 12, tubularSegs: 10, colorFn: () => ABYSS, energyFn: () => 0.12 }
    );
    // Chin beard frost spike.
    tube(
      [[0, -0.1, 0.36], [0, -0.26, 0.2], [0, -0.36, 0.06]],
      [0.055, 0.026, 0.006],
      { radialSegs: 8, tubularSegs: 6, colorFn: () => FROST, energyFn: () => 0.55 }
    );
    for (const s of [-1, 1]) {
      tube(
        [[s * 0.09, -0.02, 0.44], [s * 0.085, 0.08, 0.46]],
        [0.022, 0.005],
        { radialSegs: 6, tubularSegs: 4, colorFn: () => IVORY, energyFn: () => 0.65 }
      );
    }
    orb(0, 0.01, 0.16, 0.14, 0.05, 0.2, FROST, 0.72, 10, 8);
  }, 'hydra-jaw');

  // Iconic wide crystalline cobra hood flaring around the neck right behind the skull (2x contract!).
  const hood = joint(head, 'crystal-hood', 0, -0.26, -0.26);
  smoothMesh(hood, material, ({ feather }) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const ang = 0.62 - u * 1.18;
        const len = 0.96 + Math.sin(u * Math.PI) * 0.34;
        feather({
          origin: [s * 0.18, 0.08 - u * 0.28, -0.02],
          dir: [s * Math.cos(ang), Math.sin(ang) * 0.72, -0.28 - u * 0.12],
          normal: [0, 0, 1],
          length: len,
          width: 0.3 - u * 0.04,
          arch: 0.14,
          sweep: 0.12,
          colorBase: i % 2 ? ABYSS : SAPPHIRE,
          colorTip: i % 2 ? FROST : AURORA,
          energyBase: 0.18,
          energyTip: 0.78,
          segL: 10,
          segW: 3
        });
      }
    }
  }, 'hydra-hood-mesh');

  return { head, jaw, hood };
}

/**
 * Thick muscular cobra/dragon neck + overlapping armored belly scales + dorsal spines.
 * Head is a CHILD of neckPivot so neck & head ALWAYS stay seamlessly fused!
 */
function buildSerpentColumn(root, material, side) {
  const base = joint(root, side === 1 ? 'neck-base-right' : 'neck-base-left', side * 0.42, 0.34, -0.06);
  const mid = joint(base, side === 1 ? 'neck-mid-right' : 'neck-mid-left', side * 0.26, 0.92, -0.18);

  // Lower muscular torso-pillar connecting seamlessly into the base coil.
  smoothMesh(base, material, ({ tube, feather }) => {
    tube(
      [[0, -0.14, 0], [side * 0.18, 0.34, -0.08], [side * 0.26, 0.96, -0.18]],
      [[0.46, 0.38], [0.42, 0.34], [0.34, 0.28]],
      {
        radialSegs: 16,
        tubularSegs: 16,
        colorFn: (t) => t < 0.4 ? ABYSS : SAPPHIRE,
        energyFn: () => 0.12
      }
    );
    // Overlapping pale silver-ice ventral belly plates down the front!
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      tube(
        [[side * 0.22 * t - 0.18, 0.08 + t * 0.78, 0.24 - t * 0.12],
         [side * 0.22 * t + 0.18, 0.08 + t * 0.78, 0.24 - t * 0.12]],
        [0.09, 0.09],
        { radialSegs: 8, tubularSegs: 6, colorFn: () => BELLY, energyFn: () => 0.2 }
      );
    }
    // Swept crystalline shoulder blades giving a muscular, armored dragon silhouette!
    feather({
      origin: [side * 0.32, 0.42, -0.08],
      dir: [side * 0.76, 0.56, -0.34],
      normal: [0, 0, 1],
      length: 0.94,
      width: 0.34,
      arch: 0.12,
      colorBase: SAPPHIRE,
      colorTip: FROST,
      energyBase: 0.18,
      energyTip: 0.74,
      segL: 10,
      segW: 3
    });
  }, side === 1 ? 'torso-pillar-right' : 'torso-pillar-left');

  // Upper sinuous neck arching directly into the dragon skull base!
  smoothMesh(mid, material, ({ tube, feather }) => {
    tube(
      [[0, -0.1, 0], [side * 0.08, 0.38, 0.06], [0, 0.94, 0.16]],
      [[0.34, 0.28], [0.28, 0.24], [0.27, 0.21]],
      {
        radialSegs: 16,
        tubularSegs: 16,
        colorFn: (t) => t < 0.5 ? SAPPHIRE : GLACIER,
        energyFn: (t) => 0.14 + 0.22 * t
      }
    );
    // Ventral neck armor ribs.
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      tube(
        [[-0.14, 0.08 + t * 0.72, 0.22 + t * 0.04], [0.14, 0.08 + t * 0.72, 0.22 + t * 0.04]],
        [0.068, 0.068],
        { radialSegs: 8, tubularSegs: 5, colorFn: () => BELLY, energyFn: () => 0.24 }
      );
    }
    // Back dorsal ice spines lining the dragon neck.
    for (let i = 0; i < 3; i++) {
      const y = 0.16 + i * 0.26;
      feather({
        origin: [0, y, -0.18],
        dir: [0, 0.42, -0.9],
        normal: [1, 0, 0],
        length: 0.52 - i * 0.05,
        width: 0.16,
        arch: 0.06,
        colorBase: SAPPHIRE,
        colorTip: i % 2 ? AURORA : FROST,
        energyBase: 0.16,
        energyTip: 0.68,
        segL: 6,
        segW: 2
      });
    }
  }, side === 1 ? 'neck-upper-right' : 'neck-upper-left');

  const skull = buildSerpentHead(mid, material, side);
  return { side, base, mid, ...skull };
}

export function createFrostSerpent(parent) {
  const root = joint(parent, 'glacial-coil');
  // Rich deep sapphire-glacier spirit shader (keeps bloom crisp, never blows out to flat white!).
  const material = createSpiritMaterial(0x49d4ff, 0x7c5cff, 1.08);
  const haloMat = createHaloMaterial(0x63dfff, 0.42);
  const auraMat = createHaloMaterial(0x8b6eff, 0.36);

  // Heavy grounded dragon coil base with jagged dorsal glacier ridges.
  smoothMesh(root, material, ({ tube, feather }) => {
    const coilPts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const a = t * Math.PI * 2.35 - 0.6;
      const r = 1.48 - t * 0.72;
      coilPts.push([Math.cos(a) * r, 0.24 + t * 0.26, Math.sin(a) * r - 0.1]);
    }
    tube(
      coilPts,
      [0.14, 0.34, 0.46, 0.48, 0.42, 0.34],
      {
        radialSegs: 16,
        tubularSegs: 42,
        colorFn: (t) => t < 0.4 ? ABYSS : t < 0.8 ? SAPPHIRE : GLACIER,
        energyFn: (t) => 0.1 + 0.22 * Math.sin(t * Math.PI)
      }
    );

    // Tall sweeping glacier ridges erupting around the outer serpent coils.
    for (let i = 0; i < 8; i++) {
      const a = 0.2 + i * 0.78;
      const r = 1.38 - i * 0.08;
      feather({
        origin: [Math.cos(a) * r, 0.34, Math.sin(a) * r - 0.1],
        dir: [Math.cos(a) * 0.42, 0.9, Math.sin(a) * 0.42 - 0.1],
        normal: [-Math.sin(a), 0, Math.cos(a)],
        length: 0.92 - i * 0.03,
        width: 0.3,
        arch: 0.14,
        colorBase: SAPPHIRE,
        colorTip: i % 2 ? FROST : AURORA,
        energyBase: 0.14,
        energyTip: 0.72,
        segL: 8,
        segW: 3
      });
    }
  }, 'glacial-body');

  // Build the 2 seamlessly attached Twin Dragon-Serpent columns!
  const serpents = [-1, 1].map((side) => buildSerpentColumn(root, material, side));

  // Crisp deep-sapphire faceted Frost Core (avoids blown-out white egg!) with sleek orbit rings.
  const core = joint(root, 'frost-heart', 0, 1.28, 0.24);
  smoothMesh(core, material, ({ orb }) => {
    orb(0, 0, 0, 0.22, 0.32, 0.22, SAPPHIRE, 0.65, 14, 10);
    orb(0, 0, 0, 0.12, 0.42, 0.12, FROST, 0.9, 10, 8);
  }, 'frost-heart-mesh');
  const orbitA = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 8, 48), haloMat);
  const orbitB = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.018, 8, 56), auraMat);
  orbitA.rotation.x = Math.PI * 0.42;
  orbitB.rotation.set(Math.PI * 0.28, Math.PI * 0.35, 0);
  core.add(orbitA, orbitB);

  let lunge = 0;
  return {
    root,
    head: serpents[1].head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      material.uniforms.uTime.value = time;
      haloMat.uniforms.uTime.value = time;
      auraMat.uniforms.uTime.value = time;
      haloMat.uniforms.strength.value = 0.72 + 0.52 * rage + 0.4 * windup;
      auraMat.uniforms.strength.value = 0.65 + 0.55 * rage;

      lunge = approach(lunge, action.hit, strike ? 28 : 10, dt);
      const tf = action.transform || 0;

      // Connected skeletal articulation: base sways -> mid arches -> head tracks & bites!
      for (const h of serpents) {
        const s = h.side;
        const phase = time * (1.65 + rage * 0.75) + s * 1.1;

        const basePitch = fallen ? 1.1 : stunned ? 0.38 : -0.14 - 0.18 * windup + 0.28 * lunge - 0.18 * tf;
        const baseRoll = -s * (0.12 + 0.14 * rage + 0.22 * tf - 0.16 * lunge) + Math.sin(phase) * 0.06;
        const baseYaw = s * (0.16 + 0.2 * rage + 0.16 * tf - 0.22 * lunge) + Math.cos(phase * 0.8) * 0.08;
        h.base.rotation.set(basePitch, baseYaw, baseRoll);

        h.mid.rotation.x = fallen ? 0.25 : 0.14 - 0.22 * windup + 0.32 * lunge - 0.2 * tf + Math.sin(phase * 1.1) * 0.05;
        h.mid.rotation.y = -s * (0.18 - 0.24 * lunge) + Math.sin(phase * 0.9) * 0.1;
        h.mid.rotation.z = s * (0.1 + 0.14 * tf);

        h.head.rotation.x = 0.12 + 0.2 * lunge - 0.18 * windup - 0.14 * tf;
        h.head.rotation.y = -s * (0.12 + 0.12 * tf) + Math.cos(phase) * 0.09;
        h.jaw.rotation.x = 0.18 + 0.46 * windup + 0.44 * lunge + 0.32 * tf;

        h.hood.scale.setScalar(0.92 + 0.34 * rage + 0.2 * windup + 0.24 * tf);
        h.hood.rotation.x = -0.16 - 0.14 * rage;
      }

      core.position.y = fallen ? 0.46 : 1.28 + 0.1 * Math.sin(time * 2.1) + 0.18 * tf;
      orbitA.rotation.z = time * (1.1 + rage * 2.1);
      orbitB.rotation.y = -time * (0.8 + rage * 1.6);
      orbitA.scale.setScalar(1 + 0.22 * rage + 0.18 * tf);
      orbitB.scale.setScalar(1 + 0.28 * rage + 0.24 * tf);
    }
  };
}
