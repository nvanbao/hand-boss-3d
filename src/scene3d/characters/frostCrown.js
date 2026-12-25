import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { createFrostEyes } from './frostEyes.js';

const obsidian=0x0a132a, indigo=0x1c315a, cobalt=0x305888;
const silver=0xa2cce3, ice=0xd2f3ff, steel=0x567ba0;

// Each ridge tapers along the bone. A dark root separates overlapping plates
// even when viewed edge-on against the snow.
function ridge(b,points,radii,color,tip=color,glow=0,steps=12){
  b.tube(points,radii,{
    colorFn:t=>t<.18 ? indigo : t<.72 ? color : tip,
    energyFn:t=>glow*t*t, radialSegs:10,tubularSegs:steps,
    ridgeAmp:.06,ridgeCount:5
  });
}

export function createFrostCrown(head,mat) {
  const fury=createFrostEyes(head);
  smoothMesh(head,mat,b=>{
    // Continuous bridge from the occiput to the hooked upper jaw.
    b.tube([[0,0,-.38],[0,.025,-.13],[0,.043,.15],[0,.011,.38],
      [0,-.038,.62],[0,-.048,.83],[0,-.044,1.016],[0,-.119,1.109]],
      [[.172,.147],[.399,.322],[.39,.282],[.302,.19],
        [.199,.124],[.189,.113],[.157,.123],[.016,.014]],
      {colorFn:t=>t<.47 ? indigo : cobalt,radialSegs:24,tubularSegs:32,ridgeAmp:.049,ridgeCount:6});
    b.orb(0,-.126,.552,.206,.066,.479,obsidian,0,20,10);
    ridge(b,[[0,.22,-.09],[0,.319,.111],[0,.211,.393],[0,.088,.723]],
      [[.11,.084],[.122,.052],[.057,.029],[.004,.003]],silver,steel);
    ridge(b,[[0,.019,.827],[0,.081,.976],[0,.154,1.069]],
      [.063,.051,.002],silver,ice,.14);
    for(const s of [-1,1]){
      // Orbital shelf and stacked cheek blades leave the sight line open.
      b.orb(s*.27,.057,.305,.135,.089,.103,obsidian,0,20,10);
      ridge(b,[[s*.11,.106,.569],[s*.24,.11,.469],[s*.376,.184,.301],
        [s*.504,.244,.021],[s*.716,.38,-.449]],
        [.019,.048,.089,.068,.002],silver,ice,.14,18);
      ridge(b,[[s*.173,.005,.49],[s*.321,-.018,.36],[s*.413,.037,.209],
        [s*.681,.126,-.206]],[.014,.025,.056,.003],steel,silver);
      for(let i=0;i<3;i++){
        const y=.061-i*.106;
        ridge(b,[[s*.273,y,.165],[s*.417,y,.027],[s*.537,y+.023,-.16],
          [s*(.82-i*.077),y+.19-i*.156,-.679+i*.107]],
          [.099,.123,.085,.002],i===1 ? steel : cobalt,i===1 ? ice : silver,.09);
      }
      // Hooked nostril and a thin lip define the long muzzle in profile.
      b.orb(s*.135,.002,.964,.051,.032,.073,obsidian);
      ridge(b,[[s*.145,.007,1.025],[s*.142,.041,.947],[s*.185,.026,.832]],
        [.006,.018,.007],steel,silver);
      ridge(b,[[s*.116,-.099,1.034],[s*.184,-.101,.837],[s*.213,-.116,.594],
        [s*.292,-.106,.364],[s*.398,-.091,.123],[s*.614,-.197,-.18]],
        [.007,.03,.022,.037,.067,.002],steel,silver);
      // A fluted pair of horns sweeps outwards and curls back in.
      const path=[[s*.207,.137,.098],[s*.338,.377,-.183],
        [s*.58,.537,-.451],[s*.678,.694,-.784],[s*.62,.967,-1.108]];
      b.tube(path,[.167,.153,.109,.053,.002],{radialSegs:16,tubularSegs:28,
        ridgeAmp:.14,ridgeCount:6,colorFn:t=>t<.4 ? steel : t<.68 ? silver : ice,
        energyFn:t=>.19*t*t});
      ridge(b,[[s*.168,.222,.026],[s*.188,.453,-.26],[s*.279,.652,-.663]],
        [.095,.077,.002],cobalt,silver,.15);
      for(let i=0;i<9;i++){
        const z=.296+.087*i, x=s*(.214-.056*z);
        const length=i===6 ? .215 : .028+.037*(i%2);
        b.tube([[x,-.108,z],[x,-.157-length*.29,z+.012],[x*.89,-.157-length,z-.039]],
          [i===6 ? .047 : .029,.015,.002],{colorFn:()=>ice,radialSegs:7,tubularSegs:6});
      }
    }
  },'rime-crown');
  const jaw=joint(head,'fang-jaw',0,-.146,.091);
  smoothMesh(jaw,mat,b=>{
    ridge(b,[[0,0,-.184],[0,-.074,.157],[0,-.076,.518],[0,-.065,.829],[0,-.022,.941]],
      [[.259,.123],[.242,.125],[.183,.066],[.15,.062],[.027,.024]],indigo,cobalt);
    b.orb(0,.001,.438,.146,.035,.393,obsidian);
    for(const s of [-1,1]){
      ridge(b,[[s*.197,-.051,.174],[s*.174,-.099,.536],[s*.091,-.088,.885]],
        [.041,.033,.005],steel,silver);
      ridge(b,[[s*.115,-.072,.524],[s*.098,-.181,.441],[s*.069,-.363,.184]],
        [.068,.048,.004],steel,silver);
      for(let i=0;i<5;i++){
        const z=.41+i*.105;
        ridge(b,[[s*.127,-.045,z],[s*.131,.018,z],[s*.136,.05,z-.023]],
          [.022,.013,.002],ice,ice,0,5);
      }
    }
  },'ice-breath');
  return (phase,rage,windup,hit)=>{
    fury(rage);
    jaw.rotation.x=.118+.48*windup+.61*hit+.038*Math.sin(phase);
  };
}
