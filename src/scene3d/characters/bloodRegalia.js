import { ENERGY } from './armorGeometry.js';
import { regalia } from './regalia.js';

const INK=0x191425, IRON=0x514865, STEEL=0x9f99ac, BLOOD=0x991431;
const VELVET=0x600d27, BONE=0xe4c8a8, BRASS=0xb47849;

export function bloodCrown(g){
  const {loft,plate,gem,pair}=g;
  const {ribbon}=regalia(g);
  loft(INK,[[-.308,.092,.098,.152],[-.061,.249,.207,.071],[.181,.288,.246],[.344,.162,.193]]);
  // Branching antlers grow out from the temples, above the long ivory death mask.
  pair(()=>{
    const horn=[[.166,.072,.047,.097],[.34,.193,-.013,.114],[.496,.363,-.131,.085],
      [.524,.538,-.223,.061],[.461,.711,-.264,.034],[.32,.881,-.204,.002]];
    ribbon(IRON,horn,STEEL);
    ribbon(INK,horn.map(([x,y,z,w])=>[x-.016,y,z+.032,w*.53]),BLOOD);
    ribbon(IRON,[[.457,.325,-.111,.06],[.694,.459,-.109,.041],[.805,.697,-.043,.002]],BRASS);
    ribbon(BLOOD,[[.24,.201,.19,.055],[.314,.474,.041,.072],[.243,.746,-.042,.002]],BONE);
    ribbon(IRON,[[.081,.263,.201,.082],[.161,.451,.17,.049],[.106,.717,.042,.001]],STEEL);
    // Recessed sockets, long cheek bones and exposed fangs.
    plate(BONE,[[.014,.121,.318],[.083,.322,.248],[.242,.23,.2],[.258,.127,.182],
      [.124,.077,.306],[.034,.016,.351]],[.118,.179,.334],.046);
    plate(ENERGY,[[.047,.005,.335],[.213,.084,.281],[.154,-.018,.333],[.088,-.038,.345]],
      [.111,.012,.363]);
    ribbon(BONE,[[.247,.12,.226,.034],[.222,-.042,.282,.05],[.119,-.126,.34,.036],[.095,-.224,.319,.013]]);
    ribbon(IRON,[[.246,.024,.125,.088],[.218,-.189,.205,.062],[.131,-.355,.254,.004]],STEEL);
    for(let i=0;i<3;i++){
      const x=.035+i*.037;
      ribbon(BONE,[[x,-.126,.345,.021],[x*.97,-.19,.36,.014],[x*.87,-.243-.045*(i===2),.327,.002]]);
    }
    ribbon(STEEL,[[.011,.05,.332,.012],[.044,-.081,.364,.019],[.021,-.136,.381,.003]]);
  });
  gem(IRON,0,.32,.279,.124,.258,.068);
  gem(BLOOD,0,.29,.353,.071,.166,.038);
  gem(ENERGY,0,.28,.399,.024,.091,.012);
}

export function bloodCuirass(g){
  const {loft,plate,pair,gem}=g;
  const {ribbon}=regalia(g);
  loft(INK,[[-.37,.338,.237],[0,.393,.296],[.433,.603,.341],[.64,.496,.32],[.84,.18,.176]]);
  loft(VELVET,[[-.582,.435,.31],[-.312,.419,.29],[-.21,.368,.253]]);
  pair(()=>{
    // Long split court robes, a blood-red lining and high collar.
    ribbon(VELVET,[[.263,.637,-.15,.162],[.449,.066,-.258,.238],[.604,-.703,-.384,.305],
      [.873,-1.192,-.591,.19],[1.139,-1.372,-.844,.003]],BLOOD);
    ribbon(BLOOD,[[.321,.505,.032,.076],[.503,.772,-.028,.123],[.595,1.11,-.171,.004]],BRASS);
    ribbon(IRON,[[.251,-.238,.198,.156],[.408,-.596,.154,.177],[.574,-.997,.116,.12],
      [.706,-1.239,-.012,.004]],STEEL);
    ribbon(BLOOD,[[.213,-.241,.29,.06],[.332,-.686,.282,.101],[.402,-1.199,.276,.002]],BRASS);
    // Fluted blacksteel plates framing the open, luminous chest cavity.
    for(let i=0;i<4;i++){
      const x=.148-.026*i, y=.513-.185*i;
      ribbon(i===0 ? IRON : INK,[[x,y-.161,.41-.017*i,.01],[.315-i*.036,y-.045,.357,.092],
        [.555-i*.056,y+.06,.194,.121],[.663-i*.072,y+.202,-.016,.003]],i===0?BONE:STEEL);
      ribbon(BLOOD,[[x,y-.216,.376-.017*i,.004],[.274-i*.026,y-.149,.353,.029],
        [.506-i*.059,y-.071,.264,.004]]);
    }
    ribbon(STEEL,[[.045,.526,.363,.016],[.171,.397,.421,.047],[.127,.221,.416,.031],
      [.044,.014,.397,.001]],BLOOD);
    ribbon(INK,[[0,-.299,.323,.028],[.296,-.254,.293,.054],[.452,-.179,.131,.018]],BRASS);
    // A tapered tabard bridges the belt and armoured thighs.
    plate(VELVET,[[0,-.355,.361],[.165,-.364,.317],[.124,-1.01,.407],[0,-1.259,.451]],
      [.064,-.801,.413],.019);
    ribbon(BRASS,[[.158,-.373,.334,.011],[.124,-1.01,.418,.009],[0,-1.259,.462,.001]]);
  });
  gem(BLOOD,0,.312,.377,.126,.267,.078);
  gem(ENERGY,0,.319,.454,.053,.152,.037);
  gem(IRON,0,-.29,.337,.159,.122,.062);
  gem(BRASS,0,-.29,.398,.099,.076,.036);
}

export function bloodShoulder(g,side){
  const {ribbon}=regalia(g);
  const ridge=(color,path,trim)=>ribbon(color,path.map(([x,y,z,w])=>[side*x,y,z,w]),trim);
  g.loft(INK,[[-.545,.122,.126,.04,.08*side],[-.191,.158,.152],[.107,.19,.184]]);
  for(let j=0;j<3;j++){
    const y=.144-j*.146, w=.245+j*.092;
    ridge(j===0?IRON:INK,[[-.24,y,.154,.04],[.018,y-.079,.265,.116],
      [w,y+.023,.19,.096],[w+.222,y+.204,.024,.002]],j===0?BONE:STEEL);
  }
  for(let i=0;i<3;i++){
    const x=.053+.104*i, y=.137-.037*i;
    ridge(i===1 ? BLOOD : IRON,[[x,y,.028,.084],[x+.074,y+.182,-.043,.059],
      [x+.202,y+.446-.081*i,-.152,.001]],STEEL);
  }
}

export function bloodGauntlet(g,side){
  const {ribbon}=regalia(g);
  g.loft(IRON,[[-.479,.1,.116,.128],[-.165,.162,.167,.04],[.046,.138,.133]]);
  for(let i=-1;i<=1;i++){
    const x=i*.081;
    ribbon(INK,[[x,-.434,.254,.023],[x,-.18,.218,.054],[x*1.56,.125,.136,.002]],i===0?BLOOD:STEEL);
  }
  g.loft(INK,[[-.606,.107,.094,.193],[-.471,.154,.131,.163],[-.412,.126,.116,.156]]);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.058;
    ribbon(STEEL,[[x,-.479,.294,.022],[x,-.556,.308,.026],[x+.018*side,-.651,.239,.002]]);
  }
}

export function crescentScythe(g){
  const {ribbon,ring}=regalia(g);
  g.loft(IRON,[[-.951,.006,.006],[-.738,.049,.049],[0,.04,.04],[1.32,.054,.054]]);
  for(let i=0;i<6;i++){
    const y=.223+i*.149;
    g.loft(BRASS,[[y,.048,.048],[y+.024,.048,.048]]);
  }
  // Continuous hooked blade and inset cutting edge.
  const blade=Array.from({length:19},(_,i)=>{
    const t=i/18, a=1.9*t;
    return [.142-1.221*Math.sin(a),.207+1.225*Math.cos(a),.037,
      .014+.246*Math.pow(1-t,.81)];
  });
  ribbon(IRON,blade,STEEL);
  ribbon(BLOOD,blade.map(([x,y,z,w])=>[x,y,z+.087,w*.61]),ENERGY);
  ribbon(INK,[[.033,1.069,.055,.037],[.262,1.325,.037,.132],[.39,1.636,.015,.004]],BRASS);
  ring(BRASS,0,1.37,.143,.151,.022);
  g.gem(ENERGY,0,1.37,.154,.073,.116,.047);
}

export function thornBlade(g,grip){
  const draw=regalia(g).ribbon;
  const ribbon=(color,path,trim)=>draw(color,path.map(([x,y,z,w])=>
    [x+grip.x,y+grip.y,z+grip.z,w]),trim);
  ribbon(IRON,[[0,.011,.118,.09],[.087,-.341,.166,.163],[.157,-.882,.212,.103],
    [.069,-1.293,.298,.076],[-.115,-1.628,.397,.001]],STEEL);
  ribbon(ENERGY,[[.021,-.07,.203,.009],[.099,-.322,.236,.035],[.158,-.839,.269,.019],
    [.064,-1.289,.339,.011],[-.115,-1.628,.403,.001]]);
  for(const s of [-1,1]){
    ribbon(BLOOD,[[0,-.091,.174,.044],[s*.157,-.038,.182,.055],[s*.31,.173,.166,.002]],BRASS);
  }
}
