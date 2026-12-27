import { ENERGY } from './armorGeometry.js';
import { regalia } from './regalia.js';

const gold=0xe8a542, pale=0xffedac, ink=0x10132c, red=0xc8203d;
const pearl=0xdfeaff, lapis=0x164896, plum=0x49217c;

// All engravings are part of the parent armour buffer. They turn with the
// metal, including the reverse side seen by the battle camera.
export function foxInlay(g){
  const {ribbon,ring}=regalia(g);
  const {pair,gem,plate}=g;
  pair(()=>{
    // Two gold brow arcs emerge from the central moonstone.
    ribbon(gold,[[.017,.131,.265,.006],[.084,.183,.245,.012],[.162,.196,.193,.01],
      [.261,.263,.128,.002]],pale);
    ribbon(ink,[[.038,.005,.256,.009],[.092,.032,.256,.015],[.158,.057,.234,.017],
      [.249,.086,.189,.009],[.31,.144,.1,.001]]);
    ribbon(gold,[[.087,.045,.256,.005],[.154,.073,.239,.009],[.237,.102,.196,.002]],pale);
    plate(ink,[[.113,.015,.247],[.12,.006,.248],[.111,-.027,.245],[.105,.004,.248]],[.112,0,.253]);
    // Sweeping red markings and a set of gilded whiskers.
    ribbon(red,[[.063,-.072,.262,.003],[.122,-.065,.252,.009],[.197,-.04,.223,.012],
      [.275,.018,.157,.002]],0xff9a57);
    ribbon(gold,[[.108,-.133,.234,.002],[.185,-.112,.218,.006],[.251,-.069,.183,.001]]);
    for(let i=0;i<3;i++){
      const x=.217+i*.014, y=-.132+i*.058;
      ribbon(i===1 ? lapis : pearl,[[x-.037,y,.139,.028],[x+.048,y+.005,.103,.044],
        [x+.114,y+.06,-.036,.024],[x+.16,y+.127,-.216,.001]],gold);
    }
    ribbon(red,[[.165,.174,.119,.003],[.225,.256,.117,.011],[.285,.391,.03,.003]]);
    ring(gold,.255,-.124,.159,.041,.009,14);
    gem(ENERGY,.255,-.124,.162,.016,.023);
    gem(red,.255,-.193,.159,.016,.034);
  });
  gem(pale,0,.267,.189,.022,.032);
}

export function hawkInlay(g){
  const {ribbon}=regalia(g);
  const {pair,gem}=g;
  // Split crown, dark eye sockets and barbed plumage form a swept crest.
  pair(()=>{
    ribbon(ink,[[.034,.067,.259,.014],[.13,.089,.26,.023],[.244,.148,.201,.004]]);
    ribbon(pale,[[.068,.037,.271,.003],[.14,.06,.264,.006],[.216,.096,.225,.001]]);
    gem(ink,.123,.035,.272,.009,.025,.005);
    for(let i=0;i<3;i++){
      const x=.045+i*.061, y=.218-i*.014;
      ribbon(i===0 ? gold : plum,[[x,y-.113,.205,.025],[x+.02,y,.181,.056],
        [x+.047,y+.088,.097,.05],[x+.112,y+.18,-.154,.028],
        [x+.155,y+.245-i*.044,-.395,.001]],i===0 ? pale : gold);
      ribbon(i===1 ? ENERGY : gold,[[x+.014,y,.205,.004],[x+.047,y+.096,.116,.012],
        [x+.117,y+.186,-.144,.002]]);
      const h=-.121+.071*i;
      ribbon(i===1 ? gold : pearl,[[.156,h,.191,.003],[.218,h+.01,.181,.014],
        [.287,h+.06,.083,.012],[.38,h+.14,-.35,.001]]);
    }
    ribbon(gold,[[.086,-.035,.282,.008],[.172,-.057,.233,.012],[.266,.016,.167,.001]],pale);
  });
  gem(ink,0,.221,.218,.062,.099);
  gem(gold,0,.221,.232,.048,.083);
  gem(ENERGY,0,.221,.254,.023,.052);
}

export function heartInlay(g){
  const {ribbon,ring}=regalia(g);
  const {pair,gem}=g;
  // Sunburst setting and engraved, nested feather plates.
  for(const side of [-1,1]){
    const z=side*.341;
    ring(gold,0,.445,z,.122,.009,32);
    ring(pale,0,.445,z,.099,.004,28);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      gem(j%3 ? gold : ENERGY,.119*Math.cos(a),.445+.119*Math.sin(a),z+side*.004,
        j%3 ? .007 : .011,j%3 ? .009 : .017,side*.006);
    }
    pair(()=>{
      for(let i=0;i<3;i++){
        const y=.435+.042*i;
        ribbon(i===1 ? lapis : gold,[[.094,y,z,.009],[.16,y+.015,z*.91,.014],
          [.235,y+.047,z*.816,.009],[.333-i*.017,y+.134,z*.595,.001]],pale);
      }
      ribbon(gold,[[.05,.315,side*.25,.004],[.127,.284,side*.236,.012],
        [.246,.362,side*.219,.001]]);
    });
  }
}

export function bladeInlay(g){
  const {ring,ribbon}=regalia(g);
  const {pair,gem}=g;
  for(const side of [1,-1]){
    const z=side>0 ? .063 : -.046;
    ring(gold,0,.225,z,.085,.017,18);
    gem(ENERGY,0,.225,z+side*.016,.033,.044,side*.012);
    pair(()=>ribbon(gold,[[.052,.206,z,.014],[.119,.23,z,.026],
      [.178,.293,z*.86,.017],[.202,.381,z*.6,.001]],pale));
    for(let i=0;i<6;i++) gem(i===0 ? ENERGY : gold,.011+i*.004,.392+i*.109,z,
      .015-i*.001,.049-i*.003,side*.007);
    ribbon(pale,[[.026,.32,z,.005],[.062,.51,z,.005],[.074,.986,z*.79,.003],
      [.07,1.284,z*.63,.001]]);
    for(let i=0;i<6;i++) gem(gold,0,-.171+i*.055,side*.041,.023,.023,side*.005);
  }
}

export function bowInlay(g){
  const {ribbon}=regalia(g);
  g.pair(()=>{
    for(let i=0;i<3;i++){
      const x=.265+i*.138,y=.113+i*.029,z=.428-.096*i;
      ribbon(i===1 ? plum : gold,[[x-.1,y-.062,z-.019,.013],[x,y,z,.04],
        [x+.072,y+.116,z-.083,.042],[x+.19,y+.22,z-.288,.002]],pale);
      g.gem(ENERGY,x,y+.012,z+.016,.019,.033);
    }
    ribbon(pale,[[.05,.104,.785,.008],[.098,.113,.61,.009],[.118,.116,.135,.003]]);
  });
}

export function flameInlay(g){
  const {ribbon}=regalia(g);
  const {pair,gem}=g;
  pair(()=>{
    // Fiery obsidian-gold demon-emperor brow crests & sweeping volcanic horn ridges.
    ribbon(ink,[[.03,.06,.26,.014],[.14,.1,.255,.024],[.26,.16,.18,.006]]);
    ribbon(gold,[[.05,.09,.265,.008],[.16,.14,.24,.016],[.29,.22,.14,.003]],pale);
    ribbon(red,[[.07,-.05,.27,.008],[.17,-.06,.23,.014],[.28,.02,.15,.003]],0xff9a44);
    ribbon(gold,[[.1,.24,.18,.026],[.2,.44,.04,.022],[.31,.68,-.18,.002]],pale);
    // Fan of swept temple plumes echoes the larger solar wings.
    for(let i=0;i<3;i++){
      const y=.13-i*.076;
      ribbon(i===1 ? gold : red,[[.16,y,.125,.022],[.29,y+.03,.045,.052],
        [.385,y+.09,-.14,.045],[.43-i*.04,y+.165,-.39,.002]],pale);
    }
    ribbon(ink,[[.06,-.018,.29,.012],[.146,-.07,.26,.028],[.184,-.18,.128,.004]],gold);
  });
  gem(ink,0,.22,.23,.058,.094);
  gem(gold,0,.22,.245,.044,.076);
  gem(ENERGY,0,.22,.265,.024,.052);
}
