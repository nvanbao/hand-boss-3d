import * as THREE from 'three';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createAbyssPlateMaterial } from './abyssPlateMaterial.js';
import { regalia } from './regalia.js';
import { smoothMesh } from './smoothGeometry.js';
import { approach } from './stance.js';

const INK = 0x100c1c;
const BURGUNDY = 0x4e1022;
const CRIMSON = 0x99142c;
const IRON = 0x2c233a;
const GOLD = 0xe5a032;
const IVORY = 0xf0d6a4;
const RUBY = 0xd91834;

function bloodCrown(g) {
  const { loft, plate, pair, gem, disc } = g;
  const { ring, studs, ribbon } = regalia(g);
  // Regal horned Blood-Emperor crown helm (same crafted polish as Lôi Thần & Hư Vô Đế!)
  loft(INK, [[-.24, .16, .18, .08], [-.02, .25, .26], [.22, .27, .25], [.36, .14, .15]], 10);
  loft(BURGUNDY, [[-.2, .12, .14, .16], [-.08, .2, .17, .14], [.1, .22, .16, .11]], 8);
  pair(() => {
    // Outer hooked diadem and a second, shorter pair of inner prongs.
    ribbon(IRON, [[.15,.18,.04,.065],[.49,.3,-.18,.09],[.69,.56,-.25,.031],[.65,.71,-.23,.002]],IVORY);
    ribbon(RUBY, [[.21,.18,.1,.024],[.46,.27,-.08,.035],[.61,.5,-.17,.002]],GOLD);
    loft(INK, [[.14, .09, .08, .04, .18], [.38, .07, .065, -.05, .36], [.62, .04, .035, -.14, .48]], 7);
    loft(GOLD, [[.56, .048, .042, -.12, .45], [.84, .005, .005, -.18, .38]], 7);
    loft(GOLD, [[.42, .036, .034, -.06, .39], [.62, .004, .004, -.08, .54]], 6);
    // Sharp overhanging visor brow + blazing narrow ruby slit eyes!
    ribbon(GOLD, [[.015, .075, .29, .02], [.13, .125, .27, .042], [.28, .155, .17, .004]], IVORY);
    // Recessed eye socket framed by a silver lower eyelid.
    plate(INK, [[.01,.095,.319],[.235,.122,.24],[.155,-.05,.315],[.056,-.04,.34]], [.11,.035,.34]);
    plate(ENERGY, [[.032,.02,.346],[.213,.087,.269],[.148,-.014,.335]], [.115,.024,.364]);
    ribbon(IVORY, [[.075,-.035,.341,.003],[.16,-.02,.333,.012],[.243,.08,.246,.002]]);
    ribbon(GOLD, [[.035,.073,.345,.016],[.168,.119,.299,.03],[.34,.22,.115,.002]]);
    ribbon(IRON, [[.05,-.036,.346,.021],[.09,-.122,.31,.04],[.04,-.268,.262,.004]],IVORY);
    // Winged cheek-guards & flowing royal silver-crimson side tassels
    plate(IRON, [[.08, -.03, .28], [.28, .04, .17], [.22, -.18, .22]], [.19, -.05, .28], .055);
    ribbon(CRIMSON, [[.18, .22, -.06, .06], [.4, .28, -.18, .08], [.58, .14, -.3, .003]], GOLD);
    disc(GOLD, .24, -.1, .16, .04, .024);
  });
  ring(GOLD, 0, .21, .24, .075, .016, 18);
  gem(GOLD, 0, .21, .26, .075, .135, .04);
  gem(ENERGY, 0, .21, .295, .042, .084, .03);
  gem(BURGUNDY, 0, -.04, .29, .055, .085, .04);
}

function bloodCuirass(g) {
  const { loft, plate, pair, gem, disc } = g;
  const { ring, studs, ribbon } = regalia(g);
  // Broad majestic Gothic Blood-Emperor armored cuirass (matching Lôi Thần / Hư Vô Đế!).
  loft(INK, [[-.34, .31, .24], [.02, .37, .28], [.38, .55, .34], [.64, .46, .3], [.76, .2, .19]], 10);
  // Stacked gold-trimmed armored waist belt & royal fauld tassets
  for (let i = 0; i < 3; i++) {
    const y = -.58 + i * .15, w = .46 - i * .045;
    loft(i === 1 ? BURGUNDY : IRON, [[y, w, .29], [y + .14, w - .03, .26]], 10);
    loft(GOLD, [[y, w + .014, .3], [y + .032, w + .012, .295]], 10);
  }
  pair(() => {
    // Bold sculpted layered crimson-gold pectoral armor plates
    plate(BURGUNDY, [[.06, .62, .28], [.46, .68, .16], [.54, .38, .18], [.26, .18, .28]], [.31, .44, .38], .09);
    plate(GOLD, [[.08, .64, .3], [.46, .69, .19], [.3, .54, .34]], [.29, .6, .36], .04);
    for (let i = 0; i < 2; i++) {
      const y = .26 + i * .14;
      ribbon(i ? CRIMSON : BURGUNDY, [[.1, y, .34, .06], [.38, y + .06, .3, .08], [.58, y + .14, .12, .025]], GOLD);
    }
    // Tall imperial gothic shoulder mantle collar framing crown helm
    ribbon(INK, [[.18, .66, -.08, .08], [.42, .94, -.2, .14], [.52, 1.24, -.28, .003]], GOLD);
    ribbon(CRIMSON, [[.2, .7, -.05, .04], [.38, .96, -.16, .08], [.46, 1.2, -.24, .003]], GOLD);
    // Layered gothic gilded shoulder pauldrons with ruby studs (zero smooth egg tubes!)
    for (let j = 0; j < 3; j++) {
      const x = .52 + j * .075, y = .52 - j * .12;
      loft(j === 0 ? BURGUNDY : IRON, [[y - .11, .25, .26, 0, x], [y, .28, .29, 0, x], [y + .11, .2, .21, 0, x]], 8);
      loft(GOLD, [[y - .08, .27, .285, 0, x], [y - .045, .285, .295, 0, x]]);
      disc(GOLD, x + .08, y - .02, .28, .022, .016, 7);
    }
    // Layered crimson-gold front tabard & flowing royal cloak tails draping beside greaves!
    ribbon(BURGUNDY, [[.18, -.28, .3, .07], [.28, -.68, .3, .1], [.3, -1.04, .22, .004]], GOLD);
    ribbon(INK, [[.36, -.22, -.2, .11], [.54, -.72, -.34, .15], [.66, -1.24, -.44, .004]], CRIMSON);
  });
  // Ornate central Blood-Eclipse Sun Chest Reactor
  disc(GOLD, 0, .38, .34, .21, .055);
  studs(IVORY, 0, .38, .395, .175, 12, .016);
  disc(INK, 0, .38, .4, .145, .03);
  gem(ENERGY, 0, .38, .44, .092, .135, .045);
  // Central waist sash medallion
  gem(GOLD, 0, -.32, .32, .13, .16);
  gem(RUBY, 0, -.32, .35, .095, .115);
  gem(ENERGY, 0, -.32, .375, .045, .062);
}

function buildArchdemonWing(b, side) {
  const s = side;
  const wrist = new THREE.Vector3(s * 0.96, 0.9, -0.06);
  b.tube(
    [[0, 0, 0], [s * 0.36, 0.28, -0.14], [s * 0.68, 0.6, -0.1], wrist],
    [0.105, 0.084, 0.068, 0.064],
    { radialSegs: 8, tubularSegs: 12, colorFn: () => 0x15101d, energyFn: () => 0.02 }
  );
  b.tube(
    [wrist, [s * 1.06, 1.18, 0.08], [s * 1.2, 1.44, 0.02]],
    [0.052, 0.028, 0.004],
    { radialSegs: 7, tubularSegs: 8, colorFn: () => 0xc2862e, energyFn: () => 0.14 }
  );
  const tips = [
    [s * 2.15, 1.36, -0.22],
    [s * 2.02, 0.26, -0.34],
    [s * 1.66, -0.52, -0.42],
    [s * 1.06, -0.98, -0.44],
    [s * 0.32, -0.92, -0.34]
  ];
  const rays = tips.map(([x, y, z], i) => new THREE.QuadraticBezierCurve3(
    wrist,
    new THREE.Vector3(
      (x + wrist.x) * 0.5 + s * (i === 0 ? 0.14 : 0.08),
      (y + wrist.y) * 0.5 + (i === 0 ? 0.34 : 0.12),
      (z + wrist.z) * 0.5 + 0.08
    ),
    new THREE.Vector3(x, y, z)
  ));
  for (const [i, ray] of rays.entries()) {
    b.tube(ray.getPoints(5), [i === 0 ? 0.064 : 0.04, 0.032, 0.016, 0.003], {
      radialSegs: 6, tubularSegs: 11,
      colorFn: t => (t > 0.72 ? 0x6c0a1c : 0x1a1426),
      energyFn: () => 0.06
    });
  }
  b.sail(rays, {
    segU: 6, segV: 9, scallop: 0.2, camber: 0.1,
    colorBase: 0x16050e, colorEdge: 0x6e0a1c, energyValue: -1
  });
}

function bloodWeapon(g, isScythe) {
  const { loft, plate, gem } = g;
  const { ring, ribbon } = regalia(g);
  if (isScythe) {
    // Ornate Royal Blood-Moon Great-Scythe angled cleanly outward (-X) away from armor!
    loft(INK, [[-.68, .03, .03], [0, .038, .038], [1.26, .042, .042]], 7);
    loft(GOLD, [[-.88, .005, .005], [-.68, .048, .048], [-.56, .032, .032]], 6);
    ring(GOLD, 0, 1.18, 0, .085, .022, 14);
    gem(ENERGY, 0, 1.24, .055, .058, .095, .036);
    // Continuous cutting edge rather than a concave, self-crossing plate fan.
    ribbon(IRON, [[0,1.26,0,.1],[-.48,1.39,0,.15],[-.96,1.23,0,.135],[-1.29,.89,0,.083],[-1.46,.42,0,.002]], GOLD);
    ribbon(ENERGY, [[-.08,1.2,.055,.01],[-.48,1.29,.067,.028],[-.96,1.135,.064,.025],[-1.25,.843,.055,.019],[-1.46,.42,.02,.001]]);
    ribbon(BURGUNDY, [[0,1.2,0,.06],[.19,1.38,0,.08],[.25,1.66,0,.002]],IVORY);
  } else {
    // Royal Abyssal Executioner Greatsword with gilded crossguard
    // A downward, forearm-mounted executioner's blade.
    plate(GOLD,[[-.21,-.06,.18],[0,.035,.22],[.22,-.06,.18],[0,-.18,.19]],[0,-.07,.26],.04);
    ribbon(IRON,[[0,-.06,.19,.096],[.035,-.54,.23,.145],[.11,-1.13,.27,.094],[.03,-1.69,.32,.002]],IVORY);
    ribbon(ENERGY,[[0,-.12,.245,.012],[.038,-.56,.29,.038],[.102,-1.12,.31,.026],[.03,-1.67,.327,.001]]);
  }
}

/**
 * 6th Final Boss: Huyết Đế — Royal Crafted Blood-Emperor (matching Lôi Thần / Hư Vô Đế!).
 * - Rich engraved obsidian-burgundy-gold armor via armorGeometry + regalia + createArmorMaterial
 * - Smooth veined dark-leather Bat-Archdemon Wings (b.sail + abyssPlateMaterial)
 * - Unique Phase-2 transformation choreography: cocoons wings shut -> snaps wings & scythe wide open!
 * - Twelve meshes including the separate scythe pivot.
 */
export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createAbyssPlateMaterial();
  const body = joint(root, 'abyss-body', 0, 1.38, 0);
  const head = joint(body, 'abyss-crown', 0, .92, .12);
  const core = joint(body, 'abyss-heart', 0, .38, .44);

  armor(body, material, bloodCuirass); // mesh 1
  armor(head, material, bloodCrown);   // mesh 2

  // Smooth veined leather Bat-Archdemon wings (meshes 3 & 4)
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * .34, .58, -.26);
    smoothMesh(wing, material, b => buildArchdemonWing(b, side), 'abyss-wing-mesh');
    wings.push({ wing, side });
  }

  // The scythe pivots in the fist. The opposite blade is fixed to its gauntlet.
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * .64, .56, .04);
    const elbow = joint(shoulder, 'abyss-elbow', side * .1, -.46, .04);
    const blade = joint(elbow, 'abyss-blade', 0, -.46, .16);

    armor(shoulder, material, g => {
      const { loft, plate, gem } = g;
      loft(INK, [[-.46, .12, .12], [-.18, .15, .15], [.06, .17, .17]], 8);
      plate(BURGUNDY, [[-.12, 0, .14], [.12, 0, .14], [.1, -.4, .12], [-.1, -.4, .12]], [0, -.2, .2], .06);
      gem(GOLD, side * .12, -.2, .1, .045, .09, .035);
    });
    armor(side < 0 ? elbow : blade, material, g => {
      const { loft, plate, gem } = g;
      const offset = side < 0 ? 0 : .46;
      const z = side < 0 ? 0 : -.16;
      loft(IRON, [[offset-.46,.11,.11,z],[offset-.2,.14,.14,z],[offset+.04,.13,.13,z]], 8);
      plate(GOLD, [[-.11,offset-.08,z+.14],[.11,offset-.08,z+.14],[.09,offset-.42,z+.12],[-.09,offset-.42,z+.12]], [0,offset-.24,z+.21], .055);
      gem(ENERGY,0,offset-.24,z+.215,.032,.075,.025);
      if (side>0) {
        loft(BURGUNDY,[[-.12,.104,.114],[.055,.13,.126]],8);
        bloodWeapon(g, false);
      }
    });
    if (side<0) armor(blade, material, g => {
      g.loft(BURGUNDY,[[-.105,.098,.12],[.06,.119,.128]],8);
      for(let k=0;k<3;k++) g.gem(GOLD,0,-.07+.053*k,.112,.082,.026,.022);
      bloodWeapon(g, true);
    });
    arms.push({ shoulder, elbow, blade, side });
  }

  // Engraved armored gothic greaves with golden knee crests & sabatons (meshes 9 & 10)
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(body, 'abyss-leg', side * .26, -.38, 0);
    armor(leg, material, g => {
      const { loft, plate, gem } = g;
      loft(INK, [[-.52, .13, .14, .12], [-.24, .17, .18, .04], [.04, .19, .19, 0]], 8);
      loft(BURGUNDY, [[-1.02, .1, .14, -.04], [-.72, .125, .14, .06], [-.46, .14, .15, .12]], 8);
      loft(INK, [[-1.1,.148,.24,.076],[-1.02,.154,.265,.085],[-.915,.108,.145,-.04]],10);
      loft(GOLD, [[-1.105,.15,.25,.076],[-1.074,.156,.26,.078]],10);
      plate(IRON,[[-.135,-.52,.18],[.135,-.52,.18],[.089,-.94,.104],[0,-1.04,.344],[-.089,-.94,.104]],[0,-.73,.242],.05);
      regalia(g).ribbon(GOLD,[[0,-.53,.291,.03],[0,-.71,.25,.018],[0,-.94,.152,.004]]);
      plate(GOLD, [[-.11, -.44, .24], [0, -.32, .31], [.11, -.44, .24], [0, -.58, .22]], [0, -.44, .32], .045);
      gem(ENERGY, 0, -.44, .28, .038, .078, .03);
    });
    legs.push({ leg, side });
  }

  // Mesh 11: Ornate Regal Blood-Eclipse Wheel behind shoulders (matching Hư Vô Đế wheel craftsmanship!)
  const eclipse = joint(body, 'ascension-abyss', 0, .62, -.62);
  armor(eclipse, material, g => {
    const { ring, studs } = regalia(g);
    ring(INK, 0, 0, -.03, 1.18, .046, 36);
    ring(GOLD, 0, 0, .01, 1.12, .022, 36);
    ring(ENERGY, 0, 0, .025, 1.0, .018, 36);
    studs(IVORY, 0, 0, .04, 1.15, 16, .018);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      const p = (x, r) => [c * r - s * x, s * r + c * x, 0];
      g.plate(i % 2 ? GOLD : BURGUNDY, [p(-.06, 1.18), p(0, 1.56), p(.06, 1.18)], [c * 1.32, s * 1.32, .06], .025);
    }
  });
  eclipse.visible = false;

  function awaken(time, rage, windup, hit) {
    eclipse.visible = rage > 0.018;
    const sc = 0.28 + 0.8 * rage;
    eclipse.scale.set(sc * (1 + 0.06 * windup), sc * (1 + 0.03 * Math.sin(time * 3)), sc);
    eclipse.rotation.z = time * (0.42 + 0.85 * rage + 1.1 * windup);
    eclipse.rotation.x = 0.12 * windup - 0.16 * hit;
  }

  return {
    root,
    head,
    core,
    material,
    awaken,
    update({ time, dt, windup, rage, strike, fallen, stunned, action }) {
      material.uniforms.uTime.value = time;

      const breath = Math.sin(time * (2.3 + rage * 1.2));
      const sway = Math.cos(time * 1.4);
      const tf = action.transform || 0;
      // Unique Blood-Moon Apotheosis choreography: cocoons wings in early tf, then snaps wide open hovering higher!
      const cocoon = tf > 0 ? Math.sin(Math.min(1, tf * 2.0) * Math.PI) * (tf < 0.5 ? 1 : 0) : 0;
      const hover = fallen ? -.44 : .16 + .08 * breath + .24 * rage + .14 * windup + .36 * tf;

      body.position.y = approach(body.position.y, 1.34 + hover, 8, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.12 : stunned ? .44 : strike ? .32 : .08 - .2 * windup + .03 * breath - .18 * tf, 10, dt);
      body.rotation.y = approach(body.rotation.y, .12 * sway + action.hit * action.side * .42, 10, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? .18 * Math.sin(time * 9) : .035 * sway, 9, dt);

      head.rotation.x = approach(head.rotation.x, fallen || stunned ? .54 : .05 + .18 * windup - .16 * rage - .22 * tf, 10, dt);
      head.rotation.y = approach(head.rotation.y, -.1 * sway + Math.sin(time * 1.1) * .1, 9, dt);

      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.4 + rage * 1.6) + side * .18);
        const sweepY = fallen ? -.56 : cocoon > 0.1 ? -.62 * cocoon : .32 + .14 * beat + .36 * windup + .26 * rage + .28 * tf - .36 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * sweepY, 10, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (.04 + .12 * beat + .18 * rage + .22 * tf), 10, dt);
        wing.rotation.x = approach(wing.rotation.x, -.08 + .08 * beat + .14 * windup, 9, dt);
        wing.scale.setScalar(approach(wing.scale.x, 1 + .16 * rage + .12 * tf, 7, dt));
      }

      for (const { shoulder, elbow, blade, side } of arms) {
        const lead = side === action.side;
        const rightScythe = side === -1;
        if (rightScythe) {
          blade.rotation.x = approach(blade.rotation.x, .84 + .77*windup + 1.1*action.hit, 15, dt);
          blade.rotation.z = approach(blade.rotation.z, .74 + .32*tf - 1.23*action.hit, 14, dt);
          blade.rotation.y = approach(blade.rotation.y, -.18 + .68*windup - .87*action.hit, 14, dt);
        }
        const lift = fallen || stunned
          ? .42
          : (rightScythe ? -.18 : -.34) + .05 * breath - windup * (lead ? 1.8 : 1.05) - action.hit * (lead ? 1.25 : .55) - (strike ? .28 : 0) - tf * .42;
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (.18 + .42 * windup - action.hit * (lead ? .96 : .46) - .35 * tf), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (.3 + .12 * rage + .28 * windup + .45 * tf), 11, dt);
        elbow.rotation.x = approach(elbow.rotation.x, fallen ? -.15 : -(rightScythe ? .5 : .68) - .22 * windup + .52 * action.hit, 12, dt);
        elbow.rotation.z = approach(elbow.rotation.z, side * (.1 + .2 * action.hit), 11, dt);
      }

      for (const { leg, side } of legs) {
        const basePitch = side < 0 ? -.29 + .05 * breath : .26 - .04 * breath;
        leg.rotation.x = approach(leg.rotation.x, fallen ? -.45 : basePitch - .1 * rage, 8, dt);
        leg.rotation.z = approach(leg.rotation.z, side * (.07 + .03 * rage), 8, dt);
      }
    }
  };
}
