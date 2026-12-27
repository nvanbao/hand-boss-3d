import * as THREE from 'three';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createAbyssPlateMaterial } from './abyssPlateMaterial.js';
import { regalia } from './regalia.js';
import { smoothMesh } from './smoothGeometry.js';
import { approach } from './stance.js';
import { bloodCrown, bloodCuirass, bloodShoulder, bloodGauntlet, crescentScythe, thornBlade } from './bloodRegalia.js';

const INK=0x171324, IRON=0x433954, GOLD=0xbb8445;
const BURGUNDY=0x67102c, IVORY=0xd8bbc0;

function buildArchdemonWing(b, side) {
  const s = side;
  const wrist = new THREE.Vector3(s * 0.84, 1.07, -0.06);
  b.tube(
    [[0, 0, 0], [s * 0.36, 0.28, -0.14], [s * 0.68, 0.6, -0.1], wrist],
    [0.105, 0.084, 0.068, 0.064],
    { radialSegs: 8, tubularSegs: 12, colorFn: () => 0x15101d, energyFn: () => 0.02 }
  );
  b.tube(
    [wrist, [s * 0.79, 1.34, 0.08], [s * 0.65, 1.55, 0.02]],
    [0.052, 0.028, 0.004],
    { radialSegs: 7, tubularSegs: 8, colorFn: () => 0xe1b59f, energyFn: () => 0.14 }
  );
  const tips = [
    [s * 2.24, 1.15, -0.22],
    [s * 2.16, -0.18, -0.34],
    [s * 1.76, -1.05, -0.42],
    [s * 1.16, -1.74, -0.44],
    [s * 0.32, -1.56, -0.34]
  ];
  const rays = tips.map(([x, y, z], i) => new THREE.QuadraticBezierCurve3(
    wrist,
    new THREE.Vector3(
      (x + wrist.x) * 0.5 + s * (i === 0 ? 0.14 : 0.08),
      (y + wrist.y) * 0.5 + (i === 0 ? 0.93 : 0.16),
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
    const tip=ray.getPoint(1);
    const hook=tip.clone().add(new THREE.Vector3(s*(i===0 ? .063 : -.087),-.228,.062));
    b.tube([ray.getPoint(.79),tip,hook],[.034,.046,.002],{
      radialSegs:7,tubularSegs:8,colorFn:()=>0xbbaabe,energyFn:t=>.18+.64*t
    });
  }
  b.sail(rays, {
    segU: 6, segV: 9, scallop: 0.29, camber: 0.1,
    colorBase: 0x700c2c, colorEdge: 0xb31940, energyValue: -1
  });
}

export function createAbyssOverlord(parent) {
  const root = joint(parent, 'abyss-overlord');
  const material = createAbyssPlateMaterial();
  const body = joint(root, 'abyss-body', 0, 1.38, 0);
  const head = joint(body, 'abyss-crown', 0, 1.013, .117);
  const core = joint(body, 'abyss-heart', 0, .319, .46);

  armor(body, material, bloodCuirass);
  armor(head, material, bloodCrown);

  // The hooked tips are part of the wing mesh.
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(body, 'abyss-wing', side * .34, .58, -.26);
    smoothMesh(wing, material, b => buildArchdemonWing(b, side), 'abyss-wing-mesh');
    wings.push({ wing, side });
  }

  // The scythe pivots in the fist. The opposite blade is fixed to its gauntlet.
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(body, 'abyss-arm', side * .653, .57, .04);
    const elbow = joint(shoulder, 'abyss-elbow', side * .1, -.517, .04);
    const blade = joint(elbow, 'abyss-blade', 0, -.46, .16);

    armor(shoulder, material, g => bloodShoulder(g, side));
    armor(elbow, material, g => {
      bloodGauntlet(g, side);
      if (side>0) thornBlade(g,blade.position);
    });
    if (side<0) armor(blade, material, crescentScythe);
    arms.push({ shoulder, elbow, blade, side });
  }

  // Long greaves and staggered feet keep the legs clear of the split robe.
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = joint(body, 'abyss-leg', side * .277, -.38, 0);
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
    leg.scale.set(1.08,1.16,1.08);
    legs.push({ leg, side });
  }

  // The eclipse opens behind the mantle in phase two.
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
      // Fold the wings around the body before rising into the second phase.
      const cocoon = tf > 0 ? Math.sin(Math.min(1, tf * 2.0) * Math.PI) * (tf < 0.5 ? 1 : 0) : 0;
      const hover = fallen ? -.44 : .16 + .08 * breath + .24 * rage + .14 * windup + .36 * tf;

      body.position.y = approach(body.position.y, 1.56 + hover, 8, dt);
      body.rotation.x = approach(body.rotation.x, fallen ? 1.12 : stunned ? .44 : strike ? .32 : .08 - .2 * windup + .03 * breath - .18 * tf, 10, dt);
      body.rotation.y = approach(body.rotation.y, .12 * sway + action.hit * action.side * .42, 10, dt);
      body.rotation.z = approach(body.rotation.z, stunned ? .18 * Math.sin(time * 9) : .035 * sway, 9, dt);

      head.rotation.x = approach(head.rotation.x, fallen || stunned ? .54 : .05 + .18 * windup - .16 * rage - .22 * tf, 10, dt);
      head.rotation.y = approach(head.rotation.y, -.1 * sway + Math.sin(time * 1.1) * .1, 9, dt);

      for (const { wing, side } of wings) {
        const beat = Math.sin(time * (2.4 + rage * 1.6) + side * .18);
        const sweepY = fallen ? -.56 : cocoon > 0.1 ? -.62 * cocoon : .21 + .148 * beat + .36 * windup + .26 * rage + .28 * tf - .36 * action.hit;
        wing.rotation.y = approach(wing.rotation.y, side * sweepY, 10, dt);
        wing.rotation.z = approach(wing.rotation.z, side * (.04 + .12 * beat + .18 * rage + .22 * tf), 10, dt);
        wing.rotation.x = approach(wing.rotation.x, -.08 + .08 * beat + .14 * windup, 9, dt);
        wing.scale.setScalar(approach(wing.scale.x, 1 + .16 * rage + .12 * tf, 7, dt));
      }

      for (const { shoulder, elbow, blade, side } of arms) {
        const lead = side === action.side;
        const rightScythe = side === -1;
        if (rightScythe) {
          blade.rotation.x = approach(blade.rotation.x, .719 + .77*windup + 1.1*action.hit, 15, dt);
          blade.rotation.z = approach(blade.rotation.z, .156 + .32*tf - 1.23*action.hit, 14, dt);
          blade.rotation.y = approach(blade.rotation.y, -.106 + .68*windup - .87*action.hit, 14, dt);
        }
        const lift = fallen || stunned
          ? .42
          : (rightScythe ? -.18 : -.34) + .05 * breath - windup * (lead ? 1.8 : 1.05) - action.hit * (lead ? 1.25 : .55) - (strike ? .28 : 0) - tf * .42;
        shoulder.rotation.x = approach(shoulder.rotation.x, lift, 12, dt);
        shoulder.rotation.y = approach(shoulder.rotation.y, side * (.18 + .42 * windup - action.hit * (lead ? .96 : .46) - .35 * tf), 12, dt);
        shoulder.rotation.z = approach(shoulder.rotation.z, side * (.415 + .12 * rage + .28 * windup + .45 * tf), 11, dt);
        elbow.rotation.x = approach(elbow.rotation.x, fallen ? -.15 : -(rightScythe ? .5 : .68) - .22 * windup + .52 * action.hit, 12, dt);
        elbow.rotation.z = approach(elbow.rotation.z, side * (.1 + .2 * action.hit), 11, dt);
      }

      for (const { leg, side } of legs) {
        const basePitch = side < 0 ? -.29 + .05 * breath : .26 - .04 * breath;
        leg.rotation.x = approach(leg.rotation.x, fallen ? -.45 : basePitch - .1 * rage, 8, dt);
        leg.rotation.z = approach(leg.rotation.z, side * (.188 + .03 * rage), 8, dt);
      }
    }
  };
}
