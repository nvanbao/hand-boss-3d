import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { createFrostEyes } from './frostEyes.js';

const obsidian=0x040917, indigo=0x0b1c44, cobalt=0x155482;
const silver=0x6eeeff, ice=0xdafcff, steel=0x8244ff;

// Each ridge tapers along the bone. A dark root separates overlapping plates
// even when viewed edge-on against the snow.
function ridge(b,points,radii,color,tip=color,glow=0,steps=12){
  b.tube(points,radii,{
    colorFn:t=>t<.18 ? obsidian : t<.7 ? color : tip,
    energyFn:t=>glow*t*t, radialSegs:10,tubularSegs:steps,
    ridgeAmp:.08,ridgeCount:5
  });
}

export function createFrostCrown(head,mat) {
  const fury=createFrostEyes(head);
  smoothMesh(head,mat,b=>{
    // Longer, sharper armored skull wedge from occiput to fierce hooked snout.
    b.tube([[0,0,-.42],[0,.03,-.14],[0,.048,.15],[0,.016,.4],
      [0,-.034,.66],[0,-.046,.9],[0,-.048,1.12],[0,-.132,1.22]],
      [[.175,.148],[.392,.312],[.378,.274],[.285,.178],
        [.184,.118],[.174,.106],[.144,.114],[.015,.014]],
      {colorFn:t=>t<.52 ? indigo : cobalt,radialSegs:24,tubularSegs:34,ridgeAmp:.068,ridgeCount:6});
    b.orb(0,-.126,.552,.206,.066,.479,obsidian,0,20,10);
    // Glowing ice-plasma reactor core deep inside the dragon's throat/maw!
    b.orb(0,-.11,.36,.125,.068,.22,silver,.92,14,8);
    ridge(b,[[0,.24,-.1],[0,.35,.12],[0,.24,.42],[0,.105,.78]],
      [[.118,.092],[.13,.058],[.064,.032],[.004,.003]],cobalt,silver,.28);
    ridge(b,[[0,.025,.92],[0,.098,1.08],[0,.185,1.18]],
      [.068,.055,.002],steel,ice,.42);
    for(const s of [-1,1]){
      // Deep obsidian orbital socket + sharp swept predatory brow crest (keeps sight line open).
      b.orb(s*.27,.057,.305,.138,.09,.106,obsidian,0,20,10);
      ridge(b,[[s*.095,.128,.59],[s*.22,.138,.48],[s*.38,.225,.29],
        [s*.54,.31,-.01],[s*.82,.49,-.52]],
        [.022,.054,.098,.075,.002],steel,ice,.38,18);
      ridge(b,[[s*.173,.005,.49],[s*.321,-.022,.36],[s*.43,.032,.205],
        [s*.74,.145,-.24]],[.016,.028,.062,.003],indigo,silver,.2);
      // Flowing ethereal Eastern dragon whiskers sweeping back from the snout!
      b.tube([[s*.16,-.05,1.04],[s*.42,-.06,.86],[s*.76,.02,.46],[s*1.04,.16,-.08]],
        [.026,.019,.011,.002],{radialSegs:8,tubularSegs:18,colorFn:t=>t<.4 ? silver : ice,energyFn:t=>.25+.45*t});
      for(let i=0;i<3;i++){
        const y=.068-i*.108;
        ridge(b,[[s*.273,y,.165],[s*.43,y,.02],[s*.57,y+.035,-.17],
          [s*(.94-i*.085),y+.25-i*.17,-.76+i*.11]],
          [.105,.13,.092,.002],i===1 ? steel : cobalt,i===1 ? ice : silver,.32);
      }
      // Flared nostril ridge + jagged lip armor.
      b.orb(s*.135,.002,1.05,.052,.034,.076,obsidian);
      ridge(b,[[s*.148,.009,1.12],[s*.146,.048,1.03],[s*.192,.032,.9]],
        [.008,.022,.008],cobalt,silver,.24);
      ridge(b,[[s*.114,-.099,1.12],[s*.184,-.101,.88],[s*.213,-.116,.61],
        [s*.292,-.106,.37],[s*.405,-.091,.123],[s*.64,-.21,-.2]],
        [.008,.034,.025,.04,.072,.002],indigo,silver,.16);
      // Massive razor-fluted imperial crown horns sweeping wide and skyward!
      const path=[[s*.205,.142,.095],[s*.36,.42,-.2],
        [s*.66,.64,-.49],[s*.82,.86,-.84],[s*.76,1.22,-1.22]];
      b.tube(path,[.182,.162,.118,.058,.002],{radialSegs:16,tubularSegs:30,
        ridgeAmp:.18,ridgeCount:6,colorFn:t=>t<.35 ? obsidian : t<.68 ? steel : ice,
        energyFn:t=>.58*t*t});
      ridge(b,[[s*.168,.23,.02],[s*.21,.51,-.28],[s*.34,.78,-.74]],
        [.105,.084,.002],steel,silver,.44);
      for(let i=0;i<9;i++){
        const z=.32+.092*i, x=s*(.21-.052*z);
        const length=i===6 ? .265 : .038+.048*(i%2);
        b.tube([[x,-.108,z],[x,-.162-length*.29,z+.012],[x*.87,-.162-length,z-.042]],
          [i===6 ? .052 : .031,.016,.002],{colorFn:()=>ice,energyFn:()=>.18,radialSegs:7,tubularSegs:6});
      }
    }
  },'rime-crown');
  const jaw=joint(head,'fang-jaw',0,-.146,.091);
  smoothMesh(jaw,mat,b=>{
    ridge(b,[[0,0,-.184],[0,-.074,.16],[0,-.078,.54],[0,-.068,.88],[0,-.02,1.02]],
      [[.259,.123],[.242,.125],[.183,.066],[.15,.062],[.027,.024]],obsidian,cobalt);
    b.orb(0,.001,.438,.146,.035,.393,obsidian);
    for(const s of [-1,1]){
      ridge(b,[[s*.197,-.051,.174],[s*.174,-.099,.56],[s*.091,-.088,.95]],
        [.044,.035,.006],indigo,silver,.2);
      ridge(b,[[s*.115,-.072,.54],[s*.098,-.205,.45],[s*.065,-.42,.16]],
        [.074,.052,.004],steel,ice,.34);
      for(let i=0;i<5;i++){
        const z=.43+i*.112;
        ridge(b,[[s*.127,-.045,z],[s*.131,.025,z],[s*.136,.064,z-.025]],
          [.024,.014,.002],ice,ice,.18,5);
      }
    }
  },'ice-breath');
  return (phase,rage,windup,hit)=>{
    fury(rage);
    jaw.rotation.x=.14+.52*windup+.62*hit+.045*Math.sin(phase);
  };
}
