import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';
import { approach } from './stance.js';

const iron=0x0b1020, indigo=0x162245, jade=0x166d78, bronze=0x733512;
const gold=0xe5a43b, silk=0x8f1824, ivory=0xebd3a4, mane=0x7ea2b8;

function thunderMask(g) {
  const {loft,plate,pair,gem,disc}=g;
  const {ribbon}=regalia(g);
  loft(iron,[[-.24,.14,.17,.1],[-.05,.29,.29],[.2,.31,.27],[.36,.17,.16]],10);
  loft(jade,[[-.22,.12,.13,.16],[-.14,.21,.17,.13],[.09,.24,.17,.115]],8);
  pair(()=>{
    // Forked antlers, swept silver mane and the ridges above the eyes.
    loft(bronze,[[.12,.113,.11,.05,.19],[.31,.106,.08,.02,.33],[.43,.074,.064,-.05,.41]],7);
    loft(gold,[[.39,.08,.07,-.045,.39],[.57,.043,.038,-.1,.47],[.77,.003,.004,-.15,.42]],7);
    loft(gold,[[.41,.05,.052,-.06,.42],[.48,.031,.029,-.07,.55],[.6,.004,.004,-.08,.62]],6);
    for (let i=0;i<5;i++) {
      const y=.26-.095*i;
      ribbon(i%2 ? 0x62849d : mane,[[.16,y,-.08,.1],[.31,y+.04,-.16,.115],
        [.48+i*.025,y+.14-i*.045,-.26,.078],[.56+i*.043,y+.34-i*.084,-.39,.002]],ivory);
    }
    plate(ENERGY,[[.027,.025,.301],[.228,.083,.233],[.158,-.007,.287]],[.107,.026,.326]);
    ribbon(gold,[[.012,.048,.318,.023],[.11,.109,.31,.049],[.24,.13,.24,.045],[.37,.24,.09,.002]],ivory);
    plate(0x239795,[[.058,-.038,.318],[.268,.044,.195],[.197,-.12,.237]],[.167,-.049,.33],.051);
    loft(ivory,[[-.2,.039,.042,.32,.138],[-.105,.025,.026,.365,.16],[-.064,.001,.001,.34,.18]],6);
    ribbon(mane,[[0,-.088,.397,.023],[.073,-.069,.37,.028],[.18,-.11,.362,.014],[.32,-.051,.25,.001]]);
    disc(gold,.26,-.105,.16,.044,.027);
  });
  gem(jade,0,-.034,.316,.073,.1,.089);
  gem(gold,0,.205,.257,.12,.206,.06);
  gem(ENERGY,0,.208,.319,.049,.102);
  loft(iron,[[-.37,.021,.017,.25],[-.206,.128,.071,.254],[-.18,.13,.069,.245]],7);
}

function drumWheel(g) {
  const {disc,gem}=g, {ring,studs,ribbon}=regalia(g);
  ring(bronze,0,0,0,1.31,.062,64);
  ring(gold,0,0,.024,1.27,.014,64);
  for (let i=0;i<8;i++) {
    const a=(i+.5)*Math.PI/4, x=1.29*Math.cos(a), y=1.29*Math.sin(a);
    disc(silk,x,y,.028,.258,.074,20);
    disc(gold,x,y,.11,.238,.027,20);
    disc(iron,x,y,.14,.217,.021,20);
    studs(ivory,x,y,.156,.194,12,.012);
    // Three hooked spirals on each drum skin.
    for (let k=0;k<3;k++) {
      const t=a+k*2*Math.PI/3;
      ribbon(ENERGY,Array.from({length:7},(_,j)=>{
        const r=.065+j*.014;
        return [x+r*Math.cos(t+j*.36),y+r*Math.sin(t+j*.36),.17,.036-j*.0056];
      }));
    }
    // Crackling lightning-bolt spear rays shooting outward from every Raijin war drum!
    const bx = 1.56*Math.cos(a), by = 1.56*Math.sin(a);
    const tx = 1.92*Math.cos(a+.06), ty = 1.92*Math.sin(a+.06);
    const sx = -Math.sin(a)*.06, sy = Math.cos(a)*.06;
    g.plate(ENERGY,[[bx-sx,by-sy,.04],[tx,ty,.02],[bx+sx,by+sy,.04]],[(bx+tx)/2,(by+ty)/2,.09]);
    g.plate(gold,[[1.38*Math.cos(a)-sx*.8,1.38*Math.sin(a)-sy*.8,.01],[bx,by,.02],[1.38*Math.cos(a)+sx*.8,1.38*Math.sin(a)+sy*.8,.01]],[1.46*Math.cos(a),1.46*Math.sin(a),.07]);
    gem(gold,1.28*Math.cos(a+.393),1.28*Math.sin(a+.393),.016,.045,.057);
  }
}

function halberd({loft,plate,pair,gem}) {
  loft(iron,[[-1.08,.035,.035],[.76,.048,.048]]);
  for (const y of [-1.05,-.32,.17,.56,.7]) loft(gold,[[y,.062,.062],[y+.056,.064,.064]]);
  loft(indigo,[[.62,.065,.058],[.84,.16,.12],[1.14,.078,.052],[1.56,.002,.002]],6);
  gem(ENERGY,0,.88,.125,.068,.175);
  pair(()=>{
    // Twin sweeping storm-trident crescent blades + blazing plasma edge!
    plate(gold,[[.048,.66,.055],[.31,.86,.01],[.42,1.24,-.04],[.2,1.02,.04],[.068,.98,.07]],
      [.2,.92,.1],.085);
    plate(ENERGY,[[.075,.92,.08],[.34,1.32,0],[.15,1.02,.075]],[.18,1.08,.09]);
    plate(gold,[[.04,.58,.04],[.22,.46,.02],[.14,.7,.05]],[.14,.58,.08],.04);
  });
}

export function createStormLord(parent) {
  const root=joint(parent,'storm-lord');
  const material=createArmorMaterial(0x72eaff);
  const trunk=joint(root,'storm-trunk',0,1.47);
  const head=joint(trunk,'thunder-mask',0,.75,.18);
  const core=joint(trunk,'storm-core',0,.184,.47);
  const wheel=joint(trunk,'raijin-drums',0,.38,-.58);
  armor(head,material,thunderMask);
  armor(wheel,material,drumWheel);
  armor(trunk,material,g=>{
    const {loft,plate,pair,gem,disc}=g, {ribbon,studs}=regalia(g);
    loft(iron,[[-.38,.35,.227],[-.11,.39,.31],[.28,.61,.363],[.47,.48,.321],[.59,.2,.19]],10);
    for (let i=0;i<4;i++) {
      const y=-.65+i*.146,w=.543-i*.05;
      loft(i===3 ? silk : indigo,[[y,w,.31],[y+.158,w-.035,.277]],10);
      loft(i===3 ? gold : bronze,[[y,w+.011,.32],[y+.031,w+.009,.317]],10);
    }
    pair(()=>{
      for (let i=0;i<3;i++) {
        const y=.046+i*.125;
        ribbon(i===2 ? jade : indigo,[[.081,y,.36,.081],[.36,y+.07,.326,.094],[.618,y+.16,.134,.033]],gold);
      }
      // Split skirt, bent knees and cloud boots.
      loft(iron,[[-1.28,.129,.152,-.05,.427],[-.86,.204,.204,.094,.35],[-.42,.18,.19,0,.22]]);
      loft(indigo,[[-1.38,.188,.28,.07,.445],[-1.25,.183,.237,.09,.43],[-1.06,.131,.171,.003,.404]]);
      loft(gold,[[-1.39,.191,.287,.07,.445],[-1.347,.19,.284,.072,.445]]);
      // Articulated greaves with narrow brass edges over the instep.
      for (let k=0;k<3;k++) {
        const y=-1.31+k*.095, x=.448-k*.018;
        const z=.364-k*.032;
        plate(k===1 ? jade : iron,[[x-.157,y+.065,z-.057],[x,y+.118,z],[x+.152,y+.065,z-.055],
          [x+.111,y-.021,z],[x,y-.048,z+.032],[x-.113,y-.022,z]],[x,y+.057,z+.054],.041);
        ribbon(gold,[[x-.13,y,z,.009],[x,y-.043,z+.042,.016],[x+.123,y,z,.01]]);
      }
      gem(jade,.366,-.88,.302,.16,.209,.068);
      gem(gold,.366,-.88,.371,.079,.11);
      plate(jade,[[.21,-.241,.266],[.457,-.253,.132],[.783,-.778,.085],[.438,-.728,.21]],
        [.456,-.555,.293],.1);
      ribbon(gold,[[.222,-.267,.29,.018],[.47,-.724,.234,.025],[.783,-.778,.109,.01]]);
      ribbon(silk,[[.12,-.335,.321,.041],[.231,-.437,.318,.058],[.274,-.702,.297,.032],
        [.264,-.853,.237,.002]],gold);
      for (let j=0;j<3;j++) {
        const x=.606+j*.074, y=.403-j*.13;
        loft(j===0 ? jade : indigo,[[y-.126,.276,.289,0,x],[y,.302,.312,0,x],[y+.125,.221,.223,0,x]],8);
        loft(gold,[[y-.092,.29,.309,0,x],[y-.057,.307,.321,0,x]]);
        for (let i=-1;i<=1;i++) disc(gold,x+.106*i,y-.031,.32-.028*Math.abs(i),.02,.015,7);
      }
    });
    disc(bronze,0,.184,.37,.236,.061);
    studs(gold,0,.184,.43,.194,12,.018);
    disc(iron,0,.184,.436,.161,.034);
    gem(ENERGY,0,.185,.481,.099,.152,.05);
    gem(gold,0,-.344,.343,.146,.182);
    gem(silk,0,-.344,.37,.12,.137);
    gem(ENERGY,0,-.344,.399,.048,.071);
  });
  const arms=[-1,1].map(side=>{
    const arm=joint(trunk,'storm-gauntlet',side*.737,.273,.052);
    armor(arm,material,({loft,gem})=>{
      loft(iron,[[-.53,.142,.15,.472,side*.297],[-.425,.198,.202,.128,side*.174],[0,.194,.21]]);
      loft(jade,[[-.527,.152,.152,.454,side*.287],[-.349,.232,.185,.258,side*.256]]);
      gem(gold,side*.252,-.417,.574,.103,.124);
      loft(iron,[[-.614,.13,.122,.609,side*.317],[-.35,.134,.142,.617,side*.317]]);
      for (let i=0;i<4;i++) gem(bronze,side*(.22+.061*i),-.476,.755,.034,.065);
    });
    const holder=joint(arm,'raijin-halberd',side*.317,-.49,.616);
    armor(holder,material,halberd);
    return {arm,holder,side};
  });
  return {root,head,core,material,update({time,dt,windup,rage,strike,fallen,stunned,action}) {
    const breath=Math.sin(time*2.4);
    const tf=action.transform || 0;
    const plunge=action.intro?.fold || 0, crash=action.intro?.impact || 0;
    const spark=action.intro?.swing || 0;
    // Unique Phase-2: levitates high, turbo-spins thunder wheel, crosses halberds into X-slash!
    trunk.position.y=approach(trunk.position.y,fallen ? .48 : 1.47+.045*breath+.58*tf+.16*rage,9,dt);
    trunk.rotation.x=approach(trunk.rotation.x,fallen ? 1.17 : stunned ? .4 : strike ? .24 : -.095*windup-.16*tf,10,dt);
    trunk.rotation.y=approach(trunk.rotation.y,tf*Math.sin(time*7)*.42,10,dt);
    head.rotation.y=.114*Math.sin(time*1.39);
    head.rotation.x=stunned ? .42 : -.09*windup-.15*tf;
    wheel.rotation.z+=dt*(.19+.52*rage+windup+tf*5.2+spark*8);
    wheel.scale.setScalar(1+rage*.16+.08*windup+.24*tf);
    for (const {arm,holder,side} of arms) {
      const lead=side===action.side;
      arm.rotation.x=approach(arm.rotation.x,-.08-.045*breath-windup*(lead ? 1.32 : .48)
        -action.hit*(lead ? .78 : .33)-tf*1.15-1.55*plunge-.47*crash,17,dt);
      arm.rotation.y=side*(.27*windup-.57*action.hit-tf*.72);
      holder.rotation.x=approach(holder.rotation.x,(lead ? 2.41 : 1.28)*action.hit+.44*windup+tf*.85+2.31*crash,24,dt);
      holder.rotation.z=-side*(.59+rage*.12+.15*windup-.56*action.hit+tf*.85-1.52*plunge+.69*spark);
    }
  }};
}
