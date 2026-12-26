import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';
import { approach } from './stance.js';

const OBSIDIAN = 0x0b0812;
const IRON = 0x1e1424;
const CRIMSON = 0x8c0c1f;
const SCARLET = 0xd91c34;
const GOLD = 0xdf8f24;
const EMBER = 0xff6229;

function demonHead(g) {
  const { loft, plate, pair, gem } = g;
  const { ribbon, ring } = regalia(g);
  // Sculpted Gothic Abyssal Demon Overlord cranium & jagged iron war-crown
  loft(OBSIDIAN, [[-.26, .15, .18, .05], [-.06, .28, .28], [.22, .26, .25], [.36, .14, .16]], 9);
  loft(IRON, [[-.22, .11, .12, .16], [-.1, .21, .16, .14], [.12, .23, .16, .11]], 8);
  pair(() => {
    // Towering twin curved devil horns sweeping outward & skyward!
    loft(OBSIDIAN, [
      [.14, .11, .11, .02, .19],
      [.38, .10, .09, -.06, .38],
      [.68, .072, .068, -.16, .54],
      [1.04, .024, .024, -.1, .42],
      [1.24, .004, .004, .02, .32]
    ], 7);
    ribbon(GOLD, [[.19, .24, .05, .024], [.44, .48, -.08, .034], [.72, .82, -.16, .02], [1.04, 1.12, -.06, .002]], EMBER);
    // Secondary swept demon crown horns
    loft(CRIMSON, [[.16, .06, .06, -.04, .26], [.38, .048, .044, -.16, .48], [.62, .005, .005, -.28, .62]], 6);
    // Heavy overhanging obsidian brow plates & blazing crimson slit eyes
    plate(OBSIDIAN, [[.01, .04, .28], [.24, .18, .18], [.34, .08, .1], [.03, -.02, .27]], [.16, .1, .29], .09);
    plate(GOLD, [[.02, .07, .29], [.23, .19, .2], [.18, .08, .25]], [.14, .12, .3]);
    plate(ENERGY, [[.03, -.01, .295], [.2, .05, .24], [.16, -.03, .26], [.04, -.05, .29]], [.11, .0, .31]);
    // Serrated iron jaw-mandibles & crimson war-tusks
    plate(IRON, [[.06, -.1, .27], [.24, -.04, .2], [.28, -.22, .12], [.1, -.24, .24]], [.17, -.13, .25], .08);
    loft(GOLD, [[-.23, .03, .03, .26, .14], [-.13, .022, .022, .31, .18], [-.02, .004, .004, .34, .21]], 5);
  });
  ring(GOLD, 0, .2, .25, .072, .014, 16);
  gem(ENERGY, 0, .2, .27, .038, .082, .03);
}

function overlordTorso(g) {
  const { loft, plate, pair, gem } = g;
  const { ring, studs } = regalia(g);
  // Massive broad-shouldered volcanic obsidian Gothic breastplate
  loft(OBSIDIAN, [[-.28, .28, .24], [.14, .42, .3], [.54, .66, .38], [.82, .72, .35], [.94, .32, .24]], 10);
  for (let i = 0; i < 4; i++) {
    const y = -.22 + i * .12;
    loft(i % 2 ? IRON : CRIMSON, [[y, .32 + i * .035, .25 + i * .02], [y + .09, .36 + i * .04, .28 + i * .02]], 8);
  }
  pair(() => {
    // Broad sculpted demon-king ribcage armor + blazing molten fissures
    plate(IRON, [[.04, .82, .36], [.58, .94, .18], [.74, .62, .14], [.44, .28, .24], [.14, .18, .32]], [.38, .58, .44], .18);
    plate(CRIMSON, [[.08, .78, .39], [.58, .92, .22], [.54, .62, .32], [.26, .48, .44]], [.32, .68, .44], .08);
    plate(GOLD, [[.1, .84, .41], [.62, .96, .24], [.36, .8, .44]], [.34, .86, .42]);
    for (let r = 0; r < 3; r++) {
      const ry = .46 - r * .15;
      plate(ENERGY, [[.2, ry, .43], [.52, ry + .07, .32], [.5, ry + .02, .33], [.2, ry - .04, .43]], [.36, ry + .02, .45]);
    }
    // Towering spiked gothic shoulder-cathedral pauldrons
    plate(OBSIDIAN, [[.38, .88, .12], [.88, 1.34, -.16], [1.06, .86, -.08], [.62, .66, .16]], [.72, .98, .08], .16);
    plate(GOLD, [[.48, .94, .14], [.88, 1.34, -.16], [.76, 1.0, .02]], [.72, 1.06, .04]);
    plate(ENERGY, [[.54, .96, .16], [.84, 1.24, -.12], [.72, .98, .04]], [.68, 1.02, .06]);
    // Armored armored fauld tassets hanging over abyssal legs
    plate(OBSIDIAN, [[.12, -.1, .34], [.46, -.04, .22], [.58, -.68, .14], [.22, -.76, .28]], [.34, -.36, .34], .11);
    plate(CRIMSON, [[.16, -.14, .36], [.42, -.1, .26], [.5, -.6, .2], [.24, -.66, .3]], [.32, -.36, .35], .05);
    plate(GOLD, [[.22, -.14, .37], [.38, -.12, .3], [.32, -.56, .32]], [.3, -.34, .36]);
  });
  // Beating crimson blood-eclipse furnace core in center chest
  ring(GOLD, 0, .52, .44, .23, .028, 28);
  studs(ENERGY, 0, .52, .455, .20, 12, .022);
  gem(OBSIDIAN, 0, .52, .46, .16, .2, .05);
  gem(ENERGY, 0, .52, .495, .098, .135, .05);
  gem(GOLD, 0, .06, .36, .15, .12, .04);
  gem(ENERGY, 0, .06, .4, .07, .06, .03);
}

function demonWing(g, side) {
  const { loft, plate } = g;
  const s = side;
  // Heavy skeletal obsidian wing-arm + jagged hooked wingtip talon + 4 torn crimson-veined demon membranes!
  loft(OBSIDIAN, [
    [0, .1, .09, -.05, 0],
    [.58, .09, .08, -.18, s * .64],
    [1.18, .075, .07, -.26, s * 1.44],
    [.72, .042, .04, -.16, s * 2.24],
    [.44, .008, .008, -.06, s * 2.52]
  ], 7);
  // Hooked golden elbow horn spur
  loft(GOLD, [[1.16, .05, .05, -.24, s * 1.42], [1.46, .03, .03, -.1, s * 1.56], [1.62, .005, .005, .02, s * 1.64]], 6);
  const ribs = [
    [[s * .62, .56, -.18], [s * 1.42, 1.16, -.26], [s * 1.18, -.52, -.34], [s * .28, -.32, -.16]],
    [[s * 1.42, 1.16, -.26], [s * 2.24, .72, -.16], [s * 1.92, -.76, -.36], [s * 1.18, -.52, -.34]],
    [[s * 2.24, .72, -.16], [s * 2.66, .32, -.04], [s * 2.38, -.68, -.28], [s * 1.92, -.76, -.36]]
  ];
  for (const [idx, quad] of ribs.entries()) {
    const cx = (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) * 0.25;
    const cy = (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) * 0.25;
    const cz = (quad[0][2] + quad[1][2] + quad[2][2] + quad[3][2]) * 0.25;
    plate(idx === 1 ? CRIMSON : OBSIDIAN, quad, [cx, cy, cz + .16], .045);
    // Glowing crimson plasma wing veins
    plate(ENERGY, [
      quad[0],
      [(quad[0][0] + quad[1][0]) * .5, (quad[0][1] + quad[1][1]) * .5, (quad[0][2] + quad[1][2]) * .5 + .03],
      [(quad[2][0] + quad[3][0]) * .5, (quad[2][1] + quad[3][1]) * .5, (quad[2][2] + quad[3][2]) * .5 + .03]
    ], [cx, cy, cz + .18]);
  }
}

function bloodGreatsword(g) {
  const { loft, plate, gem } = g;
  loft(IRON, [[-.56, .042, .042], [-.18, .052, .052], [0, .078, .07]], 7);
  // Horned demonic crossguard + blazing crimson core
  plate(GOLD, [[-.28, .02, .03], [0, .14, .06], [.28, .02, .03], [0, -.06, .04]], [0, .04, .12], .06);
  gem(ENERGY, 0, .04, .08, .068, .088, .04);
  // Colossal serrated obsidian & crimson-veined Abyssal Greatsword blade!
  plate(OBSIDIAN, [[-.15, .08, .02], [-.21, 1.05, .01], [0, 1.88, 0], [.21, 1.05, .01], [.15, .08, .02]], [0, .92, .12], .07);
  plate(CRIMSON, [[-.11, .16, .04], [-.14, 1.0, .03], [0, 1.72, .02], [.14, 1.0, .03], [.11, .16, .04]], [0, .9, .14], .03);
  plate(ENERGY, [[-.035, .14, .075], [-.045, 1.08, .055], [0, 1.8, .035], [.045, 1.08, .055], [.035, .14, .075]], [0, .94, .16]);
}

/**
 * 6th Final Boss: Huyết Đế (Abyssal Blood-Eclipse Demon Overlord).
 * Strictly <= 12 meshes, < 9000 triangles, RELIC = 1 compatible.
 */
export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createArmorMaterial(0xff2846);
  const body = joint(root, 'abyss-body', 0, 1.18, 0);
  const head = joint(body, 'abyss-crown', 0, 1.14, .08);
  const core = joint(body, 'abyss-heart', 0, .52, .48);

  armor(body, material, overlordTorso);
  armor(head, material, demonHead);

  // Floating Crimson Blood-Eclipse Crown Halo behind shoulders (1 mesh)
  const halo = joint(body, 'abyss-halo', 0, .92, -.44);
  armor(halo, material, g => {
    const { ring, studs } = regalia(g);
    ring(OBSIDIAN, 0, 0, -.04, 1.28, .085, 42);
    ring(GOLD, 0, 0, .02, 1.16, .038, 42);
    ring(ENERGY, 0, 0, .05, 1.02, .028, 42);
    studs(ENERGY, 0, 0, .06, 1.28, 12, .045);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = Math.sin(a), sy = Math.cos(a);
      g.plate(i % 2 ? CRIMSON : GOLD, [
        [sx * 1.18 - sy * .08, sy * 1.18 + sx * .08, 0],
        [sx * 1.68, sy * 1.68, .05],
        [sx * 1.18 + sy * .08, sy * 1.18 - sx * .08, 0]
      ], [sx * 1.38, sy * 1.38, .12], .04);
    }
  });

  // Two colossal articulated jagged Demon Wings (2 meshes)
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * .44, .74, -.26);
    armor(wing, material, g => demonWing(g, side));
    wings.push({ wing, side });
  }

  // Two massive armored Demon Arms wielding twin Serrated Blood-Greatswords (4 meshes: 2 arms + 2 blades)
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * .86, .74, .04);
    const blade = joint(shoulder, 'abyss-blade', side * .14, -.86, .24);
    armor(shoulder, material, g => {
      const { loft, plate, gem } = g;
      loft(OBSIDIAN, [[-.82, .16, .16], [-.38, .22, .22], [.08, .26, .25]], 8);
      plate(IRON, [[-.22, .02, .18], [.22, .02, .18], [.18, -.52, .16], [-.18, -.52, .16]], [0, -.24, .26], .1);
      plate(GOLD, [[-.18, -.48, .2], [.18, -.48, .2], [.14, -.84, .18], [-.14, -.84, .18]], [0, -.66, .26], .08);
      gem(ENERGY, side * .2, -.24, .14, .06, .16, .05);
    });
    armor(blade, material, bloodGreatsword);
    blade.rotation.set(1.22, 0, -side * .28);
    arms.push({ shoulder, blade, side });
  }

  // Armored Greave Legs planted firmly / hovering menacingly (2 meshes)
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(root, 'abyss-leg', side * .38, .92, -.02);
    armor(leg, material, g => {
      const { loft, plate, gem } = g;
      loft(OBSIDIAN, [[-.9, .18, .24], [-.44, .21, .21], [.06, .26, .25]], 8);
      plate(IRON, [[-.16, -.02, .22], [.16, -.02, .22], [.13, -.54, .2], [-.13, -.54, .2]], [0, -.28, .28], .08);
      plate(GOLD, [[-.14, -.44, .24], [0, -.32, .29], [.14, -.44, .24], [0, -.58, .24]], [0, -.44, .32], .05);
      gem(ENERGY, 0, -.44, .29, .05, .09, .03);
    });
    legs.push({ leg, side });
  }

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      const breath = Math.sin(time * (2.2 + rage * 1.4));
      const hover = fallen ? -.42 : .06 * breath + .22 * rage + .18 * windup;
      body.position.y = approach(body.position.y, 1.18 + hover, 9, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.08 : stunned ? .48 : strike ? .34 : .06 - .22 * windup, 11, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? .18 * Math.sin(time * 9) : .03 * breath, 9, dt);
      head.rotation.x = approach(head.rotation.x, fallen || stunned ? .52 : .08 + .26 * windup - .22 * rage, 10, dt);
      head.rotation.y = approach(head.rotation.y, Math.sin(time * 1.1) * .14, 9, dt);
      halo.rotation.z += dt * (.58 + rage * 1.4 + windup * 2.2);

      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.8 + rage * 2.4) + side * .2);
        const flap = fallen ? -.6 : -.18 + .16 * beat + .42 * windup + .32 * rage - .38 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * (.32 + flap), 10, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (.08 + .14 * beat + .28 * rage), 9, dt);
      }

      for (const { shoulder, blade, side } of arms) {
        const lead = side === action.side;
        const lift = fallen || stunned
          ? .42
          : -.24 - windup * (lead ? 2.15 : 1.35) - action.hit * (lead ? 1.55 : .82) - (strike ? .35 : 0);
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (.18 + .52 * windup - action.hit * (lead ? 1.1 : .55)), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (.24 + .18 * rage + .38 * windup), 11, dt);
        blade.rotation.x = approach(blade.rotation.x, 1.22 + (strike ? .52 : -.24 * windup), 12, dt);
      }

      for (const { leg, side } of legs) {
        leg.rotation.x = approach(leg.rotation.x, fallen ? -.45 : -.06 * rage + .04 * breath * side, 8, dt);
      }
    }
  };
}
