import { regalia } from './regalia.js';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const night = 0x101c48, blue = 0x1b659b, frost = 0x83dcff, ivory = 0xe1ffff;
export function createFrostSerpent(parent) {
  const root = joint(parent,'glacial-coil');
  const material = createArmorMaterial(0x55f5ff);
  const head = joint(root,'cobra-skull',0,2.01,.15);
  const jaw = joint(head,'fang-jaw',0,-.07,.05);
  armor(head,material,g=>{
    const {loft,plate,pair,gem}=g, {ribbon}=regalia(g);
    pair(()=>{
      ribbon(frost,[[.155,.035,.569,.03],[.326,-.077,.507,.022],[.488,-.14,.339,.018],
        [.665,-.096,.184,.013],[.75,.031,.065,.001]],ivory);
      for (let j=0;j<3;j++) {
        const x=.238+.061*j;
        loft(frost,[[.181,.048,.044,.132-j*.066,x],[.328,.037,.024,.055-j*.065,x+.078],
          [.39+j*.068,.001,.001,-.06-j*.14,x+.188]],5);
      }
    });
    loft(night,[[-.065,.236,.47,.18],[.097,.29,.425,.141],[.265,.19,.29,.056]],8);
    plate(blue,[[0,.32,-.2],[.22,.197,.25],[.13,.11,.605],[0,.08,.68],[-.13,.11,.605],[-.22,.197,.25]],
      [0,.26,.286],.068);
    pair(()=>{
      plate(ENERGY,[[.126,.01,.54],[.226,.14,.33],[.252,.027,.288]],[.235,.08,.426]);
      loft(ivory,[[-.32,.012,.012,.49,.143],[-.14,.039,.044,.562,.155],[-.023,.065,.061,.534,.155]],6);
      plate(frost,[[.128,.15,.172],[.35,.23,.054],[.45,.69,-.35],[.21,.359,-.116]],
        [.27,.34,.068],.052);
    });
    gem(ENERGY,0,.217,.42,.065,.127);
  });
  armor(jaw,material,({loft})=>{
    loft(blue,[[-.11,.131,.22,.26],[-.028,.213,.34,.24],[.009,.21,.34,.244]]);
    loft(0x6e347c,[[.01,.167,.33,.235],[.027,.163,.32,.233]]);
  });
  const fins = [-1,1].map(side=>{
    const fin = joint(head,'crystal-hood',side*.14,-.19,-.23);
    armor(fin,material,({plate})=>{
      for (let j=0;j<6;j++) {
        const a = .86-j*.411;
        const r = .81+Math.sin(j*.7)*.19;
        const tip = [side*Math.cos(a)*r,Math.sin(a)*r,-.16];
        const left = [side*.68*Math.cos(a-.28),.68*Math.sin(a-.28),-.1];
        const right = [side*.68*Math.cos(a+.28),.68*Math.sin(a+.28),-.1];
        plate(j%2 ? blue : frost,[[0,0,0],left,tip,right],[tip[0]*.67,tip[1]*.67,.06],.048);
        const x=tip[0], y=tip[1];
        plate(ivory,[[x*.83,y*.83,.046],[x*.64-side*.04,y*.64,.081],[x*.54,y*.54,.058],
          [x*.64+side*.04,y*.64,.081]],[x*.64,y*.64,.116]);
        plate(ENERGY,[[0,-.01,.04],[tip[0]*.83,tip[1]*.83,.04],[side*.12,.016,.048]],
          [tip[0]*.38,tip[1]*.38,.088]);
      }
    });
    return {fin,side};
  });
  // Interlocking scales, one shared segment geometry for the tail and spine.
  const link = armor(root,material,({loft,gem,plate})=>{
    loft(blue,[[-.18,.14,.14],[-.092,.255,.228],[.071,.269,.218],[.18,.149,.13]]);
    loft(frost,[[.042,.269,.222],[.078,.27,.227]]);
    gem(ivory,0,-.02,.218,.133,.14,.03);
    plate(frost,[[-.062,.07,-.18],[0,.26,-.399],[.062,.07,-.18],[0,-.13,-.18]],
      [0,.051,-.306],.03);
  });
  const spine = [link];
  for (let i=1;i<23;i++) {
    const next = link.clone();
    root.add(next);
    spine.push(next);
  }
  const core = joint(root,'frost-heart');
  armor(core,material,({gem})=>{
    gem(night,0,0,0,.143,.213);
    gem(ENERGY,0,0,.033,.085,.162,.058);
  });
  let lunge=0;
  return {root,head,core,material,
    update({time,dt,windup,rage,strike,fallen,stunned,action}) {
      lunge = approach(lunge,action.hit,strike ? 31 : 10,dt);
      const height = fallen ? .39 : stunned ? 1.42 : 2.04+.08*rage-.33*lunge+.047*Math.sin(time*2);
      const sway = Math.sin(time*1.9)*.24+action.side*(.39*windup-.34*lunge);
      head.position.set(sway,height,.13+1.06*lunge-.36*windup);
      head.rotation.y = -sway*.74;
      head.rotation.x = .081+.14*lunge;
      jaw.rotation.x = .19+.46*windup+.36*lunge;
      for (const {fin,side} of fins) {
        fin.rotation.y = side*(.56-.33*rage-.22*windup);
        fin.scale.setScalar(.84+.17*rage+.08*windup);
      }
      for (let i=0;i<spine.length;i++) {
        const piece = spine[i];
        if (i<10) {
          const t = i/10, curve = Math.sin(t*Math.PI);
          piece.position.set(t*sway+.32*curve*Math.sin(t*6+time),.2+(height-.2)*t,
            t*head.position.z-.23*curve);
          piece.scale.setScalar(1.12-.39*t);
        } else {
          const t = (i-10)/12, a = t*5.95;
          piece.position.set(.96*Math.sin(a)+.55*t,.19+.042*Math.cos(a*3+time),
            .55*(1-Math.cos(a))-.35*t+.14*Math.sin(time*2+a)*t);
          piece.scale.setScalar(1.28-t*t*1.02);
          piece.rotation.y = a;
        }
      }
      core.position.copy(spine[6].position);
      core.position.z += .232;
    }
  };
}
