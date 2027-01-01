// One smooth batch for the head and one per side for the three feather fans.
// The material uses negative energy values for hair, feathers and mask pieces.
const INK=0x170e25, BONE=0xe7d6be;
const PI=Math.PI;

function curve(b,points,widths,color,light=0,steps=10){
  b.tube(points,widths,{radialSegs:6,tubularSegs:steps,colorFn:()=>color,energyFn:()=>light});
}

export function sovereignHead(b){
  // Obsidian skull, exposed fangs and a bone mask. During rage the
  // right half flakes away, leaving the eye and jaw anchored to the skull.
  b.orb(0,.03,.034,.314,.357,.31,INK,0,26,16);
  b.orb(0,-.143,.132,.236,.246,.213,0x280e24,0,18,12);
  b.orb(0,-.204,.274,.204,.113,.144,0x14081b,0,18,10);
  for(const s of [-1,1]){
    function bone(id,paint,path){
      b.patch(12,7,path,paint,s<0 ? -9 : -10-id);
    }
    // Brow, cheek and fang roots recede around the orbit.
    const eye=(u,v,width,z)=>[
      s*(.021+.253*u),.018+.092*u+width*(2*v-1)*Math.sin(PI*u)**.72,
      .417-.104*u*u+z
    ];
    b.patch(14,8,(u,v)=>eye(u,v,.112,0),0x0b0513,-7);
    b.patch(14,6,(u,v)=>eye(.09+.77*u,v,.044*Math.sin(PI*u)**.5,.012),0xe4032d,1);
    b.orb(s*.131,.057,.418,.012,.03,.011,0xffebcc,2,10,6);
    bone(0,BONE,(u,v)=>[
      s*(.262+.045*v)*u,.084+.164*u+.014*Math.sin(PI*u)+(.256-.162*u)*v,
      .435-.218*u*u-.11*v+.052*Math.sin(PI*v)
    ]);
    bone(1,0xe3c5ae,(u,v)=>[
      s*(.018+.281*u-.036*v),-.047-.033*Math.sin(PI*u)+.179*u**3-v*(.072+.055*u),
      .434-.153*u*u-.014*v+.024*Math.sin(PI*v)
    ]);
    bone(2,0xc4a698,(u,v)=>[
      s*(.226+.093*u-.105*v),.018+.125*u-.176*v-.067*u*v,
      .358-.135*u+.054*v+.023*Math.sin(PI*u)
    ]);
    // Lower mandible and projecting nasal bone leave a hollow at the tip.
    bone(3,0xbc9890,(u,v)=>[
      s*(.216-.085*v)*u,-.294+.093*u**2-(.096-.036*u)*v,
      .395-.084*u*u-.082*v+.028*Math.sin(PI*v)
    ]);
    bone(4,BONE,(u,v)=>[
      s*u*(.023+.07*v),.14-.23*v-.069*u*u*v,
      .451-.033*u+.039*Math.sin(v*PI)-.017*v
    ]);
    bone(5,0x9f837d,(u,v)=>[
      s*(.132+.154*u-.025*v),-.255+.16*u-.063*v,.366-.147*u-.01*v
    ]);
    bone(6,BONE,(u,v)=>[
      s*(.028+.123*u),-.087-.043*v-.026*u,.423+.01*v-.031*u*u
    ]);
    b.patch(7,6,(u,v)=>[
      s*(.008+.032*v+.026*(2*u-1)*Math.sin(PI*v)),.008-.106*v+.012*u,
      .502-.045*v-.012*u
    ],0x130918,-7);
    // Long upper canines frame a shorter serrated inner row.
    curve(b,[[s*.147,-.13,.376],[s*.153,-.203,.45],[s*.124,-.317,.469]],
      [.041,.029,.001],0xffefd6,.06,12);
    for(let i=0;i<3;i++){
      const x=.022+i*.039;
      curve(b,[[s*x,-.106,.407],[s*x,-.153,.433],[s*x*.96,-.188-i*.009,.431]],
        [.021,.019,.001],BONE,0,5);
      curve(b,[[s*x,-.298,.371],[s*x,-.279,.407],[s*x,-.249+.009*i,.425]],
        [.018,.021,.001],0xe8c4a7,0,5);
    }
    curve(b,[[s*.188,-.266,.339],[s*.227,-.195,.383],[s*.253,-.113,.366]],
      [.034,.022,.001],0xd3b29a);
    // Black horns spiral outwards, then hook back in over the temples.
    const path=[[s*.203,.209,.066],[s*.374,.286,.126],
      [s*.559,.468,.124],[s*.57,.64,.053],[s*.434,.812,-.046]];
    b.tube(path,[.14,.132,.095,.051,.001],{
      radialSegs:14,tubularSegs:30,ridgeAmp:.064,ridgeCount:7,
      colorFn:t=>0x161125+((Math.round(t**3*202))<<16)+Math.round(t*22)
    });
    curve(b,[[s*.292,.203,.197],[s*.46,.323,.239],[s*.559,.473,.215],[s*.59,.647,.086]],
      [.003,.018,.011,.001],0xb8244a,.53,15);
    curve(b,[[s*.203,.174,.063],[s*.327,.104,.041],[s*.527,.282,-.177]],
      [.081,.069,.001],INK);
    // Bloody tear at the outer socket and a swept dark brow.
    curve(b,[[s*.177,-.014,.391],[s*.191,-.065,.412],[s*.17,-.144,.4]],
      [.014,.009,.001],0xa61c2c,.34);
    curve(b,[[s*.023,.081,.448],[s*.156,.151,.414],[s*.272,.253,.286]],
      [.007,.022,.003],0x581127);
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
    // Forehead sigil is kept separate from the fragments.
    curve(b,[[s*.02,.208,.413],[s*.108,.27,.405],[s*.204,.392,.179]],
      [.007,.024,.002],0x65102b);
  }
  curve(b,[[0,.121,.467],[0,.261,.438],[0,.411,.302],[0,.55,.211]],
    [.001,.071,.042,.001],INK);
  curve(b,[[0,.151,.478],[0,.253,.506],[0,.37,.397]],
    [.001,.036,.002],0xcc1637,.98);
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
