import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { foxInlay, heartInlay, bladeInlay } from './heroInlays.js';
import { createScarf } from './scarf.js';

const PEARL = 0xbdcfe3;
const STEEL = 0x92add2;
const INK = 0x091328;
const BLUE = 0x2452bc;
const GOLD = 0xffb639;
const SILK = 0xff382c;

function mask(g) {
  const { loft, plate, pair, gem }=g;
  foxInlay(g);
  loft(INK, [[-.21,.095,.12,.06],[-.09,.214,.23],[.12,.237,.22],[.245,.14,.14]]);
  loft(PEARL, [[.06,.243,.234],[.16,.228,.217],[.245,.143,.155],[.275,.055,.075]]);
  // Lower muzzle and the central ridge between the eye sockets.
  plate(PEARL, [[0,.16,.226],[-.068,.012,.24],[-.155,-.08,.19],[0,-.213,.19],[.155,-.08,.19],[.068,.012,.24]], [0,-.066,.296]);
  gem(INK,0,-.073,.296,.041,.021);
  gem(GOLD,0,.153,.242,.058,.099);
  gem(ENERGY,0,.155,.266,.019,.048);
  pair(() => {
    // Swept ears with a dark inlay, gold inner rim and red tip.
    loft(PEARL, [[.095,.115,.127,-.025,.17],[.25,.092,.096,-.03,.228],[.408,.035,.033,-.06,.284],[.465,.006,.01,-.09,.306]], 5);
    plate(INK, [[.15,.152,.112],[.289,.196,.072],[.297,.429,-.023]], [.23,.249,.085]);
    plate(GOLD, [[.203,.199,.115],[.262,.223,.107],[.285,.365,.035]], [.25,.265,.1]);
    plate(PEARL, [[.035,.094,.239],[.136,.204,.171],[.244,.155,.11],[.297,.031,.133],[.21,.045,.192],[.045,.013,.248]], [.148,.097,.245],.04);
    plate(ENERGY, [[.046,-.007,.243],[.186,.039,.195],[.15,-.017,.21],[.081,-.044,.234]], [.115,-.003,.235]);
    plate(PEARL, [[.056,-.054,.245],[.191,-.018,.2],[.266,.003,.14],[.216,-.155,.11],[.09,-.181,.177]], [.162,-.079,.227],.075);
    plate(SILK, [[.105,-.097,.244],[.24,-.037,.186],[.203,-.097,.201]], [.179,-.086,.231]);
    plate(GOLD, [[.197,-.127,.149],[.274,.034,.02],[.31,-.21,-.074]], [.25,-.084,.085],.085);
    // Side and rear helmet fins are visible over the shoulder in battle.
    loft(BLUE, [[-.225,.048,.075,-.147,.218],[-.043,.085,.161,-.13,.167],[.115,.058,.12,-.098,.166]], 6);
  });
  loft(GOLD, [[-.12,.04,.014,-.235],[.04,.072,.025,-.227],[.192,.024,.02,-.205]], 5);
}

function cuirass(g) {
  const { loft, plate, pair, gem }=g;
  heartInlay(g);
  loft(INK, [[-.08,.213,.17],[.2,.186,.156],[.52,.344,.216],[.691,.335,.198],[.75,.125,.123]]);
  for (let i=0; i<3; i++) {
    const y = .047+i*.112;
    loft(i===0 ? GOLD : BLUE, [[y,.223,.176],[y+.07,.236+i*.017,.181+i*.008]], 8);
  }
  pair(() => {
    plate(PEARL, [[0,.54,.245],[.241,.71,.149],[.395,.645,.085],[.31,.414,.151],[.113,.31,.195],[0,.4,.228]], [.211,.542,.26],.115);
    plate(BLUE, [[.02,.438,.275],[.277,.586,.264],[.214,.449,.259],[.078,.376,.255]], [.145,.46,.285]);
    plate(GOLD, [[.079,.352,.254],[.322,.471,.218],[.15,.325,.214]], [.172,.378,.257]);
    // Hip guards fan out over the thigh instead of intersecting the joints.
    loft(BLUE, [[-.215,.103,.179,0,.307],[-.037,.102,.19,0,.269],[.113,.058,.127,0,.209]], 6);
    plate(PEARL, [[.142,.054,.192],[.285,.071,.135],[.351,-.19,.151],[.206,-.14,.201]], [.263,-.043,.197],.05);
    plate(STEEL, [[0,.54,-.235],[.346,.706,-.099],[.289,.411,-.167],[.081,.271,-.222]], [.213,.512,-.249],-.056);
  });
  gem(INK,0,.445,.274,.141,.176);
  gem(GOLD,0,.445,.297,.109,.133);
  gem(ENERGY,0,.445,.319,.079,.092);
  gem(GOLD,0,.435,-.277,.13,.178,-.048);
  gem(ENERGY,0,.435,-.332,.075,.113,-.02);
  // Rolled scarf collar.
  loft(0xa41027, [[.666,.202,.189],[.743,.269,.244],[.842,.179,.156]], 10);
  loft(SILK, [[.704,.217,.229,.028],[.758,.281,.26],[.805,.249,.231]], 10);
}

function arm(torso, material, side) {
  const shoulder = joint(torso, 'shoulder', side*.39,.636);
  armor(shoulder, material, ({ loft, plate }) => {
    loft(INK, [[-.448,.08,.083],[-.258,.106,.115],[-.06,.124,.136],[.058,.111,.121]]);
    loft(BLUE, [[-.231,.124,.134],[-.025,.213,.217,0,side*.046],[.094,.125,.163]]);
    loft(PEARL, [[-.079,.213,.229,0,side*.062],[.041,.186,.215,0,side*.056],[.142,.08,.146]]);
    loft(GOLD, [[-.116,.201,.217,0,side*.059],[-.079,.216,.232,0,side*.06]]);
    plate(ENERGY, [[-.098,.016,.221],[.105,-.003,.213],[.069,-.048,.236]], [0,-.023,.249]);
  });
  const elbow = joint(shoulder,'elbow',0,-.399);
  armor(elbow, material, ({ loft, gem }) => {
    loft(INK, [[-.415,.087,.102],[-.19,.116,.119],[-.065,.098,.1],[.043,.07,.075]]);
    loft(PEARL, [[-.333,.102,.118],[-.139,.146,.158],[-.042,.116,.12]], 7);
    loft(BLUE, [[-.207,.132,.144],[-.162,.148,.159]], 7);
    loft(GOLD, [[-.353,.119,.128],[-.299,.121,.125]]);
    gem(ENERGY,0,-.159,.172,.043,.116);
  });
  const hand = joint(elbow,'hand',0,-.393);
  armor(hand, material, ({ loft }) => {
    loft(INK, [[-.173,.068,.088],[-.095,.096,.111],[.012,.084,.08]]);
    for (let i=0; i<4; i++) {
      const z = -.078+i*.05;
      loft(STEEL, [[-.166,.037,.022,z,-side*.04],[-.095,.056,.024,z,-side*.057]],5);
    }
    loft(BLUE, [[-.13,.036,.058,.061,side*.077],[-.026,.048,.066,.045,side*.054]]);
  });
  return { shoulder, elbow, hand, side };
}

function leg(root, material, side) {
  const hip = joint(root,'hip',side*.152,1.061);
  armor(hip, material, ({ loft }) => {
    loft(INK, [[-.512,.091,.096],[-.34,.128,.149],[-.101,.144,.164],[.06,.113,.12]]);
    loft(BLUE, [[-.374,.123,.139],[-.176,.152,.168]], 7);
    loft(STEEL, [[-.376,.127,.142],[-.339,.133,.15]], 7);
  });
  const knee = joint(hip,'knee',0,-.461);
  armor(knee, material, ({ loft, gem }) => {
    loft(INK, [[-.475,.101,.115],[-.228,.134,.141],[.065,.116,.12]]);
    loft(PEARL, [[-.41,.104,.123],[-.161,.154,.164,-.032],[-.044,.125,.148]], 7);
    loft(BLUE, [[-.165,.151,.162,-.034],[-.04,.143,.167],[.077,.109,.14]], 7);
    gem(GOLD,0,-.017,.155,.113,.144,.06);
    gem(ENERGY,0,-.022,.219,.038,.076);
    loft(ENERGY, [[-.381,.112,.134],[-.348,.118,.14]]);
  });
  const foot = joint(knee,'foot',0,-.448);
  armor(foot, material, ({ loft }) => {
    loft(INK, [[-.124,.137,.235,.084],[-.069,.148,.24,.084],[.033,.121,.161,.029]]);
    loft(BLUE, [[-.067,.148,.245,.087],[.011,.141,.216,.089],[.108,.112,.145]]);
    loft(PEARL, [[-.058,.13,.128,.209],[.023,.104,.117,.167],[.055,.083,.062,.111]]);
    loft(GOLD, [[-.097,.143,.248,.085],[-.068,.149,.25,.086]]);
  });
  return { hip, knee, foot, side };
}

function katana(hand, material) {
  const sword = joint(hand,'dawnblade',0,-.103,.017);
  armor(sword, material, g => {
    const {loft,plate}=g;
    bladeInlay(g);
    loft(INK,[[-.222,.038,.037],[.24,.041,.04]]);
    for (const y of [-.222,.17,.229]) loft(GOLD,[[y,.052,.052],[y+.034,.05,.05]]);
    loft(GOLD,[[.19,.122,.067],[.236,.153,.063],[.265,.094,.046]],6);
    plate(BLUE,[[-.065,.249,.022],[.067,.249,.022],[.105,1.317,.018],[.018,1.561,.008],[-.052,1.075,.019]], [0,.874,.052],.055);
    plate(ENERGY,[[-.066,.255,.036],[-.026,.257,.043],[-.012,1.218,.041],[.018,1.561,.018],[-.064,1.079,.038]],[-.042,.821,.063],.083);
    plate(PEARL,[[.059,.274,.031],[.086,.257,.03],[.115,1.316,.026],[.018,1.561,.016],[.075,1.308,.028]],[.083,.876,.035],.065);
  });
  return sword;
}

export function createFoxKnight(root) {
  const material = createArmorMaterial(0x20eaff, .78);
  const torso = joint(root,'cuirass',0,1.06);
  const head = joint(torso,'fox-mask',0,1.006,.041);
  armor(torso,material,cuirass);
  armor(head,material,mask);
  const core = joint(torso,'heart',0,.445,.323);
  const arms = [-1,1].map(side => arm(torso,material,side));
  const legs = [-1,1].map(side => leg(root,material,side));
  const sword = katana(arms[0].hand,material);
  const scarf = createScarf(torso,material);
  const wings = [];
  const drones = [];
  for (const side of [-1,1]) {
    const drone = joint(root,'sentinel');
    armor(drone,material,({loft,gem}) => {
      loft(GOLD,[[-.139,.008,.013],[-.038,.075,.074],[.107,.045,.048],[.17,.007,.008]],5);
      gem(ENERGY,0,0,.084,.055,.092);
      gem(ENERGY,0,0,-.084,.055,.092,-.023);
    });
    drones.push(drone);
    for (let tier=0; tier<3; tier++) {
      const wing = joint(torso,'pinion',side*.18,.534-tier*.106,-.188);
      armor(wing,material,({plate})=>{
        plate(BLUE,[[-.085,0,0],[.12,.053,0],[.117,.49,-.12],[0,.934,-.29],[-.096,.404,-.19]], [0,.398,-.069],.074);
        plate(ENERGY,[[-.026,.093,-.108],[.054,.368,-.181],[0,.953,-.306],[-.068,.399,-.255]],[-.018,.424,-.249],.057);
        plate(PEARL,[[.053,.119,.018],[.119,.089,.016],[.124,.426,-.085],[0,.935,-.288]],[.092,.389,-.049],.063);
      });
      wings.push({wing,side,tier});
    }
  }
  return { torso, head, core, arms, legs, sword, scarf, wings, drones, material };
}
