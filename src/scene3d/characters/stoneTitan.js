import { regalia } from './regalia.js';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const basalt = 0x110e16, clay = 0x3b180e, ochre = 0xb85b1c, gold = 0xe8a838;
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
      // Blazing volcanic magma ribcage vents glowing through fractured obsidian armor
      for (let r=0;r<3;r++) {
        const ry = .14 - r*.16;
        plate(ENERGY,[[.22,ry,.48],[.54,ry+.06,.37],[.52,ry+.01,.38],[.22,ry-.04,.48]],[.38,ry+.02,.52]);
      }
      // Colossal towering jagged volcanic mountain-spire pauldrons & floating basalt monoliths behind shoulders!
      for (let i=0;i<3;i++) {
        const x=.49+.23*i, h=1.08-i*.15;
        loft(basalt,[[.1,.18,.24,-.16,x],[h,.14,.18,-.22,x]],5);
        loft(ochre,[[h,.16,.21,-.22,x],[h+.22,.01,.01,-.24,x]],5);
        loft(ENERGY,[[h-.12,.06,.07,-.14,x+.04],[h+.16,.01,.01,-.2,x+.04]],4);
      }
      // Floating obsidian volcanic monolith crown arcing behind back
      loft(basalt,[[.72,.14,.12,-.58,.78],[1.38,.17,.14,-.66,1.02],[1.72,.015,.015,-.7,1.12]],5);
      gem(ENERGY,.96,1.18,-.56,.06,.16,.04);
      loft(basalt,[[.12,.12,.1,-.64,1.18],[.68,.15,.12,-.72,1.38],[.96,.015,.015,-.74,1.44]],5);
      gem(ENERGY,1.32,.56,-.62,.05,.13,.04);
    });
    gem(gold,0,-.04,.53,.26,.34,.08);
    gem(basalt,0,-.04,.62,.195,.265);
    gem(ENERGY,0,-.04,.655,.118,.195,.07);
    gem(gold,0,-.46,.46,.16,.13,.05);
    gem(ENERGY,0,-.46,.52,.08,.07,.04);
  });
  armor(head,material,tools=>{
    const {loft,plate,pair,gem}=tools;
    const {ring,studs}=regalia(tools);
    // Menacing volcanic war-helm: deep obsidian brow visor + blazing magma eye-slits + jagged crown horns!
    loft(basalt,[[-.24,.23,.23],[.14,.38,.3],[.36,.31,.28]],6);
    ring(gold,0,.04,.34,.255,.016,24);
    studs(gold,0,.04,.345,.215,12,.015);
    pair(()=>{
      // Heavy furious angled brow armor overhanging the glowing magma visor
      plate(basalt,[[0,.12,.36],[.29,.26,.22],[.38,.12,.14],[.02,.04,.35]],[.18,.15,.36],.12);
      plate(ochre,[[.02,.15,.37],[.28,.28,.24],[.34,.18,.18]],[.17,.2,.35],.07);
      // Blazing fierce slanted magma eye-slit + molten cheek cracks
      plate(ENERGY,[[.035,.018,.375],[.22,.085,.285],[.17,-.018,.31],[.04,-.035,.365]],[.12,.022,.38]);
      plate(clay,[[.04,-.06,.34],[.28,-.01,.22],[.24,-.22,.22],[.02,-.24,.32]],[.16,-.11,.33],.09);
      // Swept jagged obsidian volcanic crown horns
      loft(basalt,[[.24,.11,.11,.02,.22],[.48,.075,.075,-.06,.36],[.74,.012,.014,-.14,.46]],6);
      loft(ENERGY,[[.32,.045,.045,-.02,.27],[.56,.024,.024,-.09,.39]],5);
      for(let i=0;i<3;i++) {
        const y=.03-i*.115;
        plate(ochre,[[.242,y,.24],[.39,y+.06,.12],[.33,y-.14,.19]],[.31,y-.02,.285],.068);
        gem(gold,.32,y,.28,.022,.036);
      }
      plate(ochre,[[0,.27,.28],[.25,.54,.06],[.42,.4,.01],[.3,.12,.24]],[.23,.31,.35],.15);
    });
    // Volcanic furnace mouth slit + forehead magma rune
    gem(ENERGY,0,.22,.335,.048,.095,.03);
    gem(gold,0,.22,.31,.095,.14,.04);
    gem(ENERGY,0,-.15,.345,.135,.028,.025);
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
        // Serrated glowing volcanic magma knuckle spikes on both gauntlets
        loft(basalt,[[-.58,.06,.07,.48,k*.19],[-.68,.012,.012,.68,k*.2]],5);
        gem(ENERGY,k*.19,-.54,.53,.035,.06,.03);
      }
      // Towering obsidian elbow magma crest
      loft(basalt,[[.42,.16,.18,-.22,side*.24],[.98,.12,.13,-.36,side*.46],[1.26,.015,.015,-.44,side*.56]],5);
      gem(ENERGY,side*.36,.84,-.26,.055,.15,.04);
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
      const bury=action.intro?.fold || 0, pound=action.intro?.impact || 0;
      const chestBeat = tf * Math.sin(time * 13);
      trunk.position.y = 1.31+.047*Math.sin(time*2.3)+.28*tf-.34*slam-(fallen ? .53 : 0);
      trunk.rotation.x = stunned ? .36 : .34*slam-.18*windup-.22*tf;
      trunk.rotation.z = chestBeat * 0.08;
      head.rotation.y = .19*Math.sin(time*1.32);
      for (const {boulder,side} of arms) {
        // Unique Phase-2: pounds chest furiously then slams both boulders into the floor!
        boulder.position.y = .94+.09*Math.sin(time*2.32+side)+windup*(side===action.side ? 1.17 : .78)+.42*tf-.24*slam+.49*bury-.5*pound;
        boulder.position.x = side*(1.03+.18*rage+.14*windup-.42*Math.max(0,chestBeat));
        boulder.position.z = .2+.6*pound+.96*slam-.24*windup+.55*Math.max(0,chestBeat);
        boulder.rotation.z = side*(.11+.54*windup+.2*rage+.38*tf);
        boulder.rotation.x = -.18-1.07*windup+.88*slam+.45*tf+.93*pound;
      }
    }
  };
}
