import { armor, ENERGY, joint } from './armorGeometry.js';
import { regalia } from './regalia.js';

const gold=0xffc965, basalt=0x593231;

function sunPillars(g) {
  const {ring,studs}=regalia(g);
  ring(gold,0,.11,0,1.3,.095,48);
  studs(ENERGY,0,.11,.063,1.25,24,.045);
  g.pair(()=>{
    for(let i=0;i<4;i++) {
      const a=.24+i*.49, x=Math.sin(a), y=Math.cos(a);
      const p=(r,d,z)=>[x*r+d*y,y*r-d*x,z];
      g.plate(basalt,[p(.67,-.129,0),p(1.38,-.254,.04),p(1.78,0,.071),
        p(1.38,.254,.04),p(.67,.129,0)],p(1.19,0,.26),.19);
      g.plate(ENERGY,[p(.78,0,.19),p(1.38,-.092,.229),p(1.72,0,.12),p(1.38,.092,.229)],
        p(1.36,0,.32));
    }
  });
}

function blizzard(g) {
  const {ribbon,ring}=regalia(g);
  ring(0x63dfff,0,.1,-.25,1.9,.028,48);
  g.pair(()=>{
    for(let i=0;i<3;i++) {
      const y=.45-i*.42;
      ribbon(0x1e6f8a,[[.35,y,-.22,.05],[1.1,y+.22,-.3,.14],[1.85,y+.08,-.42,.09],[2.45,y+.36,-.5,.004]],0xbef5ff);
    }
  });
}

function hellfire(g) {
  const {ribbon}=regalia(g);
  g.pair(()=>{
    for(let i=0;i<6;i++) {
      const x=.24+i*.31,h=1.83-i*.29;
      ribbon(0xd92027,[[.18,-.63,0,.05],[x*.93,-.17,.023,.22],[x+.19,h*.47,0,.188],
        [x-.014,h*.81,.024,.127],[x+.28,h,.061,.002]],gold);
      ribbon(ENERGY,[[x*.79,-.17,.14,.043],[x+.19,h*.47,.1,.094],[x,h*.78,.107,.002]]);
    }
  });
}

function thunderWings(g) {
  const {ribbon,ring}=regalia(g);
  ring(ENERGY,0,.09,0,1.76,.024,64);
  g.pair(()=>{
    for(let i=0;i<4;i++){
      const a=1.22-.55*i,x=Math.cos(a),y=Math.sin(a);
      const p=(r,d,w,z)=>[x*r-y*d,y*r+x*d,z,w];
      ribbon(0x6258c9,[p(.42,0,.018,0),p(1.14,.05,.18,0),p(1.64,-.19,.128,0),p(2.15,.16,.002,0)],gold);
      ribbon(ENERGY,[p(.63,.018,.018,.091),p(1.48,.23,.054,.14),
        p(1.30,-.089,.058,.16),p(2.13,.16,.004,.09)]);
    }
    ribbon(ENERGY,[[.12,.82,.17,.043],[.67,1.43,.182,.086],[.52,1.39,.2,.025],[.89,1.83,.21,.001]]);
  });
}

function solarCourt(g) {
  const {ring,studs}=regalia(g);
  ring(gold,0,0,0,1.78,.057,64);
  ring(ENERGY,0,0,.041,1.62,.027,64);
  studs(0xffe9ce,0,0,.076,1.72,48,.025);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=Math.sin(a),y=Math.cos(a);
    const p=(r,d,z)=>[x*r-y*d,y*r+x*d,z];
    g.plate(0x8b4ca4,[p(.88,0,-.01),p(1.54,-.21,0),p(i%2 ? 1.91 : 2.055,0,.074),
      p(1.54,.21,0)],p(1.6,0,.17),.06);
    g.plate(ENERGY,[p(1.34,0,.14),p(1.62,-.062,.17),p(1.89,0,.133),p(1.62,.062,.17)],p(1.61,0,.192));
  }
}

function bloodEclipse(g) {
  const { ring, studs } = regalia(g);
  ring(0x160914, 0, 0, -.04, 1.9, .08, 48);
  ring(ENERGY, 0, 0, .03, 1.72, .042, 48);
  studs(gold, 0, 0, .06, 1.82, 24, .032);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = Math.sin(a), y = Math.cos(a);
    const p = (r, d, z) => [x * r - y * d, y * r + x * d, z];
    g.plate(0x8c0c1f, [p(.96, 0, 0), p(1.62, -.16, .02), p(2.26, 0, .08), p(1.62, .16, .02)], p(1.64, 0, .18), .07);
    g.plate(ENERGY, [p(1.22, 0, .12), p(1.68, -.055, .15), p(2.14, 0, .12), p(1.68, .055, .15)], p(1.68, 0, .2));
  }
}

const shapes={sand:sunPillars,frost:blizzard,oni:hellfire,storm:thunderWings,void:solarCourt,abyss:bloodEclipse};

const haloColors={sand:0xffb84d,frost:0x7af8ff,oni:0xff3b6b,storm:0x8bf6ff,void:0xc084fc,abyss:0xff2846};

export function createAwakenedForm(parent,id,material) {
  const mantle=joint(parent,'ascension-'+id,0,id==='void' ? 1.88 : 1.72,-.96);
  // Build the expanded galaxy halo ring inside the same draw call (keeps meshes <= 12).
  armor(mantle,material,g=>{
    shapes[id](g);
    const {ring}=regalia(g);
    ring(ENERGY,0,0,-.06,2.18,.048,48);
    ring(haloColors[id] || 0xa78bfa,0,0,.06,2.38,.026,48);
  });
  mantle.visible=false;
  return (time,rage,windup,hit)=>{
    mantle.visible=rage>.018;
    const scale=.22+1.08*rage;
    mantle.scale.set(scale*(1+.1*windup),scale*(1+.055*Math.sin(time*3)),scale);
    mantle.rotation.z=id==='void' ? time*.32 : id==='storm' ? time*.18 : .045*Math.sin(time*2.2);
    mantle.rotation.x=.18*windup-.23*hit;
  };
}
