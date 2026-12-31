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
    b.patch(12,6,(u,v)=>[
      s*(.012+.294*u),.002+.127*u+(.192*v-.091)*Math.sin(PI*u),.377-.148*u*u
    ],INK);
    b.patch(10,8,(u,v)=>[
      s*(.012+.31*u-.027*v),.088+.118*u+.165*v,.409-.173*u*u-.08*v
    ],RED,-1);
    b.patch(8,9,(u,v)=>[
      s*(.094+.205*u-.068*v),-.048+.139*u*u-v*(.205+.11*u),.372-.145*u*u-.024*v
    ],WINE,-1);
    // Carved cheek guards frame a short, tapered faceplate.
    line(b,[[s*.061,-.046,.358],[s*.163,-.033,.367],[s*.294,.065,.253]],
      [.003,.014,.002],SUN,.43,8);
    b.patch(6,9,(u,v)=>[
      s*u*(.027+.059*Math.sin(PI*v)-.019*v),.064-v*.307-.07*u,
      .393+.066*Math.sin(v*PI*.79)-.078*u
    ],RED,-1);

    line(b,[[s*.084,-.08,.379],[s*.081,-.172,.366],[s*.029,-.26,.35]],
      [.009,.017,.002],INK,0,7);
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
  b.patch(40,16,(u,v)=>torso(2*PI*u,v),RED);
  b.orb(0,1.184,0,.225,.264,.207,WINE);
  for(const s of [1,-1]){
    b.patch(8,16,(u,t)=>torso(s*(-.348+.96*t+(u-.5)*.54),t,.022+(s<0 ? .033 : 0)),WINE,-1);
    b.patch(7,14,(u,t)=>torso(s*(.534+.91*u+.22*t),.035+.476*t,.014),WINE,-2);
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

export function flameSword(b){
  line(b,[[0,-.456,0],[0,0,0],[0,.332,0]],[.059,.06,.058],WINE,.11);
  b.orb(0,-.464,0,.081,.087,.081,SUN,.46);
  for(let i=0;i<6;i++){
    const y=-.433+.103*i;
    line(b,[[-.049,y,.034],[0,y+.04,.064],[.049,y+.08,.034]],.006,SUN,.94,4);
  }
  for(let i=0;i<2;i++){
    const torus=Array.from({length:17},(_,j)=>{
      const a=j*PI/8, r=.246+.03*Math.cos(a*5)-.058*i;
      return [r*Math.cos(a),.266,r*Math.sin(a)];
    });
    line(b,torus,.017,SUN,.89,32);
  }
  for(const s of [-1,1]){
    line(b,[[-.314,.374,0],[0,.237,s*.04],[.314,.374,0]],[.014,.053,.014],RED,.79);
    b.patch(8,22,(u,t)=>{
      const w=(.186-.048*t+.034*Math.sin(PI*t))*(1-t**10);
      return [(2*u-1)*w-.192*t*t,.286+t*2.421,s*.056*Math.sin(PI*u)*(1-t**5)];
    },SUN,-4);
    // Polished edge and a recessed fuller follow the taper of the blade.
    for(const side of [-1,1]){
      b.patch(2,20,(u,t)=>{
        const v=(.88+.12*u)*side;
        const w=(.186-.048*t+.034*Math.sin(PI*t))*(1-t**10);
        return [v*w-.192*t*t,.286+t*2.421,s*(.006+.056*Math.cos(v*PI*.5)*(1-t**5))];
      },SUN,.82);
    }
    b.patch(3,18,(u,t)=>[(u-.5)*.084*(1-t)-.192*(.89*t)**2,.315+t*2.124,
      s*(.059*(1-(.89*t)**5))],WINE,.09);
  }
}
