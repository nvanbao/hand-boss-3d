// The figure is made of curved cloth and armour panels. Negative energy
// selects fine gold borders in the fire shader, positive values light the edge.
const INK=0x370e12, WINE=0x8a2213, RED=0xc33c15, SUN=0xf77119;
const PI=Math.PI;
function line(b,points,radii,color=SUN,heat=.92,n=10){
  b.tube(points,radii,{colorFn:()=>color,energyFn:()=>heat,radialSegs:6,tubularSegs:n});
}

export function flameCrown(b){
  // A recessed eye socket sits under a continuous flame-shaped diadem.
  // Energy -7 is the burnt umber lining, -8 the ridged lacquer surface.
  b.orb(0,.046,-.018,.315,.37,.31,INK,-7,24,16);
  b.orb(0,-.091,.092,.232,.245,.195,WINE,-7,18,12);
  for(const s of [-1,1]){
    b.patch(18,10,(u,v)=>[
      s*(.004+.302*u),.036+.059*u+(.118*v-.073)*2*Math.sin(PI*u)**.58,
      .385-.143*u*u-.017*(2*v-1)**2
    ],INK,-7);
    // Swept gilt brow above each deep orbit.
    const band=(u,v)=>[
      s*(.329*u+.074*v*u*u),.078+.104*u+.033*u*u+(.206+.097*u)*v,
      .441-.2*u*u-.092*v+.022*Math.sin(PI*v)
    ];
    b.patch(16,8,band,RED,-8);
    line(b,[band(0,0),band(.4,0),band(.8,0),band(1,0)],[.009,.012,.008,.002],SUN,.78,16);
    // Mantle of the jaw sweeps back past the ear in a single curve.
    b.patch(14,10,(u,v)=>{
      const x=.116+.219*u-.074*v+.04*u*v;
      return [s*x,-.032+.12*u**3-.264*v-.06*Math.sin(PI*v)+.314*v*u,
        .364-.178*u*u+.058*Math.sin(PI*u)-.136*v+.067*Math.sin(PI*v)];
    },WINE,-8);
    line(b,[[s*.21,.006,.355],[s*.295,.045,.274],[s*.36,.12,.138],[s*.42,.31,-.09]],
      [.014,.051,.064,.002],RED,-8,16);
    line(b,[[s*.231,-.007,.361],[s*.207,-.134,.392],[s*.086,-.318,.295]],
      [.006,.01,.003],SUN,.67);
    // The projecting ridge curves down to a point. Flutes follow the
    // same surface in profile rather than crossing over the eye slits.
    const guard=(u,v)=>[
      s*u*(.047+.133*Math.sin(v*PI)**.78),
      .039-.44*v+.078*u*v,
      .439+.146*Math.sin(PI*v)-.074*v-(.062+.117*Math.sin(PI*v))*u**1.45
    ];
    b.patch(12,18,guard,RED,-8);
    for(const u of [.36,.72]){
      b.patch(4,12,(x,y)=>{
        const v=.28+.58*y;
        const p=guard(u+(x-.5)*.148*Math.sin(y*PI)**.56,v);
        p[2]+=.008;
        return p;
      },INK,-7);
    }
    line(b,[guard(.02,.08),guard(.02,.37),guard(.02,.61),guard(.02,.98)],
      [.004,.01,.007,.002],SUN,.83,18);
    line(b,[[s*.163,-.22,.211],[s*.268,-.112,.155],[s*.305,.027,.039]],
      [.055,.076,.041],WINE,-8,12);
    // Recurved temples and short flame wisps frame the face in profile.
    for(let i=0;i<3;i++){
      const a=.17-i*.117;
      const path=[[s*.215,a,.163],[s*(.34+.041*i),a+.064,.042],
        [s*(.48+.045*i),a+.256,-.179],[s*(.422+.103*i),a+.54,-.378]];
      line(b,path,[.083,.085,.052,.001],i===1 ? WINE : RED,-8,18);
    }
  }
  // Flame-shaped crest, with an irregular skyline and a second row behind it.
  for(let i=-5;i<=5;i++){
    const f=i/5, h=.69-.33*Math.abs(f)+.091*Math.sin(i*4);
    b.patch(7,15,(u,v)=>{
      const bend=.086*Math.sin(v*7+i*2)*v+f*.12*v;
      const w=.119*(1-v*v);
      return [f*(.241+.24*v)+bend+(2*u-1)*w,
        .156+.074*f*f+h*v,.361-.29*f*f-.155*(i%2===0?0:1)-.375*v+.045*Math.sin(PI*u)];
    },i%2 ? WINE : RED,-6);
  }
  for(const s of [-1,1]){
    b.patch(3,3,(u,v)=>[s*.065*u,.115+.134*v+(.067-.134*v)*u,.456-.01*u-.034*v],SUN,-1);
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
}

export function flameMantlet(b,s){
  // Curved lamellar shoulder guard with three overlapping rows.
  for(let i=0;i<3;i++){
    b.patch(16,6,(u,v)=>{
      const a=PI*(u-.5), r=.329+.027*i+.034*v;
      return [s*(-.256+.192*i+.29*v),.076+.268*Math.cos(a)-.06*i-.07*v,.028+r*Math.sin(a)];
    },i%2 ? RED : WINE,-3);
  }
}

export function flameArm(b,s){
  line(b,[[0,.059,0],[s*.023,-.207,.046],[0,-.521,.13]],
    [.128,.156,.102],RED,.09);
  line(b,[[0,-.407,.103],[0,-.432,.111],[0,-.459,.118]],
    [.129,.135,.122],SUN,.6,5);
  b.patch(20,8,(u,t)=>{
    const a=u*PI*2, r=.179-.064*t;
    return [s*.013+r*Math.sin(a),-.118-.31*t+.04*Math.cos(a),.04+.11*t+r*Math.cos(a)];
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
