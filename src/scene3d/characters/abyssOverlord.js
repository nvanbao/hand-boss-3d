import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';
import { approach } from './stance.js';

const OBSIDIAN = 0x0b0812;
const IRON = 0x22172c;
const STEEL = 0x48385c;
const CRIMSON = 0x8f0d22;
const SCARLET = 0xd91d36;
const GOLD = 0xe09226;
const EMBER = 0xff6828;

function archdemonHead(g) {
  const { loft, plate, pair, gem } = g;
  const { ribbon, ring } = regalia(g);
  // Sculpted angular Gothic Fallen-Angel / Archdemon Sovereign helm (not a round ball!)
  loft(OBSIDIAN, [[-.24, .11, .14, .06], [-.06, .23, .25], [.18, .24, .24], [.32, .13, .14]], 10);
  loft(IRON, [[-.22, .08, .1, .17], [-.08, .17, .15, .15], [.11, .19, .15, .11]], 8);
  pair(() => {
    // Gracefully arching swept twin Sovereign Devil Horns with forged gold spiral ridges!
    ribbon(OBSIDIAN, [
      [.14, .22, .08, .085],
      [.34, .44, -.04, .072],
      [.58, .76, -.16, .048],
      [.54, 1.08, -.12, .02],
      [.42, 1.28, -.02, .003]
    ], GOLD);
    ribbon(GOLD, [[.16, .24, .11, .022], [.38, .48, -.01, .026], [.58, .82, -.12, .014], [.44, 1.22, -.02, .002]], EMBER);
    // Swept winged gothic cheek-guards framing a narrow fierce dark visor
    ribbon(IRON, [[.12, .12, .2, .052], [.28, .08, .06, .074], [.38, .22, -.18, .048], [.46, .42, -.42, .003]], GOLD);
    ribbon(CRIMSON, [[.14, -.08, .18, .04], [.28, -.06, .04, .058], [.4, .06, -.26, .003]], SCARLET);
    // Razor overhanging brow plate + piercing recessed crimson slit eye
    plate(OBSIDIAN, [[.01, .05, .26], [.22, .16, .18], [.28, .06, .12], [.03, -.01, .25]], [.14, .09, .28], .07);
    plate(GOLD, [[.02, .08, .27], [.21, .17, .2], [.16, .08, .24]], [.12, .11, .29]);
    plate(ENERGY, [[.03, -.005, .275], [.18, .042, .225], [.14, -.025, .245], [.035, -.04, .272]], [.1, .0, .29]);
    // Tapered gothic chin-guard visor
    plate(STEEL, [[.02, -.08, .25], [.16, -.05, .21], [.12, -.22, .18], [0, -.26, .24]], [.09, -.15, .26], .05);
  });
  ring(GOLD, 0, .2, .23, .062, .012, 18);
  gem(ENERGY, 0, .2, .25, .032, .075, .028);
}

function archdemonTorso(g) {
  const { loft, plate, pair, gem } = g;
  const { ring, studs, ribbon } = regalia(g);
  // Athletic V-tapered Gothic Warlord torso (narrow waist -> broad armored chest -> soaring high collar!)
  loft(OBSIDIAN, [[-.26, .19, .18], [.08, .24, .21], [.46, .44, .28], [.78, .54, .29], [.94, .24, .2]], 10);
  for (let i = 0; i < 3; i++) {
    const y = -.2 + i * .11;
    loft(i === 1 ? GOLD : IRON, [[y, .23 + i * .03, .2 + i * .018], [y + .08, .26 + i * .034, .22 + i * .02]], 9);
  }
  pair(() => {
    // Sculpted layered gothic ribcage plates & glowing magma vents
    plate(IRON, [[.03, .78, .3], [.46, .88, .15], [.56, .58, .12], [.34, .24, .2], [.1, .16, .26]], [.3, .52, .36], .13);
    plate(CRIMSON, [[.06, .74, .32], [.46, .84, .19], [.42, .56, .26], [.22, .44, .35]], [.26, .62, .36], .06);
    plate(GOLD, [[.08, .8, .34], [.48, .88, .21], [.3, .74, .36]], [.28, .8, .35]);
    for (let r = 0; r < 3; r++) {
      const ry = .46 - r * .13;
      plate(ENERGY, [[.16, ry, .34], [.42, ry + .06, .25], [.4, ry + .018, .26], [.16, ry - .032, .34]], [.28, ry + .018, .37]);
    }
    // High dramatic gothic vampire-emperor mantle collar arcing up behind head!
    ribbon(OBSIDIAN, [[.16, .78, -.08, .08], [.44, 1.04, -.22, .14], [.58, 1.38, -.32, .08], [.48, 1.62, -.34, .003]], GOLD);
    ribbon(CRIMSON, [[.18, .82, -.05, .04], [.4, 1.06, -.18, .08], [.48, 1.44, -.28, .003]], EMBER);
    // Layered arched Gothic Pauldrons (curved ribbons & swept shoulder blades — zero boxy cubes!)
    for (let t = 0; t < 2; t++) {
      ribbon(t === 0 ? IRON : CRIMSON, [
        [.34, .88 - t * .1, .06, .09],
        [.66, .98 - t * .16, -.02, .15],
        [.92, .84 - t * .2, -.12, .1],
        [1.08, .66 - t * .24, -.16, .004]
      ], GOLD);
    }
    // Flowing tattered abyssal imperial war-coat tails draping organically around the hovering legs!
    for (let s = 0; s < 3; s++) {
      const sx = .14 + s * .14;
      const sz = .22 - s * .24;
      ribbon(s === 1 ? CRIMSON : OBSIDIAN, [
        [sx, -.12, sz, .09],
        [sx * 1.24, -.52, sz - .08, .12],
        [sx * 1.46, -.96, sz - .22, .07],
        [sx * 1.58, -1.28, sz - .32, .004]
      ], s === 1 ? GOLD : SCARLET);
    }
  });
  // Beating crimson blood-eclipse heart sigil
  ring(GOLD, 0, .54, .35, .185, .022, 28);
  studs(ENERGY, 0, .54, .365, .16, 12, .016);
  gem(OBSIDIAN, 0, .54, .37, .13, .165, .04);
  gem(ENERGY, 0, .54, .40, .078, .112, .04);
}

function archdemonWing(g, side) {
  const { ribbon } = regalia(g);
  const s = side;
  // Sweeping S-curved Fallen-Archdemon wing bone arch + 8 graceful curved tapered crimson-obsidian pinions!
  // (Smooth organic seraphim/demon silhouette — ZERO flat cardboard rectangles!)
  ribbon(OBSIDIAN, [
    [0, 0, 0, .075],
    [s * .58, .54, -.14, .09],
    [s * 1.32, 1.02, -.24, .072],
    [s * 2.04, .88, -.16, .045],
    [s * 2.58, .56, -.04, .005]
  ], GOLD);
  // Swept golden wing-elbow talon spur
  ribbon(GOLD, [[s * 1.28, 1.0, -.22, .04], [s * 1.48, 1.32, -.12, .026], [s * 1.56, 1.54, -.02, .003]], EMBER);

  // 8 individual gracefully curving tapered shadow-crimson pinion blades radiating along the arch!
  for (let i = 0; i < 8; i++) {
    const u = i / 7;
    const ox = s * (.26 + u * 2.18);
    const oy = .22 + Math.sin(u * Math.PI * .78) * .84;
    const oz = -.08 - Math.sin(u * Math.PI) * .18;
    const len = 1.42 + Math.sin(u * Math.PI * .85) * .96;
    const sweepX = s * (.22 + u * .52);
    const dropY = -.92 - (1 - u) * .35;
    ribbon(i % 2 ? CRIMSON : OBSIDIAN, [
      [ox, oy, oz, .085],
      [ox + sweepX * .48, oy + dropY * .45, oz - .16, .135 - u * .02],
      [ox + sweepX * .92, oy + dropY * .88, oz - .24, .072],
      [ox + sweepX * 1.28, oy + dropY * 1.18, oz - .18, .004]
    ], i % 2 ? GOLD : SCARLET);
    // Glowing crimson energy vein along every second pinion
    if (i % 2 === 0) {
      ribbon(ENERGY, [
        [ox, oy, oz + .03, .016],
        [ox + sweepX * .65, oy + dropY * .62, oz - .12, .022],
        [ox + sweepX * 1.16, oy + dropY * 1.08, oz - .14, .003]
      ]);
    }
  }
}

function bloodScytheBlade(g, isScythe) {
  const { plate, gem } = g;
  const { ribbon } = regalia(g);
  if (isScythe) {
    // Ornate Curved Blood-Moon Great-Scythe gripped in hand (0, -0.5, 0.14), projecting cleanly forward!
    ribbon(OBSIDIAN, [[0, -.88, -.54, .036], [0, -.5, .14, .042], [0, .22, 1.38, .048]], GOLD);
    gem(ENERGY, 0, .2, 1.34, .068, .098, .06);
    ribbon(OBSIDIAN, [
      [0, .24, 1.4, .12],
      [.44, .12, 1.56, .18],
      [.96, -.18, 1.46, .14],
      [1.32, -.64, 1.14, .065],
      [1.44, -.98, .86, .004]
    ], GOLD);
    ribbon(ENERGY, [
      [.12, .16, 1.36, .032],
      [.52, .02, 1.48, .052],
      [1.02, -.26, 1.38, .044],
      [1.38, -.9, .92, .003]
    ]);
    // Secondary back-crest spike
    ribbon(CRIMSON, [[0, .24, 1.38, .05], [-.22, .48, 1.5, .036], [-.34, .66, 1.58, .003]], GOLD);
  } else {
    // Curved Abyssal Executioner Sabre gripped in hand (0, -0.5, 0.14), arcing forward!
    ribbon(IRON, [[0, -.64, -.26, .038], [0, -.5, .14, .046]], GOLD);
    plate(GOLD, [[-.14, -.44, .22], [.14, -.44, .22], [.12, -.54, .22], [-.12, -.54, .22]], [0, -.49, .26], .03);
    gem(ENERGY, 0, -.48, .24, .052, .072, .045);
    ribbon(OBSIDIAN, [[0, -.48, .26, .095], [.08, -.34, .86, .125], [.04, -.14, 1.48, .075], [-.1, .06, 1.9, .003]], GOLD);
    ribbon(ENERGY, [[.03, -.46, .34, .026], [.11, -.31, .92, .034], [.06, -.12, 1.52, .024], [-.08, .04, 1.88, .003]]);
  }
}

/**
 * 6th Final Boss: Huyết Đế (Rebuilt Sculpted Fallen-Archdemon Sovereign).
 * - Multi-joint articulated arms (shoulder -> elbow -> forearm + curved Blood-Moon Scythe / Executioner Sabre)
 * - Sweeping organic 8-pinion Archdemon Wings (ZERO cardboard blocks!)
 * - Dynamic hovering asymmetrical predator stance (ZERO stiff Roblox statue!)
 * - Strictly <= 12 meshes (11 meshes total), < 9000 triangles, RELIC = 1.
 */
export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createArmorMaterial(0xff2846);
  const body = joint(root, 'abyss-body', 0, 1.28, 0);
  const head = joint(body, 'abyss-crown', 0, 1.12, .08);
  const core = joint(body, 'abyss-heart', 0, .54, .38);

  armor(body, material, archdemonTorso); // mesh 1
  armor(head, material, archdemonHead);  // mesh 2

  // Floating Gothic Blood-Eclipse Crown Halo behind shoulders (mesh 3)
  const halo = joint(body, 'abyss-halo', 0, .96, -.44);
  armor(halo, material, g => {
    const { ring, studs } = regalia(g);
    ring(OBSIDIAN, 0, 0, -.04, 1.26, .07, 32);
    ring(GOLD, 0, 0, .02, 1.15, .032, 32);
    ring(ENERGY, 0, 0, .045, 1.04, .022, 32);
    studs(ENERGY, 0, 0, .055, 1.24, 12, .038);
  });

  // Two sweeping organic Fallen-Archdemon Wings (meshes 4 & 5)
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * .34, .76, -.28);
    armor(wing, material, g => archdemonWing(g, side));
    wings.push({ wing, side });
  }

  // Two TRUE 2-JOINT ARTICULATED ARMS (shoulder -> elbow + forearm + curved weapon merged cleanly: meshes 6..9!)
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * .72, .76, .04);
    const elbow = joint(shoulder, 'abyss-elbow', side * .12, -.54, .02);
    const blade = joint(elbow, 'abyss-blade', 0, -.5, .14);

    // Sculpted upper arm
    armor(shoulder, material, g => {
      const { loft, plate, gem } = g;
      loft(OBSIDIAN, [[-.52, .11, .11], [-.24, .14, .14], [.06, .17, .17]], 8);
      plate(IRON, [[-.14, .02, .13], [.14, .02, .13], [.11, -.42, .12], [-.11, -.42, .12]], [0, -.2, .2], .07);
      gem(ENERGY, side * .13, -.2, .1, .04, .12, .035);
    });

    // Forearm gauntlet + curved Blood-Moon Scythe (right) / Executioner Sabre (left) merged into 1 clean mesh!
    armor(elbow, material, g => {
      const { loft, plate } = g;
      loft(IRON, [[-.48, .1, .1], [-.22, .125, .125], [.04, .12, .12]], 8);
      plate(GOLD, [[-.12, -.1, .13], [.12, -.1, .13], [.1, -.46, .12], [-.1, -.46, .12]], [0, -.28, .2], .06);
      bloodScytheBlade(g, side === -1);
    });
    arms.push({ shoulder, elbow, blade, side });
  }

  // Sculpted Floating Predator Legs with bent athletic knee contour (meshes 10 & 11 -> TOTAL 11 meshes <= 12!)
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(body, 'abyss-leg', side * .26, -.22, 0);
    armor(leg, material, g => {
      const { loft, plate, gem } = g;
      // Sculpted bent thigh -> angled knee -> tapered armored greave & sabaton
      loft(OBSIDIAN, [[-.54, .12, .13, .14], [-.26, .15, .16, .06], [.06, .18, .18, 0]], 8);
      loft(IRON, [[-1.08, .085, .12, -.04], [-.78, .11, .12, .06], [-.5, .13, .14, .14]], 8);
      plate(GOLD, [[-.11, -.46, .25], [0, -.36, .31], [.11, -.46, .25], [0, -.62, .24]], [0, -.48, .33], .04);
      gem(ENERGY, 0, -.48, .29, .04, .08, .03);
    });
    legs.push({ leg, side });
  }

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      const breath = Math.sin(time * (2.3 + rage * 1.3));
      const sway = Math.cos(time * 1.45);
      const hover = fallen ? -.46 : .18 + .09 * breath + .24 * rage + .16 * windup;

      body.position.y = approach(body.position.y, 1.24 + hover, 8, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.12 : stunned ? .46 : strike ? .34 : .12 - .22 * windup + .035 * breath, 10, dt);
      body.rotation.y = approach(body.rotation.y, .16 * sway + action.hit * action.side * .42, 10, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? .18 * Math.sin(time * 9) : .045 * sway, 9, dt);

      head.rotation.x = approach(head.rotation.x, fallen || stunned ? .54 : .05 + .22 * windup - .18 * rage - .03 * breath, 10, dt);
      head.rotation.y = approach(head.rotation.y, -.14 * sway + Math.sin(time * 1.1) * .12, 9, dt);
      halo.rotation.z += dt * (.52 + rage * 1.45 + windup * 2.2);

      // Fluid organic Fallen-Archdemon wing breathing & predatory flare!
      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.4 + rage * 2.0) + side * .25);
        const sweepY = fallen ? -.58 : .26 + .18 * beat + .46 * windup + .34 * rage - .44 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * sweepY, 9, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (.06 + .15 * beat + .26 * rage), 9, dt);
        wing.rotation.x = approach(wing.rotation.x, -.08 + .1 * beat + .18 * windup, 9, dt);
      }

      // True 2-joint articulated shoulder + elbow + wrist sword/scythe combat flow!
      for (const { shoulder, elbow, blade, side } of arms) {
        const lead = side === action.side;
        const rightScythe = side === -1;
        const restLift = rightScythe ? -.28 : -.46;
        const lift = fallen || stunned
          ? .42
          : restLift + .06 * breath - windup * (lead ? 1.95 : 1.15) - action.hit * (lead ? 1.35 : .62) - (strike ? .32 : 0);
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (.22 + .48 * windup - action.hit * (lead ? 1.05 : .52)), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (.24 + .14 * rage + .36 * windup + .05 * breath), 11, dt);
        // Elbow bends tightly on guard/windup and snaps open powerfully on strike!
        const elbowFlex = fallen ? -.15 : -(rightScythe ? .58 : .86) - .26 * windup + .52 * action.hit;
        elbow.rotation.x = approach(elbow.rotation.x, elbowFlex, 12, dt);
        blade.rotation.x = approach(blade.rotation.x, (rightScythe ? 1.05 : 1.38) + (strike ? .48 : -.26 * windup), 12, dt);
      }

      // Asymmetrical hovering predator leg posture (left knee tucked forward, right trailing gracefully!)
      for (const { leg, side } of legs) {
        const basePitch = side < 0 ? -.26 + .06 * breath : .22 - .05 * breath;
        leg.rotation.x = approach(leg.rotation.x, fallen ? -.45 : basePitch - .12 * rage + .08 * windup * side, 8, dt);
        leg.rotation.z = approach(leg.rotation.z, side * (.07 + .03 * rage), 8, dt);
      }
    }
  };
}
