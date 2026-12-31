import { armor, ENERGY } from './armorGeometry.js';
import { regalia } from './regalia.js';
import { sunForge } from './sunForge.js';

const ink=0x1e111a, steel=0x4d2433, red=0xaa2515, gold=0xd88b41, ivory=0xffe2ae;

// Nested cheek plates leave the eyes in a recessed band across the face.
export function flameVisor(g) {
  const {loft,pair,plate,gem}=g;
  const {ribbon}=regalia(g);
  loft(ink,[[-.21,.125,.11,.08],[-.07,.218,.21,.015],[.14,.235,.216],[.28,.133,.127]],12);
  loft(red,[[.092,.254,.231],[.184,.23,.218],[.282,.14,.145],[.315,.052,.065]],12);
  loft(steel,[[-.216,.083,.074,.174],[-.116,.16,.118,.162],[-.046,.17,.085,.17]],10);
  pair(()=>{
    // Echo the rising flames of the spirit crest on the smaller helmet.
    for(let i=0;i<3;i++){
      const x=.049+i*.072;
      ribbon(i===1 ? steel : red,[[x,.133,.192-i*.047,.064],
        [x+.033,.288-i*.041,.14-i*.092,.071],[x+.064,.414-i*.064,-.042-i*.074,.045],
        [x+.025,.528-i*.059,-.162-i*.097,.002]],gold);
    }
    ribbon(gold,[[.04,.125,.239,.017],[.176,.227,.18,.031],[.221,.343,.054,.017],
      [.198,.488,-.11,.001]]);
    for(let i=0;i<3;i++){
      const y=.114-.096*i;
      ribbon(i===1 ? steel : red,[[.164,y,.092,.054],[.254,y-.012,-.01,.077],
        [.33,y+.03,-.154,.052],[.355,y+.128,-.295,.002]],gold);
    }
    ribbon(ink,[[.015,.026,.251,.054],[.124,.06,.241,.075],[.234,.121,.15,.035]]);
    plate(ENERGY,[[.046,.022,.285],[.127,.056,.27],[.204,.083,.215],[.142,.009,.272],[.084,-.008,.281]],[.112,.026,.299]);
    ribbon(gold,[[.026,.064,.284,.007],[.145,.101,.261,.012],[.27,.16,.125,.004]]);
    plate(red,[[0,.061,.299],[.073,-.04,.292],[.047,-.149,.272],[0,-.198,.287]],[.026,-.065,.353],.03);
    ribbon(gold,[[.006,.055,.304,.006],[.029,-.07,.357,.009],[0,-.198,.288,.001]]);
    ribbon(red,[[.068,-.026,.275,.022],[.184,.008,.226,.045],[.243,.04,.141,.01]],gold);
    ribbon(gold,[[.178,-.036,.219,.025],[.124,-.119,.254,.018],[.051,-.193,.23,.004]]);
    for(let i=0;i<3;i++) {
      const x=.033+i*.029;
      ribbon(ink,[[x,-.079,.288-i*.006,.008],[x*.66,-.155,.279-i*.004,.004]]);
    }
  });
  gem(gold,0,.172,.238,.076,.155,.042);
  gem(ink,0,.177,.277,.045,.105,.023);
  gem(ENERGY,0,.174,.299,.022,.063,.012);
  gem(gold,0,-.034,.284,.042,.086,.036);
}

export function sunBreastplate(g){
  const {loft,plate,pair,gem}=g;
  const {ribbon}=regalia(g);
  loft(ink,[[-.065,.242,.18],[.185,.221,.19],[.51,.346,.24],[.654,.329,.213],[.745,.18,.14]]);
  loft(red,[[.657,.22,.174],[.734,.265,.244],[.807,.173,.152]]);
  loft(gold,[[.704,.268,.244],[.729,.272,.245]]);
  for(let i=0;i<3;i++){
    const y=.026+i*.088;
    loft(ink,[[y,.218,.188],[y+.081,.236,.199]]);
    pair(()=>{
      ribbon(i ? red : ink,[[0,y,.235,.043],[.161,y+.032,.209,.048],[.254,y+.086,.014,.031]],gold);
    });
  }
  pair(()=>{
    plate(red,[[.02,.64,.246],[.326,.71,.151],[.37,.464,.128],[.214,.294,.212],[.02,.304,.246]],[.203,.5,.308],.088);
    for(let j=0;j<3;j++){
      const y=.52-j*.086;
      ribbon(j ? ink : gold,[[.014,y-.102,.311,.024],[.21,y-.022,.316-.018*j,.039],
        [.363,y+.125,.16,.005]],j ? gold : ivory);
    }
    // Flared coat, behind and alongside the thigh. Leave the knee free to bend.
    for(let i=0;i<2;i++){
      const x=.126+.174*i,z=.205-.102*i;
      plate(i ? ink : red,[[x-.085,.056,z],[x+.074,.068,z-.042],[x+.162,-.293,z+.046],
        [x+.02,-.365,z+.088],[x-.078,-.287,z+.097]],[x+.033,-.122,z+.12],.056);
      ribbon(gold,[[x-.077,-.262,z+.109,.012],[x+.018,-.331,z+.101,.016],[x+.15,-.267,z+.064,.008]]);
    }
    ribbon(red,[[.126,.12,-.175,.102],[.215,-.18,-.27,.161],[.33,-.49,-.34,.118],[.445,-.672,-.43,.004]],gold);
    ribbon(gold,[[.025,.316,-.217,.01],[.232,.46,-.211,.032],[.392,.681,-.159,.003]]);
  });
  gem(ink,0,.469,.329,.118,.202,.041);
  gem(gold,0,.469,.37,.079,.151,.02);
  gem(red,0,.469,.392,.061,.128,.017);
  gem(ENERGY,0,.469,.413,.027,.088,.014);
  gem(gold,0,.048,.233,.088,.085,.02);
  gem(ink,0,.048,.251,.052,.054,.018);
}

export function shoulderGuard(g,s) {
  const {loft,gem}=g;
  const {ribbon}=regalia(g);
  loft(ink,[[-.452,.077,.085],[-.17,.114,.121],[.08,.125,.13]]);
  // Each course curves over the deltoid. Its lower edge sweeps to a point
  // on the outside of the arm instead of making a stack of rounded cuffs.
  for(let j=0;j<4;j++){
    const y=.114-j*.092, x=.242-j*.014, z=.189-j*.014;
    g.plate(j%2 ? steel : red,[
      [-s*.132,y-.032,z-.028],[s*.056,y+.016,z],[s*x,y+.082,.084],
      [s*(x+.098),y+.16,-.103],[s*(x+.06),y-.034,.035],
      [s*.084,y-.104,z+.017],[-s*.097,y-.11,z-.026]
    ],[s*.089,y-.048,z+.046],.09);
    ribbon(j===0 ? ivory : gold,[[-s*.108,y-.111,z-.019,.006],
      [s*.079,y-.096,z+.024,.012],[s*(x+.044),y-.024,.071,.011],
      [s*(x+.103),y+.167,-.103,.002]]);
    gem(ENERGY,s*.092,y-.048,z+.053,.017,.021,.009);
  }
  ribbon(red,[[-s*.09,.088,.094,.056],[s*.112,.172,.069,.078],
    [s*.278,.261,-.052,.037],[s*.352,.356,-.184,.002]],gold);
}

// Swap only the solid geometry on the existing animation joints. No additional
// visible batches and no changes to the sword, bow or their hit anchors.
export function createFlameRegalia(torso,arms,legs,material) {
  const forged=sunForge(material.uniforms);
  const swaps=[];
  function replace(joint,build) {
    const mesh=joint.children.find(child=>child.isMesh);
    const part=armor(joint,forged,build);
    part.removeFromParent();
    swaps.push({mesh,original:mesh.geometry,custom:part.geometry});
  }
  replace(torso,sunBreastplate);
  for(const {side,shoulder,elbow,hand} of arms){
    replace(hand,g=>{
      g.loft(ink,[[-.178,.075,.088],[-.098,.097,.113],[.018,.084,.08]]);
      for(let i=0;i<4;i++){
        const z=-.078+i*.05;
        g.loft(steel,[[-.166,.04,.022,z,-side*.04],[-.095,.056,.024,z,-side*.057]],5);
      }
      g.loft(red,[[-.13,.036,.058,.061,side*.077],[-.026,.048,.066,.045,side*.054]]);
      g.gem(gold,0,-.088,.116,.055,.058,.013);
    });
    replace(shoulder,g=>shoulderGuard(g,side));
    replace(elbow,g=>{
      g.loft(ink,[[-.4,.083,.094],[-.068,.114,.113],[.04,.076,.088]]);
      g.loft(red,[[-.34,.106,.112],[-.126,.14,.147],[-.055,.114,.113]]);
      g.loft(ink,[[-.353,.116,.127],[-.304,.12,.132]]);
      regalia(g).ribbon(gold,[[0,-.345,.125,.012],[side*.104,-.247,.114,.02],
        [side*.155,-.134,.094,.024],[side*.209,.022,-.066,.002]]);
      g.gem(gold,0,-.188,.149,.08,.133,.025);
      g.gem(ink,0,-.188,.171,.05,.096,.02);
    });
  }
  for(const {hip,knee,foot} of legs){
    replace(hip,g=>{
      g.loft(ink,[[-.51,.093,.103],[-.34,.129,.15],[-.096,.148,.159],[.05,.111,.111]]);
      g.loft(steel,[[-.378,.126,.148],[-.18,.145,.169]]);
      g.loft(gold,[[-.348,.132,.159],[-.325,.135,.164]]);
    });
    replace(foot,g=>{
      g.loft(ink,[[-.124,.14,.242,.084],[-.062,.15,.25,.093],[.048,.121,.166,.041]]);
      g.loft(gold,[[-.101,.15,.25,.09],[-.081,.154,.255,.09]]);
      g.loft(red,[[-.07,.153,.252,.092],[.013,.134,.217,.085],[.107,.108,.15]]);
      g.plate(steel,[[-.123,-.048,.226],[0,.085,.16],[.123,-.048,.226],[0,-.068,.349]],[0,.017,.29],.036);
    });
    replace(knee,g=>{
      g.loft(ink,[[-.473,.095,.12],[-.22,.142,.152],[.061,.129,.136]]);
      g.loft(steel,[[-.395,.111,.133],[-.13,.156,.169],[.005,.12,.155]]);
      g.loft(gold,[[-.399,.12,.143],[-.366,.127,.144]]);
      g.gem(red,0,-.052,.177,.125,.187,.04);
      g.gem(ink,0,-.052,.219,.086,.127,.022);
      g.gem(ENERGY,0,-.052,.242,.023,.075,.01);
      g.pair(()=>regalia(g).ribbon(gold,[[0,-.33,.152,.006],[.092,-.108,.219,.012],
        [.123,.004,.138,.014],[.136,.09,.046,.002]]));
    });
  }
  return active=>{
    for(const {mesh,original,custom} of swaps){
      mesh.geometry=active ? custom : original;
      mesh.material=active ? forged : material;
    }
  };
}
