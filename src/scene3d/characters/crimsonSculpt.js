import { sculptSanctum } from './innerFlame.js';

// The figure is made of curved cloth and armour panels. Negative energy
// selects fine gold borders in the fire shader, positive values light the edge.
const INK=0x370e12, WINE=0x8a2213, RED=0xc33c15, SUN=0xf77119;
const PI=Math.PI;
function line(b,points,radii,color=SUN,heat=.92,n=10){
  b.tube(points,radii,{colorFn:()=>color,energyFn:()=>heat,radialSegs:6,tubularSegs:n});
}

export function flameCrown(b){
  b.orb(0,.05,-.014,.309,.371,.296,INK);
  b.orb(0,-.118,.107,.231,.239,.197,WINE);
  for(const s of [-1,1]){
    // Arched eye sockets sit below the swept brow.
    b.orb(s*.146,.058,.259,.138,.127,.083,INK);
    b.patch(10,8,(u,v)=>[
      s*(.012+.31*u-.027*v),.132+.155*u*u+.19*v,.382-.273*u*u-.054*v
    ],RED,-1);
    b.patch(8,9,(u,v)=>[
      s*(.164+.143*u-.09*v),.002+.198*u-v*(.347+.26*u),.314-.27*u-.011*v
    ],WINE,-1);
    // Faceted beak tapers out from the bridge of the mask.
    b.patch(6,9,(u,v)=>[
      s*u*(.054+.054*Math.sin(PI*v)-.023*v),.061-v*.382-.076*u,
      .391+.104*Math.sin(v*PI*.79)-.116*u
    ],RED,-1);
    for(let i=0;i<3;i++){
      const x=s*(.025+i*.032);
      line(b,[[x,-.115,.441-.035*i],[x,-.227,.458-.035*i],[x*.68,-.322,.428-.035*i]],
        [.006,.011,.003],INK,0,5);
    }
    for(let i=0;i<4;i++){
      const x=.18+i*.042, y=.16-.086*i;
      b.patch(5,10,(u,t)=>[
        s*(x+.16*t+(u-.5)*.194*(1-t*t)),y-.078*u-.055*Math.sin(t*PI)+.29*t*t,
        .129-.128*i-.585*t
      ],i%2 ? WINE : RED,-1);
    }
  }
  // Flame-shaped crest, with an irregular skyline and a second row behind it.
  for(let i=-5;i<=5;i++){
    const f=i/5, h=.83-.33*Math.abs(f)+.091*Math.sin(i*4);
    b.patch(7,15,(u,v)=>{
      const bend=.086*Math.sin(v*7+i*2)*v+f*.12*v;
      const w=.148*(1-v*v);
      return [f*(.241+.24*v)+bend+(2*u-1)*w,
        .156+.074*f*f+h*v,.361-.29*f*f-.155*(i%2===0?0:1)-.375*v+.045*Math.sin(PI*u)];
    },i%2 ? WINE : RED,-6);
  }
  for(const s of [-1,1]){
    b.patch(3,3,(u,v)=>[s*.076*u,.115+.157*v+(.074-.148*v)*u,.397-.018*u-.026*v],SUN,-1);
  }
}

export function flameChest(b){
  // Wrap tunic with overlapping lapels.
  const torso=(angle,t,extra=0)=>{
    const width=.401+.34*Math.sin(t*1.89)-.31*t**9;
    const depth=.282+.137*Math.sin(PI*t)-.066*t**6;
    return [(width+extra)*Math.sin(angle),t*1.22,(depth+extra)*Math.cos(angle)];
  };
  b.patch(38,16,(u,v)=>torso(.688+(2*PI-1.376)*u,v),RED);
  sculptSanctum(b);
  b.orb(0,1.184,0,.225,.264,.207,WINE);
  for(const s of [1,-1]){
    b.patch(8,16,(u,t)=>torso(s*(.76-.41*t**4+(u-.5)*.395),t,.053),WINE,-1);
    b.patch(7,14,(u,t)=>torso(s*(.696+.91*u+.22*t),.035+.476*t,.014),WINE,-2);
  }
  // Pleats flare backwards in flight. Each panel folds along its centre.
  for(let i=0;i<14;i++){
    const a=2*PI*(i+.5)/14;
    b.patch(6,9,(u,t)=>{
      const v=a+(u-.5)*.474+.1*t, fold=.035*Math.sin(PI*u)*t;
      return [( .447+.532*t+fold)*Math.sin(v),.034-(.811-.128*Math.cos(v))*t+.056*t*u,
        (.32+.445*t+fold)*Math.cos(v)-.18*t*t];
    },i%3===0 ? WINE : RED,-1);
  }
  b.patch(36,4,(u,v)=>[.465*Math.sin(u*2*PI),-.052+.165*v+.025*Math.sin(4*PI*u),
    .355*Math.cos(u*2*PI)],WINE,-1);
}

export function flameShoulder(b,s){
  line(b,[[0,.023,0],[s*.087,-.312,.02],[s*.126,-.643,.054]],
    [.194,.17,.121],RED,.07);
  // Curved lamellar shoulder guard with three overlapping rows.
  for(let i=0;i<3;i++){
    b.patch(16,6,(u,v)=>{
      const a=PI*(u-.5), r=.329+.027*i+.034*v;
      return [s*(-.294+.333*i+.379*v),.092+.307*Math.cos(a)-.04*i-.064*v,.04+r*Math.sin(a)];
    },i%2 ? RED : WINE,-3);
  }
}

export function flameArm(b,s){
  line(b,[[0,.059,0],[s*.023,-.207,.046],[0,-.644,.156]],
    [.111,.154,.092],RED,.09);
  b.patch(20,8,(u,t)=>{
    const a=u*PI*2, r=.179-.064*t;
    return [s*.013+r*Math.sin(a),-.133-.431*t+.067*Math.cos(a),.04+.11*t+r*Math.cos(a)];
  },WINE,-1);
}

export function flameLeg(b,s){
  line(b,[[0,0,0],[s*.063,-.433,.144],[s*.117,-.823,.235],[s*.155,-1.028,.166]],
    [.222,.24,.206,.147],RED,.05,16);
  b.patch(20,11,(u,t)=>{
    const a=2*PI*u, r=.186-.076*t;
    return [s*(.136+.04*t)+r*Math.sin(a),-.931-.718*t+.066*Math.cos(a),.233-.313*t+r*Math.cos(a)];
  },WINE,-1);
  line(b,[[s*.174,-1.593,-.044],[s*.178,-1.726,-.013],[s*.183,-1.817,.237]],
    [.112,.138,.086],RED,.06);
}

export function flameHand(b,grasp){
  b.orb(0,-.064,.022,.153,.157,.121,WINE);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.068;
    const path=grasp ? [[x,-.068,.055],[x,-.14,.134],[x,-.212,.08],[x,-.207,-.023]] :
      [[x,-.091,.068],[x*1.32,-.205,.123],[x*1.62,-.313,.074],[x*1.68,-.414+.032*Math.abs(i-1.5),-.02]];
    line(b,path,[.039,.044,.034,.008],RED,.14,8);
  }
  const side=grasp ? 1 : -1;
  line(b,[[side*.096,-.01,.049],[side*.163,-.086,.117],[side*.09,-.174,.159]],
    [.066,.053,.01],RED,.23);
}


export function flameSword(b){
  line(b,[[0,-.552,0],[0,0,0],[0,.259,0]],[.059,.06,.058],WINE,.11);
  for(let i=0;i<6;i++){
    const y=-.528+.116*i;
    line(b,[[-.049,y,.034],[0,y+.04,.064],[.049,y+.08,.034]],.006,SUN,.94,4);
  }
  for(let i=0;i<2;i++){
    const torus=Array.from({length:17},(_,j)=>{
      const a=j*PI/8, r=.246+.03*Math.cos(a*5)-.058*i;
      return [r*Math.cos(a),.167,r*Math.sin(a)];
    });
    line(b,torus,.017,SUN,.89,32);
  }
  for(const s of [-1,1]){
    line(b,[[-.314,.265,0],[0,.122,s*.04],[.314,.265,0]],[.014,.053,.014],RED,.79);
    b.patch(8,22,(u,t)=>{
      const w=(.188+.098*Math.sin(PI*t))*(1-t**7);
      return [(2*u-1)*w-.192*t*t,.187+t*2.52,s*.056*Math.sin(PI*u)*(1-t**5)];
    },SUN,-4);
  }
}
