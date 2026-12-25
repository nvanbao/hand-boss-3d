import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';

const fur=0xe5efff, shadow=0x5972b9, ink=0x13224d, gold=0xffbc58, red=0xc23450;

export function createSkyFox(scene) {
  const root=joint(scene,'sky-fox');
  const mat=createArmorMaterial(0x3af4ff,.92);
  mat.uniforms.strength.value=1.93;
  const spine=joint(root,'fox-spine',0,1.38,0);
  armor(spine,mat,g=>{
    g.loft(shadow,[[-.54,.22,.74],[-.23,.53,1.28],[.22,.59,1.32],[.57,.35,1.06],[.64,.12,.51]],12);
    g.loft(fur,[[-.51,.19,.34,.88],[.13,.76,.6,.8],[.68,.56,.54,.89],[1,.27,.34,1.03]],10);
    g.loft(red,[[.48,.64,.63,.92],[.65,.66,.61,.91],[.73,.52,.56,.98]]);
    g.loft(gold,[[.48,.65,.65,.92],[.54,.68,.65,.92]]);
    g.pair(()=>{
      for(let i=0;i<4;i++) {
        const z=.82-i*.46;
        g.loft(i===0 ? gold : fur,[[.06,.1,.2,z,.48],[.4,.24,.41,z,.47],
          [.72,.12,.28,z-.23,.6],[.87,.008,.012,z-.51,.74]],6);
      }
      const {ribbon}=regalia(g);
      ribbon(red,[[.44,.6,.53,.12],[.85,.54,-.35,.143],[1.44,.93,-1.13,.125],[1.92,.58,-1.85,.01]],gold);
    });
  });
  const head=joint(spine,'fox-crown',0,.89,1.16);
  const source=joint(head,'fox-muzzle',0,-.1,1.02);
  armor(head,mat,g=>{
    g.loft(fur,[[-.46,.14,.34,.22],[-.19,.53,.58,.08],[.18,.66,.56],[.58,.4,.4,-.07],[.7,.12,.17]],10);
    g.loft(fur,[[-.38,.13,.16,.65],[-.21,.32,.49,.53],[.017,.18,.41,.38]]);
    g.loft(ink,[[-.23,.07,.05,.98],[-.1,.147,.12,.91],[-.06,.1,.08,.91]]);
    g.gem(gold,0,.34,.52,.14,.283,.11);
    g.gem(ENERGY,0,.34,.64,.07,.16);
    g.pair(()=>{
      g.loft(shadow,[[.19,.27,.27,-.1,.39],[.64,.232,.19,-.15,.55],[1.24,.006,.008,-.27,.79]],6);
      g.plate(gold,[[.36,.5,.083],[.73,1.09,-.13],[.695,.41,.01]],[.55,.66,.13]);
      g.plate(ink,[[.06,.07,.59],[.66,.27,.26],[.47,-.08,.44],[.23,-.1,.56]],[.3,.065,.64]);
      g.plate(ENERGY,[[.14,.036,.635],[.49,.14,.516],[.298,-.026,.66]],[.31,.06,.69]);
      g.plate(red,[[.26,-.134,.584],[.74,.01,.25],[.46,-.26,.45]],[.47,-.124,.54]);
      for(let i=0;i<3;i++) g.loft(fur,[[-.38+i*.12,.056,.11,.13,.34],
        [-.15+i*.16,.19,.24,.12,.54],[.14+i*.21,.009,.01,-.27,.94-i*.073]],6);
    });
  });
  const feet=[];
  for(const side of [-1,1]) for(const end of [-1,1]) {
    const leg=joint(spine,'fox-leg',side*.4,0,end*.87);
    armor(leg,mat,g=>{
      g.loft(ink,[[-1.26,.133,.15],[-.82,.164,.151,-.14*end],[-.57,.24,.24,-.15*end],[.12,.31,.35]]);
      g.loft(fur,[[-.83,.152,.15,-.14*end],[-.59,.243,.25,-.15*end],[.03,.34,.38],[.32,.2,.29]]);
      g.loft(gold,[[-1.13,.17,.17],[-1,.178,.212,-.04]]);
      g.loft(shadow,[[-1.37,.234,.32,.12],[-1.26,.231,.34,.12],[-1.13,.132,.16]]);
      for(const x of [-.137,0,.137]) g.loft(ENERGY,[[-1.371,.03,.13,.42,x],[-1.27,.064,.09,.32,x]],5);
    });
    feet.push({leg,side,end});
  }
  const tails=[];
  for(let i=-3;i<=3;i++){
    const tail=joint(spine,'comet-tail',i*.096,.16,-.89);
    armor(tail,mat,g=>{
      g.loft(shadow,[[0,.13,.14],[.52,.24,.23,-.46],[1.25,.32,.28,-.67],[1.81,.21,.16,-.58]],7);
      g.loft(fur,[[.63,.2,.17,-.55],[1.26,.355,.31,-.69],[1.83,.29,.26,-.57],[2.21,.143,.19,-.36],[2.58,.01,.01,-.1]],7);
      g.loft(gold,[[1.35,.36,.32,-.69],[1.49,.35,.33,-.66]],7);
      g.loft(ENERGY,[[1.85,.28,.264,-.57],[2.27,.12,.16,-.32],[2.72,.008,.008,-.15]],7);
    });
    tails.push({tail,i});
  }
  return {root,source,pose(t,hit,final,distance){
    const run=Math.sin(t*9.3);
    spine.position.z=Math.min(distance*.26,1.56)*hit;
    spine.position.y=1.41+Math.sin(t*5)*.051+hit*.39;
    spine.rotation.x=.18*hit-.08;
    spine.rotation.y=(1-Math.min(1,t/.86))*2.39+run*.14;
    head.rotation.set(-.09+.38*hit,-.22*run,.09*run);
    for(const {tail,i} of tails) {
      tail.rotation.z=-i*(.41+hit*.085)+.083*Math.sin(t*4+i);
      tail.rotation.x=-.52+.19*Math.sin(t*4.2+i*.61)+.23*hit;
      tail.scale.y=.91+.077*Math.abs(i)+.045*Math.sin(5*t+i);
    }
    for(const {leg,side,end} of feet) {
      leg.rotation.x=side*end*run*.23-hit*(end===1 ? 1.21 : -.63);
    }
    mat.uniforms.strength.value=1.45+hit*(final ? 1.34 : .6);
  }};
}
