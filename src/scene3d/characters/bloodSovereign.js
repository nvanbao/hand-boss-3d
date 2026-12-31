// One smooth batch for the head and one per side for the three feather fans.
// The material uses negative energy values for hair, feathers and mask pieces.
const STEEL=0x797287, INK=0x170e25, SILVER=0xe3dfed, BONE=0x6c4e6a;
const PI=Math.PI;

function curve(b,points,widths,color,light=0,steps=10){
  b.tube(points,widths,{radialSegs:6,tubularSegs:steps,colorFn:()=>color,energyFn:()=>light});
}

export function sovereignHead(b){
  // Continuous jaw, cheekbones, nose bridge and recessed sockets.
  b.patch(44,26,(u,v)=>{
    const a=(u-.5)*2*PI, y=v*.614-.287;
    const w=.253*Math.pow(Math.max(.0001,Math.sin(v*PI)),.33)*(.71+.38*Math.min(1,2.3*v));
    const x=Math.sin(a)*w;
    const nose=.062*Math.exp(-x*x*700-134*(y+.063)**2);
    const socket=.035*Math.exp(-178*(Math.abs(x)-.11)**2-322*(y-.038)**2);
    const z=.061+.054*(1-v)+Math.cos(a)*(.115+w*.59)+Math.max(0,Math.cos(a))*(nose-socket);
    return [x,y,z];
  },0xd29696,-7);
  for(const s of [-1,1]){
    b.patch(10,4,(u,v)=>[
      s*(.024+.171*u),.015+.064*u+.045*(2*v-1)*Math.sin(PI*u),
      .373-.075*u*u+.014*Math.sin(PI*u)
    ],INK);
    b.patch(14,4,(u,v)=>[s*(.049+.127*u),.017+.059*u+.021*(2*v-1)*Math.sin(PI*u),
      .395-.069*u*u],0xff1e3b,1);
    b.orb(s*.103,.042,.39,.009,.021,.006,INK);
    // Carved cheek ridges sweep down to a pair of silver tusks.
    curve(b,[[s*.247,.071,.303],[s*.19,-.062,.363],[s*.074,-.142,.4]],
      [.006,.021,.003],0xb59884);
    curve(b,[[s*.138,-.098,.381],[s*.126,-.184,.39],[s*.073,-.256,.351]],
      [.024,.018,.001],SILVER);
    curve(b,[[s*.302,.177,.274],[s*.21,.134,.341],[s*.087,.071,.402]],
      [.002,.023,.004],0x931932,.69);
    curve(b,[[s*.036,.063,.36],[s*.119,.098,.327],[s*.201,.121,.25]],
      [.004,.016,.002],INK);
    curve(b,[[0,-.158,.335],[s*.048,-.156,.328],[s*.079,-.139,.312]],
      [.006,.005,.001],0x550f29);
    // Split crown with raised silver edges, swept backwards at the tips.
    for(let i=0;i<3;i++){
      const x=.096+i*.093, y=.775-i*.098;
      const path=[[s*x,.187,.194-i*.09],[s*(x+.09),.374,.085-i*.114],
        [s*(x+.139+.05*i),y-.13,-.049-i*.089],[s*(x+.039+.117*i),y,-.156]];
      curve(b,path,[.046,.058,.03,.001],INK);
      curve(b,path.map(([a,h,z])=>[a-.018*s,h,z+.04]),[.01,.015,.009,.001],STEEL,0,8);
    }
    // The dark roots are anchored to the skull. Only the free ends move.
    for(let i=0;i<12;i++){
      const f=i/11, curl=.13*Math.cos(i*3.61);
      const path=[[s*.044,.279,.142-.294*f],[s*.213,.196,.237-.436*f],
        [s*(.263+.157*f),-.088,.086-.429*f],
        [s*(.328+.282*f+curl),-.419,-.226-.151*f],
        [s*(.732+.447*f),-.491-.691*f+curl,-.358-.276*f],
        [s*(1.02+.345*f+curl),-.566-.91*f+curl,-.746]];
      b.ribbon(path,[.096,.206,.128,.147,.076,.002],{normalHint:[0,0,1],
        colorBase:i%3 ? 0xffebfa : 0xb3accf,colorTip:0xa69dcb,
        energyBase:-8,energyTip:-8,segL:18,segW:3});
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
    // Individual mask panels fly apart on the exposed side in phase two.
    const mask=(i,points)=>{
      const [a,c,d]=points;
      b.patch(4,4,(u,v)=>a.map((value,j)=>
        (value*(1-u)+c[j]*u)*(1-v)+d[j]*v+(j===2 ? .044*Math.sin(u*PI)*(1-v):0)),
        i%2 ? BONE : 0x31243f,s<0 ? -9 : -10-i);
    };
    const p=(x,y,z)=>[x*s,y,z];
    const bridge=p(.004,.112,.401), temple=p(.224,.121,.306), cheek=p(.195,-.069,.319);
    mask(0,[bridge,temple,p(.054,.22,.339)]);
    mask(1,[temple,bridge,p(.06,.044,.394)]);
    mask(2,[p(.022,.052,.401),p(.073,-.058,.401),p(.008,-.156,.414)]);
    mask(3,[temple,cheek,p(.358,.182,.213)]);
    mask(4,[cheek,p(.043,-.029,.394),p(.122,-.159,.381)]);
    mask(5,[cheek,p(.122,-.159,.381),p(.108,-.292,.317)]);
    mask(6,[temple,p(.211,.221,.296),p(.382,.319,.193)]);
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
      b.patch(5,11,(u,v)=>{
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
