import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';

const gold=0xffc05a, indigo=0x382379, black=0x130d38, lilac=0xb694ff, steel=0x6d57dd;

export function createThunderHawk(scene){
  const root=joint(scene,'thunder-hawk');
  const mat=createArmorMaterial(0x89deff,.96);
  const body=joint(root,'hawk-body');
  const head=joint(body,'eagle-crest',0,.49,.88);
  const source=joint(head,'thunder-beak',0,-.1,.95);
  armor(body,mat,g=>{
    g.loft(indigo,[[-.65,.13,.39,.27],[-.28,.51,.99],[.16,.64,1.21],[.48,.49,1.02],[.59,.13,.74]],12);
    g.loft(gold,[[.176,.6,.58,.68],[.32,.63,.57,.69],[.41,.52,.56,.71]]);
    g.pair(()=>{
      for(let i=0;i<3;i++){
        g.loft(i===0 ? steel : black,[[-.58+.105*i,.05,.04,.86,.11+i*.13],
          [-.1,.19,.4,.64,.19+i*.12],[.35,.128,.36,.6,.27+i*.11]],6);
        g.loft(gold,[[-1.03,.009,.01,.34,.32+i*.084],[-.86,.045,.086,.47,.32+i*.084],
          [-.72,.048,.1,.36,.32+i*.084],[-.51,.05,.073,.14,.37]],5);
      }
      const {ribbon}=regalia(g);
      for(let i=0;i<4;i++){
        const d=i*.33;
        ribbon(i===0 ? ENERGY : steel,[[.13,.07,-.47,.06],[.22+d*.49,.17,-1.33,.18],
          [.3+d,.52,-2.27+d*.68,.22],[.36+d*1.23,.9,-3.06+d,.005]],gold);
      }
    });
    g.gem(ENERGY,0,-.05,1.16,.14,.4,.11);
  });
  armor(head,mat,g=>{
    g.loft(0xdcdcff,[[-.42,.17,.29],[-.1,.455,.53,.13],[.35,.49,.45,.04],[.58,.25,.29]],10);
    g.loft(gold,[[-.29,.02,.02,.96],[.026,.16,.28,.76],[.24,.224,.29,.53],[.32,.053,.13,.53]]);
    g.pair(()=>{
      g.plate(black,[[.086,.23,.67],[.55,.38,.15],[.32,-.014,.47]],[.32,.17,.56]);
      g.plate(ENERGY,[[.16,.19,.65],[.43,.236,.443],[.31,.098,.582]],[.31,.19,.621]);
      for(let i=0;i<3;i++) g.loft(i===1 ? gold : steel,[[.13,.176,.184,.24,.19+i*.075],
        [.42,.163,.24,.02,.2+i*.12],[1.03-i*.21,.012,.02,-.72,.32+i*.24]],6);
    });
    g.gem(gold,0,.45,.477,.116,.193);
  });
  const wings=[];
  for (const side of [-1,1]) {
    const wing=joint(body,'storm-wing',side*.35,.18,0);
    const fan=joint(wing,'primary-feathers',side*1.33,.44,-.16);
    armor(wing,mat,g=>{
      const {ribbon}=regalia(g);
      for(let i=0;i<6;i++) {
        const x=i*.23;
        ribbon(i%2 ? indigo : steel,[[side*x,.39*x,.49,.14],[side*(x+.41),.32*x,-.19,.31],
          [side*(x+.43),.11*x,-1.14-x*.19,.15],[side*(x+.54),.32*x,-1.5,.001]],lilac);
      }
      ribbon(gold,[[0,.19,.45,.16],[side*.89,.59,.36,.13],[side*1.62,.69,.18,.016]],ENERGY);
    });
    armor(fan,mat,g=>{
      const {ribbon}=regalia(g);
      for(let i=0;i<8;i++){
        const a=1.05-i*.24, x=Math.cos(a), y=Math.sin(a), len=2.66-.078*i;
        const knot=(r,w,z)=>[side*x*r,y*r*.78+.09*r*r,z,w];
        ribbon(i%2 ? steel : indigo,[knot(0,.12,0),knot(.79,.28,-.184),knot(1.52,.25,-.23-i*.093),
          knot(len,.006,-.44-i*.22)],i%2 ? lilac : gold);
        ribbon(ENERGY,[knot(.42,.02,.08),knot(1.31,.059,-.05-i*.084),knot(len*.93,.002,-.38-i*.21)]);
      }
      g.disc(gold,0,0,.18,.325,.12);
      g.disc(ENERGY,0,0,.319,.168,.08);
    });
    wings.push({wing,fan,side});
  }
  return {root,source,pose(t,hit,final,distance){
    const beat=Math.sin(5.7*t), dive=hit*(final ? 1 : .44);
    body.position.set(0,2.47+.314*Math.cos(5.7*t)-dive*.77,dive*Math.min(3,distance*.54));
    body.rotation.set(.12+.52*dive,Math.max(0,1-t/.94)*2.6,.16*beat);
    head.rotation.x=-.09-.23*dive;
    for(const {wing,fan,side} of wings) {
      wing.rotation.z=side*(.47*beat-.28*dive);
      fan.rotation.z=side*(.34*Math.sin(5.7*t-.68)-.173);
      fan.rotation.y=side*(.16+.84*dive);
    }
    mat.uniforms.strength.value=1.69+1.24*hit;
  }};
}
