// One smooth batch for the head and one per side for the three feather fans.
// The material uses negative energy values for hair, feathers and mask pieces.
const STEEL=0x797287, INK=0x170e25, SILVER=0xe3dfed, BONE=0xe7d6be;
const PI=Math.PI;

function curve(b,points,widths,color,light=0,steps=10){
  b.tube(points,widths,{radialSegs:6,tubularSegs:steps,colorFn:()=>color,energyFn:()=>light});
}

export function sovereignHead(b){
  // Dark under-mask remains visible beneath the articulated cheek scales.
  b.orb(0,.02,.06,.292,.367,.302,INK,0,28,18);
  b.orb(0,-.11,.166,.222,.248,.195,0x381633,0,18,12);
  for(const s of [-1,1]){
    // Recessed eyes, sharp at the nose and tapering into the temples.
    const socket=(u,v,w,z)=>[
      s*(.026+.226*u),.011+.092*u+.012*u*u+w*(2*v-1)*Math.sin(PI*u),
      .421-.105*u*u+z
    ];
    b.patch(14,4,(u,v)=>socket(u,v,.068,0),INK);
    b.patch(14,5,(u,v)=>socket(.075+.83*u,v,.036*Math.sin(PI*u)**.42,.008),0xff173c,1);
    b.orb(s*.131,.057,.415,.015,.024,.009,0xffebcc,2,10,6);
    // Upper and lower jaw plates follow the same curved cheek surface.
    // Only the outer shell sheds on the right side in the second phase.
    const plate=(id,paint,path)=>{
      b.patch(9,4,path,paint,s<0 ? -9 : -10-id);
    };
    plate(0,0x452e54,(u,v)=>[
      s*(.013+.342*u),.064+.171*u+.135*v+.103*u**4,
      .424-.205*u*u-.094*v+.026*Math.sin(PI*v)
    ]);
    curve(b,[[s*.017,.063,.437],[s*.154,.148,.409],[s*.296,.25,.311],[s*.422,.44,.137]],
      [.017,.044,.035,.001],0xb52649,.22,13);
    curve(b,[[s*.018,.084,.441],[s*.142,.181,.409],[s*.317,.302,.285],[s*.418,.44,.141]],
      [.005,.016,.008,.001],SILVER,.02);
    plate(1,0xb2a5b9,(u,v)=>[
      s*(.038+.246*u-.045*v),-.025+.084*u*u-v*(.09+.033*u),
      .421-.113*u*u-.018*v+.019*Math.sin(v*PI)
    ]);
    plate(2,STEEL,(u,v)=>[
      s*(.171+.15*u-.062*v),.055*u-.058-v*(.148+.031*u),
      .382-.148*u+.043*v
    ]);
    plate(3,0x543152,(u,v)=>[
      s*(.196+.197*u+.019*v),-.145+.23*u+.102*v+.054*u*u,
      .336-.18*u-.024*v
    ]);
    plate(4,0x38263e,(u,v)=>[
      s*(.178-.083*v)*u,-.126-.048*u*u-v*(.212-.063*u),
      .392-.037*u*u-.071*v+.014*Math.sin(v*PI)
    ]);
    // Segmented jaw guard and two swept ivory tusks.
    for(let i=0;i<3;i++){
      const x=.024+i*.044;
      curve(b,[[s*x,-.125-i*.012,.405],[s*(x-.006),-.21,.399],[s*x*.47,-.315+i*.027,.34]],
        [.005,.017,.003],i===0 ? 0x9b3547 : STEEL,0,6);
    }
    curve(b,[[s*.115,-.246,.359],[s*.163,-.174,.405],[s*.217,-.051,.432]],
      [.027,.028,.001],BONE,.05,9);
    curve(b,[[s*.107,-.251,.354],[s*.184,-.182,.364],[s*.284,-.056,.284]],
      [.018,.034,.002],0x761635,.22);
    plate(5,0x291a37,(u,v)=>[s*u*(.026+.019*Math.sin(v*PI)),.137-.226*v,
      .464-.054*u+.033*Math.sin(PI*v)]);
    plate(6,0x611529,(u,v)=>[s*(.168+.115*u),.171+.135*u+.195*v,
      .334-.138*u-.133*v]);
    // Split crown with raised silver edges, swept backwards at the tips.
    for(let i=0;i<3;i++){
      const x=.096+i*.093, y=.775-i*.098;
      const path=[[s*x,.187,.194-i*.09],[s*(x+.09),.374,.085-i*.114],
        [s*(x+.139+.05*i),y-.13,-.049-i*.089],[s*(x+.039+.117*i),y,-.156]];
      curve(b,path,[.046,.058,.03,.001],INK);
      curve(b,path.map(([a,h,z])=>[a-.018*s,h,z+.04]),[.01,.015,.009,.001],STEEL,0,8);
    }
    // The dark roots are anchored to the skull. Only the free ends move.
    for(let i=0;i<10;i++){
      const f=i/9, curl=.13*Math.cos(i*3.61);
      const path=[[s*.044,.279,.142-.294*f],[s*.213,.196,.237-.436*f],
        [s*(.263+.157*f),-.088,.086-.429*f],
        [s*(.328+.282*f+curl),-.419,-.226-.151*f],
        [s*(.732+.447*f),-.491-.691*f+curl,-.358-.276*f],
        [s*(1.02+.345*f+curl),-.566-.91*f+curl,-.746]];
      b.ribbon(path,[.096,.206,.128,.147,.076,.002],{normalHint:[0,0,1],
        colorBase:i%3 ? 0xffebfa : 0xb3accf,colorTip:0xa69dcb,
        energyBase:-8,energyTip:-8,segL:15,segW:3});
    }
    for(let i=0;i<4;i++){
      const f=i/3;
      b.ribbon([[s*.025,.256,.183],[s*(.071+.05*f),.202,.316],
        [s*(.175+.039*f),.087+.06*f,.301],[s*(.198+.092*f),-.093-.229*f,.247-.108*f]],
        [.032,.084,.06,.001],{normalHint:[0,0,1],colorBase:SILVER,colorTip:0xa797ba,
          energyBase:-8,energyTip:-8,segL:9,segW:3});
    }
    curve(b,[[0,.143,.333],[s*.138,.244,.274],[s*.319,.341,.081]],
      [.026,.042,.007],INK);
    curve(b,[[0,.151,.36],[s*.139,.246,.313],[s*.337,.375,.089]],
      [.012,.014,.001],STEEL);
  }
  curve(b,[[0,.135,.34],[0,.33,.308],[0,.716,.12]],[.002,.062,.002],INK);
  curve(b,[[0,.184,.375],[0,.314,.366],[0,.469,.323]],[.001,.041,.001],0x98051d,.84);
}

export function sovereignWings(b,s){
  // Each course has a different shoulder, carpal point, sweep and fold.
  for(let row=0;row<3;row++){
    const y=[1.31,.37,-.522][row];
    const spread=[1.613,2.206,1.784][row];
    const drop=[.89,.76,1.14][row];
    const z=-.15-.104*row;
    curve(b,[[0,0,0],[s*.449,y*.57,z],[s*.95,y,z],[s*spread,y+.139,z-.23]],
      [.114,.104,.069,.004],INK);
    for(let layer=0;layer<2;layer++) for(let i=0;i<13;i++){
      const f=i/12, long=1-.38*layer;
      const ox=.19+f*.941, oy=y*(.15+.821*f);
      const dx=(spread-ox+.23*f)*long, dy=(drop*(f-.83)+.42*f+.119*Math.sin(PI*f))*long;
      const tag=-2-row;
      b.patch(5,10,(u,v)=>{
        const width=.297*Math.sin(PI*Math.pow(v,.69))*(1-.24*layer);
        const edge=(u-.5)*width;
        return [
          s*(ox+dx*v-edge*dy+.113*Math.sin(PI*v)),
          oy+dy*v+edge*dx+.214*Math.sin(PI*v)+layer*.084-.22*v*v*row,
          z-.345*v+layer*.116+f*.181+.051*Math.sin(PI*u)-.056*Math.sin(PI*v)
        ];
      },i%2 ? 0x38243f : 0x271828,tag);
    }
  }
}
