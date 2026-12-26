import { regalia } from './regalia.js';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';

const OBSIDIAN = 0x0e091b;
const IRON = 0x2b2042;
const EDGE = 0x735699;
const CRIMSON = 0x8f0d26;
const SCARLET = 0xd92028;
const GOLD = 0xe08620;
const BONE = 0xf2cb88;

function demon(g) {
  const {loft,plate,pair,gem}=g, {ribbon,ring}=regalia(g);
  pair(()=>{
    ring(GOLD,.287,-.146,.145,.073,.018,16);
    gem(SCARLET,.287,-.255,.15,.028,.066);
    for (let i=0;i<4;i++) {
      const y=.186-i*.092;
      ribbon(i%2 ? IRON : CRIMSON,[[.15,y,-.072,.066],[.282,y+.04,-.132,.081],
        [.39,y+.114,-.235,.043],[.415+i*.036,y+.262-i*.038,-.26,.002]],GOLD);
    }
  });
  loft(OBSIDIAN, [[-.226,.144,.164,.065],[-.097,.236,.23,.024],[.068,.254,.224],[.212,.186,.177],[.265,.095,.117]], 9);
  loft(CRIMSON, [[-.248,.068,.08,.169],[-.18,.183,.12,.153],[-.114,.204,.097,.113]], 7);
  pair(() => {
    // Heavy brow, long cheekbones, split jaw and two pairs of ivory fangs.
    plate(CRIMSON, [[.011,.002,.23],[.043,.194,.2],[.211,.153,.142],[.312,.227,.052],[.219,.025,.186]], [.17,.112,.252],.1);
    plate(GOLD, [[.024,.028,.248],[.112,.113,.267],[.307,.183,.11],[.157,.047,.251]], [.131,.076,.283]);
    plate(ENERGY, [[.031,-.018,.257],[.203,.036,.215],[.165,-.039,.229],[.091,-.064,.257]], [.115,-.011,.281]);
    plate(SCARLET, [[.068,-.086,.261],[.191,-.038,.229],[.286,.009,.139],[.201,-.174,.145],[.161,-.111,.225]], [.182,-.077,.237],.09);
    loft(BONE, [[-.213,.036,.031,.248,.135],[-.141,.037,.038,.282,.159],[-.055,.004,.006,.319,.193]], 6);
    loft(GOLD, [[-.171,.005,.006,.292,.066],[-.098,.026,.024,.28,.071]], 5);
    loft(IRON, [[-.314,.011,.024,-.027,.285],[-.086,.096,.15,.003,.226],[.106,.089,.161,-.047,.207]], 6);
  });
  gem(CRIMSON,0,-.059,.265,.066,.079,.078);
  gem(GOLD,0,.143,.242,.09,.153,.046);
  gem(OBSIDIAN,0,.145,.29,.065,.105);
  gem(ENERGY,0,.15,.313,.033,.077);
  gem(GOLD,0,-.211,.285,.072,.078);
}

function breastplate({ loft, pair, plate, gem, disc }) {
  loft(OBSIDIAN, [[-.094,.247,.205],[.11,.295,.199],[.434,.483,.299],[.647,.519,.276],[.773,.216,.174]]);
  for (let i=0; i<3; i++) {
    const y = -.043 + i*.112;
    loft(i ? IRON : GOLD, [[y,.268+i*.033,.208+i*.021],[y+.081,.316+i*.04,.237+i*.02]]);
  }
  pair(() => {
    plate(IRON, [[.03,.648,.277],[.43,.774,.153],[.598,.527,.121],[.374,.259,.207],[.137,.168,.264]], [.301,.511,.348],.178);
    plate(CRIMSON, [[.041,.628,.301],[.49,.778,.182],[.49,.559,.261],[.261,.432,.38]], [.26,.62,.378],.071);
    plate(GOLD, [[.089,.669,.325],[.496,.797,.196],[.302,.672,.375]], [.262,.71,.356]);
    plate(ENERGY, [[.277,.448,.38],[.514,.576,.256],[.341,.43,.346],[.205,.232,.321]], [.328,.46,.364]);
    // Swept abyssal shogun collar wing-blades + glowing hellfire prayer-orb necklace (juzu)!
    plate(OBSIDIAN,[[.16,.66,-.04],[.68,1.08,-.28],[.78,.72,-.18],[.42,.58,-.04]],[.48,.78,-.04],.12);
    plate(GOLD,[[.24,.72,-.04],[.68,1.08,-.28],[.54,.84,-.12]],[.48,.88,-.06]);
    plate(ENERGY,[[.32,.74,-.04],[.62,.98,-.22],[.5,.78,-.12]],[.46,.82,-.05]);
    for (let b=0;b<3;b++) {
      const bx = .15 + b*.135, by = .66 - b*.065, bz = .35 - b*.06;
      gem(GOLD,bx,by,bz,.062,.062,.05);
      gem(ENERGY,bx,by,bz+.048,.032,.032,.03);
    }
    // Segmented thigh tassets and crimson side panels.
    for (let i=0;i<3;i++) {
      const y = .053 - i*.117;
      const x = .063*i;
      plate(i===1 ? CRIMSON : IRON, [[.192+x,y,.231],[.407+x,y,.149],[.559+x,y-.181,.064],[.218+x,y-.138,.243]], [.347+x,y-.082,.247],.273);
      plate(GOLD, [[.229+x,y-.114,.259],[.497+x,y-.135,.163],[.544+x,y-.181,.105],[.233+x,y-.139,.254]], [.349+x,y-.143,.216]);
    }
  });
  loft(CRIMSON, [[-.439,.099,.05,.228],[-.14,.183,.056,.234],[.016,.176,.045,.212]], 6);
  gem(GOLD,0,-.175,.303,.074,.155);
  disc(OBSIDIAN,0,.416,.346,.243,.069);
  disc(GOLD,0,.416,.42,.205,.025);
  disc(IRON,0,.416,.45,.17,.019);
  disc(ENERGY,0,.416,.473,.139,.035);
}

function arm(torso, material, side) {
  const shoulder = joint(torso,'shoulder',side*.602,.563);
  armor(shoulder, material, ({loft,gem}) => {
    loft(OBSIDIAN, [[-.462,.131,.137],[-.206,.166,.171],[.036,.192,.194]]);
    loft(IRON, [[-.347,.14,.149],[-.264,.194,.19],[-.064,.189,.181]],7);
    loft(GOLD, [[-.371,.15,.154],[-.324,.153,.177]]);
    gem(ENERGY,0,-.232,.205,.038,.089);
  });
  const mantle = joint(torso,'mantle',side*.486,.676);
  armor(mantle,material,({loft,plate,disc}) => {
    loft(IRON, [[-.272,.217,.252,0,side*.191],[-.102,.314,.301,0,side*.178],[.106,.249,.241,0,side*.143],[.184,.087,.156,0,side*.064]],7);
    loft(GOLD, [[-.147,.308,.305,0,side*.176],[-.104,.33,.321,0,side*.19]]);
    loft(CRIMSON, [[-.102,.33,.312,0,side*.183],[.117,.269,.265,0,side*.168],[.197,.109,.129,0,side*.082]],7);
    plate(SCARLET, [[side*.139,.14,.243],[side*.59,.324,.017],[side*.419,-.059,.175],[side*.148,-.097,.319]], [side*.308,.071,.284],.19);
    // Towering swept oni shoulder war-horns + glowing plasma ridge
    loft(OBSIDIAN,[[.08,.1,.1,.02,side*.32],[.42,.075,.075,-.08,side*.56],[.74,.01,.01,-.18,side*.72]],6);
    loft(GOLD,[[.18,.09,.09,-.01,side*.39],[.52,.045,.045,-.12,side*.61]],5);
    plate(ENERGY,[[side*.2,.16,.24],[side*.58,.35,.04],[side*.52,.26,.09],[side*.2,.1,.26]],[side*.38,.22,.22]);
    // Recessed cannon with nested barrel.
    const x = side*.152;
    disc(OBSIDIAN,x,.005,.337,.144,.027);
    disc(GOLD,x,.005,.366,.113,.024);
    disc(OBSIDIAN,x,.005,.391,.09,.014);
    disc(ENERGY,x,.005,.411,.058,.025);
  });
  const elbow = joint(shoulder,'elbow',0,-.434);
  armor(elbow,material,({loft,gem}) => {
    loft(OBSIDIAN, [[-.517,.153,.155],[-.16,.208,.207],[.045,.127,.13]]);
    loft(CRIMSON, [[-.395,.184,.202],[-.137,.241,.245],[.043,.185,.174]],7);
    loft(IRON, [[-.28,.235,.225],[-.122,.254,.252],[-.06,.226,.225]],7);
    loft(GOLD, [[-.463,.191,.192],[-.394,.205,.212]],8);
    loft(ENERGY, [[-.386,.191,.202],[-.358,.195,.214]]);
    gem(GOLD,0,-.193,.266,.118,.191,.063);
    gem(ENERGY,0,-.19,.331,.06,.124);
    loft(EDGE, [[-.263,.091,.124,0,side*.154],[.048,.071,.089,0,side*.237],[.316,.008,.009,-.09,side*.302]],5);
  });
  const hand = joint(elbow,'claw',0,-.52);
  armor(hand,material,({loft,plate})=>{
    // Crescent blades mounted outside the claws, carried through the strike.
    const curve = points => points.map(([x,y,z])=>[side*x,y,z]);
    plate(CRIMSON,curve([[.12,.27,0],[.43,.45,.02],[.56,.19,.14],
      [.52,-.27,.24],[.18,-.75,.46],[.31,-.23,.25],[.24,.08,.12]]),
      [side*.39,-.06,.31],.074);
    plate(GOLD,curve([[.43,.45,.02],[.59,.19,.14],[.55,-.27,.24],[.18,-.75,.46],
      [.48,-.24,.27],[.51,.18,.19]]),[side*.545,.01,.22],.05);
    plate(ENERGY,curve([[.29,.13,.24],[.414,.15,.26],[.323,-.31,.35]]),
      [side*.354,.02,.332]);
    loft(OBSIDIAN,[[-.155,.149,.134,.021],[-.045,.171,.171],[.044,.135,.14]]);
    for (let i=-1;i<=1;i++) {
      const x=i*.11;
      const tip = -.398 + Math.abs(i)*.038;
      loft(IRON, [[-.211,.053,.061,.111,x*1.18],[-.134,.063,.084,.088,x],[-.039,.046,.051,.091,x]],6);
      loft(BONE, [[tip,.005,.005,.012,x*.88],[-.272,.041,.049,.109,x*1.14],[-.206,.048,.059,.107,x*1.18]],6);
    }
    loft(GOLD,[[-.249,.007,.009,.036,-side*.177],[-.132,.061,.059,-.045,-side*.215],[-.018,.054,.061,-.041,-side*.121]],6);
  });
  return { shoulder, elbow, hand, mantle, side };
}

function leg(root, material, side) {
  const hip = joint(root,'hip',side*.242,1.045);
  armor(hip,material,({loft})=>{
    loft(OBSIDIAN,[[-.469,.146,.161],[-.181,.185,.188],[.064,.145,.143]]);
    loft(IRON,[[-.376,.166,.175],[-.175,.214,.212]]);
  });
  const knee = joint(hip,'knee',0,-.431);
  armor(knee,material,({loft,gem})=>{
    loft(IRON,[[-.472,.137,.171],[-.168,.211,.221,-.038],[.023,.157,.184]]);
    loft(GOLD,[[-.401,.167,.183],[-.359,.17,.186]]);
    loft(CRIMSON,[[-.219,.169,.197],[-.021,.227,.246],[.097,.146,.154]]);
    gem(GOLD,0,-.015,.249,.137,.179,.084);
    gem(ENERGY,0,-.015,.334,.046,.104);
  });
  const foot = joint(knee,'foot',0,-.409);
  armor(foot,material,({loft})=>{
    loft(OBSIDIAN,[[-.146,.212,.318,.118],[-.054,.221,.321,.119],[.117,.155,.167]]);
    loft(CRIMSON,[[-.072,.218,.319,.104],[.009,.206,.284,.087],[.065,.183,.21]]);
    for (let i=-1;i<=1;i++) loft(GOLD,[[-.126,.067,.111,.377,i*.139],[-.053,.059,.096,.348,i*.134],[.031,.021,.043,.25,i*.126]],5);
  });
  return { hip, knee, foot, side };
}

export function createOniLord(root) {
  const material = createArmorMaterial(0xff234e);
  const torso = joint(root,'carapace',0,1.027);
  const head = joint(torso,'oni-mask',0,.938,.121);
  armor(head,material,demon);
  armor(torso,material,breastplate);
  const core = joint(torso,'heart',0,.416,.514);
  armor(core,material,({gem}) => {
    gem(OBSIDIAN,0,0,0,.078,.121,.024);
    gem(ENERGY,0,0,.028,.035,.091);
  });
  const arms = [-1,1].map(side=>arm(torso,material,side));
  const legs = [-1,1].map(side=>leg(root,material,side));
  const horns = [];
  const blades = [];
  for (const side of [-1,1]) {
    const horn = joint(head,'horn',side*.2,.086);
    armor(horn,material,({loft})=>{
      loft(GOLD, [[-.04,.095,.121],[.084,.096,.101,.006,side*.125],[.238,.06,.065,-.013,side*.212],[.404,.038,.037,.003,side*.207],[.576,.005,.005,.11,side*.144]],7);
      loft(SCARLET, [[.035,.104,.124,.003,side*.082],[.087,.104,.112,.006,side*.125]]);
    });
    horns.push({horn,side});
    for (let i=0;i<2;i++) {
      const blade = joint(torso,'rail-blade',side*(.63+i*.284),.319-i*.267,-.29);
      armor(blade,material,({plate})=>{
        if (i===1) {
          // Segmented sail folds as the back blades spread in phase two.
          for (let feather=0;feather<4;feather++) {
            const y = .12+feather*.24;
            const reach = side*(.86-.089*feather);
            plate(feather%2 ? CRIMSON : OBSIDIAN,
              [[0,y,-.04],[reach,y-.51,-.23],[reach*.71,y-.08,-.15],[0,y+.18,0]],
              [reach*.42,y-.05,.04],.06);
            plate(SCARLET,[[0,y+.16,0],[reach*.71,y-.08,-.15],[reach,y-.51,-.23]],
              [reach*.57,y-.14,-.03]);
          }
        }
        plate(IRON,[[-.124,.073,0],[0,-.218,0],[.106,.12,0],[0,1.146,-.04]],[0,.342,.087],.112);
        plate(GOLD,[[-.127,.084,.026],[-.064,.137,.061],[0,1.158,-.024]],[-.068,.414,.057],.08);
        plate(ENERGY,[[0,-.056,.085],[.047,.141,.093],[0,.988,.017],[-.04,.141,.091]], [0,.287,.121]);
      });
      blades.push({blade,side,tier:i});
    }
  }
  return {material,torso,head,core,arms,legs,horns,blades};
}
