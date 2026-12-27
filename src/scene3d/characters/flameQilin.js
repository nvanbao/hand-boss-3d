import * as THREE from 'three';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { createSolarWingMaterial, solarWing } from './solarWings.js';
import { regalia } from './regalia.js';
import { createHaloMaterial, createSpiritAuraParticles } from './spiritMaterial.js';
import { addSpiritEyes } from './spiritEyes.js';

const INK = 0x160712;
const CRIMSON = 0x9c1222;
const SCARLET = 0xd92622;
const GOLD = 0xe8a432;
const IVORY = 0xfae4b8;
const IRON = 0x2c1b2e;

function samuraiTorso(g) {
  const { loft, plate, pair, gem, disc } = g;
  const { studs, ribbon } = regalia(g);
  // Heroic broad-shouldered Samurai Susanoo cuirass (matching Viêm Hoàng / Lôi Thần / Hư Vô Đế craft!).
  loft(INK, [[-.52, .48, .36], [.02, .46, .34], [.58, .72, .44], [.96, .66, .4], [1.14, .28, .25]], 10);
  // Stacked gold-rimmed Obi & flared Kusazuri samurai skirt anchoring directly into billowing spirit-cloud base!
  for (let i = 0; i < 4; i++) {
    const y = -.92 + i * .22, w = .88 - i * .12;
    loft(i === 3 ? GOLD : i % 2 ? CRIMSON : IRON, [[y, w, w * .68], [y + .2, w - .06, (w - .06) * .68]], 10);
    loft(GOLD, [[y, w + .018, w * .69], [y + .035, w + .015, w * .68]], 10);
  }
  pair(() => {
    // Bold raised Samurai chestplate flanks + glowing curved chakra ribs framing sternum window!
    plate(CRIMSON, [[.14, 1.0, .38], [.68, 1.06, .18], [.74, .48, .2], [.28, .22, .38]], [.42, .64, .48], .1);
    plate(GOLD, [[.16, 1.02, .41], [.68, 1.06, .22], [.46, .8, .44]], [.42, .92, .46], .04);
    for (let r = 0; r < 3; r++) {
      const y = .72 - r * .2;
      ribbon(ENERGY, [[.08, y, .46, .035], [.38, y + .04, .42, .042], [.58, y + .12, .22, .02]]);
    }
    // Tall iconic soaring Samurai armored collar behind head
    ribbon(INK, [[.22, 1.06, -.12, .12], [.52, 1.44, -.26, .18], [.66, 1.84, -.34, .004]], GOLD);
    ribbon(SCARLET, [[.26, 1.1, -.08, .06], [.48, 1.46, -.22, .1], [.56, 1.78, -.3, .004]], IVORY);
    // Pointed armored side-tasset panels overlapping flared skirt seamlessly!
    for (let j = 0; j < 2; j++) {
      const x = .34 + j * .26;
      plate(j ? IRON : CRIMSON, [[x - .12, -.16, .34 - j * .08], [x + .12, -.16, .34 - j * .08], [x + .24, -.94, .46 - j * .1], [x - .08, -.94, .46 - j * .1]], [x + .06, -.54, .44], .055);
      ribbon(GOLD, [[x, -.18, .38 - j * .08, .016], [x + .08, -.92, .48 - j * .1, .022]]);
    }
  });
  // Blazing Solar Magatama chest reactor emblem
  disc(GOLD, 0, .66, .46, .24, .06);
  studs(IVORY, 0, .66, .515, .2, 12, .018);
  disc(INK, 0, .66, .52, .165, .034);
  gem(ENERGY, 0, .66, .56, .1, .145, .048);
  // Central waist sash buckle & front gold-bordered banner plate
  gem(GOLD, 0, -.12, .42, .15, .16);
  gem(ENERGY, 0, -.12, .46, .06, .08);
  ribbon(INK, [[0, -.2, .43, .14], [0, -.68, .54, .22], [0, -1.04, .58, .004]], GOLD);
}

function kabutoHead(g) {
  const { loft, plate, pair, gem } = g;
  const { ring, ribbon } = regalia(g);
  // Regal Samurai Kabuto War-Helm + Tengu Menpo mask (matches spirit-irises eye sockets cleanly!)
  loft(INK, [[-.26, .22, .22, .04], [0, .33, .36], [.26, .35, .36], [.44, .18, .2]], 12);
  loft(CRIMSON, [[-.22, .18, .18, .16], [-.06, .24, .2, .15], [.12, .26, .2, .12]], 10);
  // Sculpted Tengu long nose crest (below eyes!)
  loft(GOLD, [[-.14, .018, .022, .56], [-.06, .052, .058, .44], [.02, .072, .072, .3]], 7);
  pair(() => {
    // Tall sweeping golden crescent Kuwagata samurai horns!
    loft(GOLD, [[.24, .082, .07, .12, .18], [.54, .068, .055, -.02, .42], [.88, .04, .032, -.12, .62], [1.14, .006, .006, -.06, .5]], 7);
    // Sharp overhanging visor brow ABOVE eye level (y >= 0.2)!
    ribbon(GOLD, [[.04, .22, .38, .028], [.22, .28, .34, .052], [.46, .32, .1, .006]], IVORY);
    // Wide armored Fukigaeshi cheek-wing plates (kept behind z=0.06 so profile eye ray stays clean!)
    plate(IRON, [[.3, .22, .04], [.58, .06, -.16], [.54, -.24, -.28], [.26, -.14, -.06]], [.44, .0, -.12], .05);
    ribbon(GOLD, [[.32, .22, .05, .018], [.58, .06, -.15, .028], [.52, -.22, -.26, .004]], IVORY);
    // Flowing jagged crimson flame hair plumes trailing far behind helm
    for (let i = 0; i < 3; i++) {
      const y = .32 - i * .16;
      ribbon(i % 2 ? GOLD : SCARLET, [[.16, y, -.18, .09], [.38, y + .12, -.52, .12], [.54, y - .06, -.96, .004]], IVORY);
    }
  });
  ring(GOLD, 0, .34, .36, .075, .016, 18);
  gem(ENERGY, 0, .34, .39, .048, .082, .03);
  loft(GOLD, [[.34, .065, .05, .24], [.68, .042, .034, .18], [.98, .005, .005, .08]], 6);
}

// Viêm Thần carries the same rising sun crest as Viêm Hoàng.
export function createFlameQilin(scene) {
  const root = joint(scene, 'flame-ashura');
  const armorMat = createArmorMaterial(0xff4218);
  armorMat.defines.RELIC = 1;
  armorMat.uniforms.uMotion = { value: 0 };
  const wingMat = createSolarWingMaterial(armorMat.uniforms.uTime, armorMat.uniforms.uMotion);
  const haloMat = createHaloMaterial(0xff7824, 0.48);

  // A floating, staggered stance keeps the greaves visible below the coat.
  const greaves = [-1,1].map(side => {
    const leg=joint(root,'solar-greave',side*.39,1.33,side*.18);
    armor(leg,armorMat,g => {
      const {loft,gem,plate}=g;
      const {ribbon}=regalia(g);
      loft(IRON,[[-.97,.145,.15,-.07],[-.56,.19,.2,.13],[-.31,.215,.22,.13],[.08,.236,.22]],10);
      loft(INK,[[-1.17,.17,.31,.04],[-1.07,.185,.34,.055],[-.91,.14,.17,-.06]],10);
      loft(GOLD,[[-1.17,.18,.327,.04],[-1.126,.186,.34,.046]],10);
      plate(CRIMSON,[[-.19,-.5,.26],[0,-.39,.32],[.19,-.5,.26],[.11,-.94,.09],[-.11,-.94,.09]],[0,-.63,.34],.06);
      gem(GOLD,0,-.49,.34,.12,.155,.034);
      gem(ENERGY,0,-.49,.37,.051,.078,.025);
      ribbon(GOLD,[[0,-.65,.338,.027],[0,-.9,.16,.018],[0,-1.06,.39,.004]]);
    });
    return leg;
  });
  const vortex = joint(root,'ashura-vortex',0,.12,0);
  armor(vortex,armorMat,g => {
    // Thin rising trails drawn in the horizontal plane. Keep the front open.
    for(let i=0;i<5;i++){
      const point=(t,offset)=>{
        const a=i*2*Math.PI/5+t*1.83, r=.66+.63*t+offset;
        return [r*Math.cos(a),.026+.76*t*t,r*Math.sin(a)];
      };
      for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12, w=t=>.078*Math.sin(t*Math.PI);
        g.plate(i%2 ? GOLD : ENERGY,[point(a,.002),point(a,-w(a)),point(b,-w(b)),point(b,.002)],point((a+b)/2,-.018));
      }
    }
  });

  const torso = joint(root, 'ashura-torso', 0, 1.82, 0);
  const ribcage = joint(torso, 'susanoo-ribcage', 0, .66, .59);
  armor(ribcage, armorMat, g => {
    for (let i=0;i<8;i++) {
      const angle=i*Math.PI/4;
      const pt=(r,offset,z)=>[Math.cos(angle+offset)*r,Math.sin(angle+offset)*r,z];
      g.plate(i%2 ? IVORY : GOLD,[pt(.13,-.15,0),pt(.27,.07,0),pt(.13,.15,0)],pt(.18,0,.03));
    }
  });
  armor(torso, armorMat, samuraiTorso);

  // 2. Ornate Samurai Kabuto Helm & Fierce Susanoo Eyes ('spirit-irises')
  const head = joint(torso, 'qilin-crown', 0, 1.38, .12);
  armor(head, armorMat, kabutoHead);
  addSpiritEyes(head, armorMat, true, 'susanoo');

  // Two independently articulated solar fans.
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = joint(torso, 'susanoo-wing', side * .46, .96, -.42);
    solarWing(wing, wingMat, side);
    wings.push({ wing, side });
  }

  // 4. Twin 2-Joint Articulated Samurai Arms with Layered Gold-Rimmed "Sode" Pauldrons!
  const arms = [];
  let magatamaRing = null;
  for (const side of [-1, 1]) {
    const shoulder = joint(torso, 'ashura-shoulder', side * .98, .92, .08);
    const elbow = joint(shoulder, 'ashura-elbow', side * .12, -.62, .06);
    const hand = joint(elbow, 'ashura-hand', 0, -.58, .18);

    armor(shoulder, armorMat, g => {
      const { loft, plate, disc } = g;
      loft(INK, [[-.58, .16, .16], [-.24, .2, .2], [.08, .22, .22]], 8);
      // Iconic 3-Tier Curved Layered Samurai "Sode" Shoulder Armor wrapping tightly around shoulder!
      for (let j = 0; j < 3; j++) {
        const y = .14 - j * .19, x = side * (.12 + j * .06);
        loft(j === 0 ? CRIMSON : IRON, [[y - .13, .28, .3, 0, x], [y, .32, .34, 0, x], [y + .11, .24, .26, 0, x]], 8);
        loft(GOLD, [[y - .1, .3, .32, 0, x], [y - .06, .325, .34, 0, x]]);
        disc(GOLD, x + side * .12, y - .02, .3, .026, .018, 7);
      }
      plate(GOLD, [[side * .04, .18, .24], [side * .34, .08, .2], [side * .28, -.28, .18], [side * .04, -.2, .22]], [side * .18, -.05, .28], .04);
    });

    armor(elbow, armorMat, g => {
      const { loft, plate, gem } = g;
      loft(IRON, [[-.56, .15, .15], [-.26, .19, .19], [.06, .17, .17]], 8);
      plate(CRIMSON, [[-.14, -.06, .18], [.14, -.06, .18], [.12, -.5, .16], [-.12, -.5, .16]], [0, -.28, .25], .06);
      gem(GOLD, 0, -.28, .24, .06, .14, .035);
      // Ornate Royal Hexagonal Yata Aegis Shield on Left Forearm!
      if (side === -1) {
        plate(INK, [[-.26, -.02, .12], [-.38, -.32, .12], [-.26, -.64, .12], [-.22, -.64, -.16], [-.34, -.32, -.16], [-.22, -.02, -.16]], [-.32, -.32, .16], .04);
        gem(GOLD, -.32, -.32, .16, .08, .22, .05);
        gem(ENERGY, -.34, -.32, .2, .045, .13, .035);
      }
    });

    if (side === 1) {
      // Solar blade with a swept guard.
      armor(hand, armorMat, g => {
        const { loft, plate, gem } = g;
        const { ring } = regalia(g);
        loft(INK, [[-.58, .048, .048], [.08, .056, .056]], 8);
        g.pair(() => regalia(g).ribbon(GOLD,[[0,.09,0,.06],[.23,.16,.01,.055],[.37,.36,.015,.002]],IVORY));
        loft(IRON,[[-.14,.105,.11],[.04,.115,.115]],8);
        for(let i=0;i<3;i++) gem(GOLD,0,-.11+.058*i,.104,.074,.027,.022);
        ring(GOLD, 0, .1, 0, .18, .028, 16);
        gem(ENERGY, 0, .12, .05, .07, .09, .04);
        // Wide broad flat blade visible clearly from BOTH front AND side views!
        plate(INK, [[-.14, .14, .01], [-.2, 1.56, .02], [-.06, 2.52, .01], [.14, 1.56, .02], [.14, .14, .01]], [-.02, 1.24, .085], .045);
        plate(ENERGY, [[.02, .22, .05], [.08, 1.54, .055], [-.04, 2.46, .03], [.16, 1.54, .045], [.12, .22, .04]], [.08, 1.26, .075]);
      });
      hand.rotation.set(0.76, -0.58, -0.46);
    } else {
      // LEFT HAND: Ornate Golden 3-Magatama Yasaka Ring
      magatamaRing = joint(hand, 'susanoo-yasaka-magatama', 0, -.02, .36);
      armor(magatamaRing, armorMat, g => {
        const { gem } = g;
        const { ring, ribbon } = regalia(g);
        ring(GOLD, 0, 0, 0, .34, .026, 28);
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          const bx = Math.cos(a) * .34, by = Math.sin(a) * .34;
          const tx = -Math.sin(a), ty = Math.cos(a);
          gem(ENERGY, bx, by, .02, .09, .09, .05);
          ribbon(SCARLET, [[bx, by, .02, .06], [bx + tx * .14, by + ty * .14, .02, .042], [bx + tx * .26, by + ty * .26, .02, .004]], ENERGY);
        }
      });
    }

    if (side === -1) armor(hand,armorMat,g => {
      g.loft(IRON,[[-.15,.094,.12,.05],[.03,.12,.13,.06]],8);
      g.gem(GOLD,0,-.08,.175,.076,.08,.042);
    });
    arms.push({ shoulder, elbow, hand, side });
  }

  // 5. Spinning Solar Susanoo Halo & Rising Ember Sparks
  const halo = joint(torso, 'flame-halo', 0, 1.02, -.74);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(1.56, .036, 10, 52), haloMat));
  armor(halo, armorMat, g => {
    const { ribbon } = regalia(g);
    for (let k=0;k<16;k++) {
      const a=k*Math.PI/8;
      const ray=(r,b,w)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,0,w];
      ribbon(k%2 ? GOLD : CRIMSON, [ray(1.38,0,.008),ray(1.56,.06,.072),ray(k%2 ? 1.78 : 2.02,.18,.003)], IVORY);
    }
  });
  const aura = createSpiritAuraParticles(torso, 0xff4218, 0xffc857, 56);

  function pose(t, pounce = 0, burst = false, reach = 0, claw = 0, mode = 'idle') {
    const surge = Math.max(0, Math.min(1, pounce));
    const motion = Math.max(mode === 'idle' ? 0.25 : 0.9, surge, burst ? 1.0 : 0);
    armorMat.uniforms.uTime.value = t;
    armorMat.uniforms.uMotion.value = motion;
    armorMat.uniforms.strength.value = 1.5 + (burst ? 0.52 : 0.24 * surge);
    armorMat.uniforms.awakening.value = burst || mode === 'art3' || mode === 'combo2' ? 0.85 : 0.22;
    haloMat.uniforms.uTime.value = t;
    haloMat.uniforms.opacity.value = burst ? 0.72 : 0.48;
    aura.update(t, burst ? 1.0 : 0.35 + surge * 0.45);
    ribcage.rotation.z = -.32*t - surge*.47;
    ribcage.scale.setScalar(.94 + .14*surge + .045*Math.sin(t*3.2));

    const breathe = Math.sin(t * 2.5);
    const isSlash1 = mode === 'combo0' || mode === 'attack';
    const isCross2 = mode === 'combo1';
    const isSlam3 = mode === 'combo2' || mode === 'art3';
    const isArt1 = mode === 'art1';
    const isArt2 = mode === 'art2';
    const isRoar = mode === 'roar';

    torso.position.y = 1.82 + breathe * 0.06 + (isSlam3 ? surge * 0.22 : isRoar ? surge * 0.18 : 0);
    vortex.rotation.y = t * 1.1 + surge*.74;
    greaves.forEach((leg,i)=>{
      const side=i ? 1 : -1;
      leg.position.y=torso.position.y-.49;
      leg.rotation.x=.09 - side*(.17+.11*surge) + .044*breathe;
      leg.rotation.z=side*(.1+.065*surge);
    });
    halo.rotation.z = t * .16 + surge*.16;
    if (magatamaRing) {
      magatamaRing.rotation.z = -t * 1.8;
      magatamaRing.rotation.x = 1.12 - .46*surge;
    }

    torso.rotation.x = isSlam3 ? -0.14 + surge * 0.34 : isSlash1 ? 0.08 + surge * 0.18 : 0.04 + breathe * 0.025;
    torso.rotation.y = isSlash1 ? -0.26 + surge * 0.62 : isCross2 ? 0.26 - surge * 0.58 : Math.sin(t * 1.15) * 0.05 + claw * 0.12;
    torso.rotation.z = Math.sin(t * 1.35) * 0.02;

    head.rotation.x = isRoar ? -0.2 * surge : -0.02 + breathe * 0.02;
    head.rotation.y = -torso.rotation.y * 0.4;

    for (const { wing, side } of wings) {
      const beat = Math.sin(t * 2.4 + side * 0.22);
      wing.rotation.y = side * (0.3 + 0.1 * beat + (isRoar || isSlam3 || burst ? surge * 0.3 : surge * 0.14));
      wing.rotation.z = side * (0.04 + 0.07 * beat + (isSlam3 ? surge * 0.18 : 0));
      wing.rotation.x = -0.06 + 0.05 * beat;
    }

    for (const { shoulder, elbow, hand, side } of arms) {
      const isSword = side === 1;
      let sx = isSword ? -0.34 : -0.44;
      let sy = side * 0.24;
      let sz = side * (0.26 + 0.03 * breathe);
      let ex = isSword ? -0.58 : -0.82;

      if (isSlash1 && isSword) {
        sx = -1.16 + surge * 1.54;
        sy = 0.54 - surge * 1.06;
        sz = 0.48 - surge * 0.3;
        ex = -0.72 + surge * 0.46;
      } else if (isCross2) {
        sx = isSword ? -0.64 + surge * 1.0 : -0.96 + surge * 0.58;
        sy = side * (0.42 - surge * 0.84);
        ex = -0.48 + surge * 0.34;
      } else if (isSlam3 || isArt1 || isArt2) {
        sx = isSword ? -1.56 + surge * 1.8 : -1.24 + surge * 0.46;
        sy = side * (0.16 + (isArt2 ? 0.3 * surge : 0));
        sz = side * (0.36 + (isRoar ? 0.28 : 0));
        ex = -0.78 + surge * 0.54;
      } else if (isRoar) {
        sx = -1.04 * surge;
        sz = side * (0.32 + 0.5 * surge);
        ex = -0.38;
      } else if (surge > 0.05) {
        sx = (isSword ? -0.88 : -0.82) + surge * 1.1;
        ex = -0.64 + surge * 0.38;
      }

      shoulder.rotation.set(sx, sy, sz);
      elbow.rotation.x = ex;
      if (isSword) {
        const sweep = isCross2 ? -surge : isSlash1 ? surge : 0;
        hand.rotation.set(1.06 + (isSlam3 ? surge * .82 : surge*.44), -.47 + .68*sweep, -.69 + .98*sweep);
      }
    }
    if (motion > 0) void reach;
  }

  return {
    root,
    head,
    source: head,
    strikes: [arms[1].hand, arms[0].hand],
    pose
  };
}
