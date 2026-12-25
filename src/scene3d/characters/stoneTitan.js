import { regalia } from './regalia.js';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const basalt = 0x342932, clay = 0x995333, ochre = 0xe99d48, gold = 0xffdc82;
export function createStoneTitan(parent) {
  const root = joint(parent,'basalt-colossus');
  const material = createArmorMaterial(0xff8521);
  const trunk = joint(root,'floating-keystone',0,1.31);
  const head = joint(trunk,'sun-eye',0,.45,.27);
  const core = joint(trunk,'magma-heart',0,-.04,.53);

  armor(trunk,material,({loft,plate,pair,gem})=>{
    loft(basalt,[[-.67,.33,.34],[-.21,.61,.41],[.28,.83,.47],[.49,.68,.38]],6);
    for (let i=0;i<3;i++) {
      const y = -.68+i*.143, w = .38+i*.063;
      loft(i===2 ? ochre : clay,[[y,w,.36],[y+.115,w+.046,.4]],8);
      loft(ENERGY,[[y+.116,w,.35],[y+.128,w,.35]],8);
    }
    pair(()=>{
      plate(clay,[[.02,.29,.44],[.72,.39,.21],[.69,-.04,.28],[.23,-.33,.39]],
        [.46,.17,.55],.15);
      plate(ochre,[[.19,.31,.48],[.64,.35,.33],[.44,.16,.56]],[.49,.28,.56]);
      for (let i=0;i<3;i++) {
        const x=.49+.21*i, h=.91-i*.14;
        loft(basalt,[[.12,.16,.23,-.16,x],[h,.13,.17,-.2,x]],5);
        loft(ochre,[[h,.15,.2,-.2,x],[h+.16,.01,.01,-.2,x]],5);
      }
    });
    gem(gold,0,-.04,.53,.24,.31,.07);
    gem(basalt,0,-.04,.615,.187,.256);
    gem(ENERGY,0,-.04,.645,.101,.17,.06);
  });
  armor(head,material,tools=>{
    const {loft,disc,plate,pair,gem}=tools;
    const {ring,studs}=regalia(tools);
    // A recessed solar dial carved into the stone face.
    ring(gold,0,.04,.364,.246,.015,24);
    studs(gold,0,.04,.368,.207,12,.016);
    for (let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      gem(ENERGY,.159*Math.cos(a),.04+.159*Math.sin(a),.37,.012,.022);
    }
    pair(()=>{
      for(let i=0;i<3;i++) {
        const y=.04-i*.119;
        plate(ochre,[[.242,y,.24],[.376,y+.055,.13],[.32,y-.137,.194]],
          [.305,y-.019,.281],.064);
        gem(gold,.316,y,.279,.022,.035);
      }
    });
    loft(basalt,[[-.23,.22,.22],[.14,.36,.28],[.33,.29,.26]],6);
    disc(ochre,0,.04,.286,.248,.04,10);
    disc(basalt,0,.04,.332,.193,.03);
    disc(ENERGY,0,.04,.368,.122,.042);
    disc(gold,0,.04,.411,.061,.01);
    pair(()=>plate(ochre,[[0,.27,.28],[.23,.49,.08],[.38,.37,.02],[.29,.12,.24]],
      [.22,.29,.35],.14));
  });

  const arms = [-1,1].map(side=>{
    const boulder = joint(root,'stone-hammer',side*.96,1.08,.16);
    armor(boulder,material,({loft,gem,plate})=>{
      loft(clay,[[.24,.25,.26],[.55,.42,.42],[.82,.34,.32],[.95,.14,.17]],6);
      loft(ochre,[[.49,.43,.43],[.56,.43,.43]],6);
      gem(ENERGY,0,.68,.413,.12,.17);
      loft(basalt,[[-.73,.27,.27],[-.54,.45,.49],[.018,.43,.42],[.16,.22,.26]],6);
      for (const y of [-.57,-.035]) {
        loft(ochre,[[y,.48,.506],[y+.088,.485,.52]],6);
      }
      for (let k=-1;k<=1;k++) {
        loft(clay,[[-.75,.085,.14,.35,k*.2],[-.44,.105,.154,.36,k*.2]],5);
      }
      plate(ENERGY,[[-.22,-.06,.46],[-.065,-.3,.5],[.22,-.16,.46],[0,-.43,.5]],
        [-.04,-.33,.54]);
    });
    const boot = joint(root,'pillar-leg',side*.361,0);
    armor(boot,material,({loft,gem})=>{
      loft(basalt,[[0,.342,.415,.11],[.22,.339,.38,.09],[.63,.245,.26]],6);
      loft(ochre,[[.23,.33,.39,.07],[.29,.34,.4,.07]],6);
      gem(ENERGY,0,.43,.35,.09,.12);
    });
    return {boulder,side};
  });
  let slam=0;
  return {root,head,core,material,
    update({time,dt,windup,rage,strike,fallen,stunned,action}) {
      slam = approach(slam,action.hit,strike ? 28 : 12,dt);
      const tf = action.transform || 0;
      const chestBeat = tf * Math.sin(time * 13);
      trunk.position.y = 1.31+.047*Math.sin(time*2.3)+.28*tf-.34*slam-(fallen ? .53 : 0);
      trunk.rotation.x = stunned ? .36 : .34*slam-.18*windup-.22*tf;
      trunk.rotation.z = chestBeat * 0.08;
      head.rotation.y = .19*Math.sin(time*1.32);
      for (const {boulder,side} of arms) {
        // Unique Phase-2: pounds chest furiously then slams both boulders into the floor!
        boulder.position.y = .94+.09*Math.sin(time*2.32+side)+windup*(side===action.side ? 1.17 : .78)+.42*tf-.24*slam;
        boulder.position.x = side*(1.03+.18*rage+.14*windup-.42*Math.max(0,chestBeat));
        boulder.position.z = .2+.96*slam-.24*windup+.55*Math.max(0,chestBeat);
        boulder.rotation.z = side*(.11+.54*windup+.2*rage+.38*tf);
        boulder.rotation.x = -.18-1.07*windup+.88*slam+.45*tf;
      }
    }
  };
}
