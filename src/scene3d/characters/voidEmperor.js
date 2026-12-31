import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { regalia } from './regalia.js';
import { approach } from './stance.js';

const ink=0x0c0a1a, plum=0x26153c, purple=0x4c2c70, gold=0xd99232;
const amber=0x7c3618, pearl=0xf0d296, jade=0x2ea099, red=0x851c2e;

function imperialCrown(g) {
  const {loft,plate,gem,pair,disc}=g, {ribbon}=regalia(g);
  // Dark cosmic obsidian-jade mask beneath a soaring celestial crescent crown and glowing slit eyes!
  loft(ink,[[-.36,.186,.196,-.074],[-.05,.267,.252],[.23,.234,.227]],10);
  loft(0x281e3d,[[-.185,.07,.081,.151],[-.083,.184,.127,.126],[.117,.209,.143,.102],[.21,.164,.129,.083]],10);
  pair(()=>{
    plate(ink,[[.007,.019,.254],[.173,.075,.194],[.119,-.031,.238]],[.091,.009,.267]);
    // Fierce blazing slanted celestial slit eye + golden brow visor
    plate(ENERGY,[[.025,.006,.268],[.158,.052,.222],[.128,-.014,.246],[.03,-.018,.268]],[.09,.014,.276]);
    ribbon(gold,[[.016,.058,.266,.014],[.1,.108,.244,.026],[.25,.152,.152,.002]],pearl);
    ribbon(ink,[[.008,-.09,.265,.014],[.096,-.089,.24,.021],[.172,-.156,.203,.002]]);
    ribbon(ink,[[.125,-.134,.208,.052],[.091,-.24,.308,.071],[.064,-.39,.328,.049],[.012,-.49,.321,.002]],gold);
    // Towering golden celestial sun-horns + swept temple-roof crown wings
    ribbon(gold,[[.123,.218,.091,.045],[.41,.22,.025,.068],[.62,.33,-.045,.038],[.78,.54,-.11,.002]],pearl);
    loft(gold,[[.38,.055,.055,.04,.16],[.64,.04,.04,-.02,.32],[.96,.008,.008,-.08,.24]],6);
    for (let i=0;i<2;i++) {
      const x=.234+.079*i, y=-.197-.076*i;
      loft(amber,[[y,.008,.008,.233,x],[.318,.008,.008,.233,x]],5);
      for (let j=0;j<6;j++) disc(j%2 ? pearl : gold,x,.245-j*(.245-y)/6,.244,.022,.017,7);
      gem(jade,x,y,.249,.043,.079);
    }
  });
  gem(0x523b6e,0,-.033,.25,.035,.073,.054);
  gem(ENERGY,0,.135,.258,.034,.068,.028);
  loft(plum,[[.174,.255,.235],[.372,.198,.169]],10);
  loft(gold,[[.18,.269,.241],[.222,.269,.247]],10);
  loft(ink,[[.322,.463,.443],[.403,.49,.472]],4);
  loft(gold,[[.392,.494,.478],[.421,.496,.48]],4);
  gem(gold,0,.3,.22,.108,.15);
  gem(ENERGY,0,.3,.252,.052,.092);
}

function robe(g) {
  const {loft,plate,pair,gem}=g, {ribbon,ring}=regalia(g);
  loft(ink,[[-1.474,.729,.516,-.18],[-1.15,.57,.42,-.067],[-.43,.344,.292],[-.2,.328,.247],
    [.256,.496,.341],[.44,.488,.254],[.573,.175,.143]],14);
  pair(()=>{
    for (let j=0;j<3;j++) {
      const x=.21+j*.215;
      ribbon(j%2 ? plum : purple,[[.096+j*.086,-.271,.216-j*.046,.071],
        [x*.733,-.761,.313-j*.078,.112],[x,-1.192,.363-j*.108,.147],
        [x+.19,-1.475+j*.081,.314-j*.121,.04]],gold);
    }
    ribbon(gold,[[.037,-.14,.33,.028],[.114,.174,.356,.054],[.413,.424,.208,.083],[.74,.526,.01,.002]],pearl);
    ribbon(amber,[[.321,.144,.274,.02],[.256,-.018,.303,.035],[.16,-.104,.323,.009]]);
    ribbon(gold,[[.315,.059,.299,.014],[.261,-.102,.324,.024],[.187,-.179,.327,.008]]);
    gem(jade,.242,-.158,.333,.026,.052);
    // Gilded dragon-head pauldrons, scales and backward horns.
    loft(plum,[[.11,.195,.256,0,.552],[.343,.278,.282,0,.523],[.51,.168,.17,0,.516]]);
    plate(amber,[[.288,.35,.2],[.51,.585,.075],[.816,.41,.096],[.719,.234,.278],[.499,.239,.326]],
      [.526,.426,.383],.129);
    ribbon(gold,[[.303,.383,.247,.026],[.541,.482,.368,.067],[.786,.39,.241,.032],[.93,.443,.101,.002]],pearl);
    gem(ENERGY,.631,.383,.353,.078,.026);
    loft(gold,[[.435,.079,.072,.051,.57],[.57,.063,.057,0,.716],[.614,.036,.038,-.06,.876],[.742,.001,.001,-.123,.98]],6);
    for (let j=0;j<3;j++) gem(pearl,.52+.066*j,.253,.309,.04,.09);
    // Long trailing ribbons behind the robe.
    ribbon(red,[[.339,.351,-.26,.104],[.826,.046,-.446,.134],[1.17,.144,-.424,.089],
      [1.467,.368,-.35,.055],[1.724,.336,-.347,.003]],gold);
  });
  loft(amber,[[-.366,.389,.317],[-.236,.369,.302]],12);
  loft(gold,[[-.312,.392,.324],[-.28,.396,.324]],12);
  gem(jade,0,-.314,.342,.121,.101);
  ribbon(ink,[[0,-.411,.32,.117],[0,-.928,.419,.19],[0,-1.433,.412,.136],[0,-1.568,.348,.003]],gold);
  for (let i=0;i<3;i++) {
    ring(gold,0,-.646-i*.277,.453,.107,.017,16);
    gem(i===1 ? jade : pearl,0,-.646-i*.277,.461,.041,.097);
  }
}

function heavens(g) {
  const {ring,studs}=regalia(g);
  ring(amber,0,0,0,1.34,.044,80);
  ring(gold,0,0,.02,1.279,.019,80);
  ring(gold,0,0,.008,1.076,.012,72);
  studs(pearl,0,0,.04,1.308,48,.016);
  // Eight trigrams made from broken and solid gold strokes.
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4;
    const xy=(x,y)=>[Math.cos(a)*y-Math.sin(a)*x,Math.sin(a)*y+Math.cos(a)*x,.027];
    for(let j=0;j<3;j++) {
      const r=1.117+j*.053;
      for(const [l,h] of (i & (1<<j) ? [[-.109,.109]] : [[-.109,-.016],[.016,.109]])) {
        g.plate(gold,[xy(l,r),xy(h,r),xy(h,r+.028),xy(l,r+.028)],xy((l+h)/2,r+.014));
      }
    }
    g.gem(ENERGY,1.33*Math.cos(a),1.33*Math.sin(a),.048,.045,.058);
    // Towering radiant solar-eclipse spear rays protruding from the heavenly wheel!
    g.plate(gold,[xy(-.065,1.38),xy(0,1.94),xy(.065,1.38)],xy(0,1.56),.035);
    g.plate(ENERGY,[xy(-.032,1.44),xy(0,2.08),xy(.032,1.44)],xy(0,1.62));
  }
}

export function createVoidEmperor(parent) {
  const root=joint(parent,'void-emperor');
  const material=createArmorMaterial(0xffd166);
  const trunk=joint(root,'void-trunk',0,1.668);
  const head=joint(trunk,'void-crown',0,.724,.146);
  const core=joint(trunk,'void-heart',0,.068,.435);
  const outer=joint(trunk,'void-eclipse-outer',0,.355,-.711);
  const inner=joint(trunk,'void-eclipse-inner',0,.535,-.553);
  armor(trunk,material,robe);
  armor(head,material,imperialCrown);
  armor(outer,material,heavens);
  armor(inner,material,g=>{
    const {ring}=regalia(g);
    ring(gold,0,0,0,.657,.031,48);
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12, c=Math.cos(a),s=Math.sin(a);
      const p=(x,r)=>[c*r-s*x,s*r+c*x,0];
      g.plate(i%3 ? purple : gold,[p(-.068,.657),p(0,i%3 ? .858 : 1.013),p(.068,.657)],
        [c*.745,s*.745,.066],.022);
    }
  });
  armor(core,material,g=>{
    const {ring}=regalia(g);
    g.disc(ink,0,0,0,.168,.041,20);
    ring(ENERGY,0,0,.043,.151,.024);
    g.gem(jade,0,0,.057,.048,.085,.039);
  });

  const sleeves=[-1,1].map(side=>{
    const arm=joint(trunk,'imperial-sleeve',side*.534,.259,.019);
    arm.scale.x=side;
    armor(arm,material,g=>{
      const {loft,gem}=g, {ribbon}=regalia(g);
      loft(plum,[[-.99,.188,.213,-.192,.621],[-.65,.281,.272,.025,.479],
        [-.316,.307,.296,.132,.324],[-.193,.236,.277,.103,.181],[.099,.126,.172]],10);
      ribbon(gold,[[.02,-.014,.187,.02],[.197,-.303,.411,.035],[.493,-.569,.331,.044],[.801,-.888,.052,.009]],pearl);
      ribbon(ink,[[.153,-.314,.401,.086],[.224,-.766,.294,.13],[.473,-1.135,.077,.066],[.759,-1.236,-.173,.002]],amber);
      loft(ink,[[-.432,.119,.126,.258,.402],[-.223,.133,.174,.435,.539],[-.143,.145,.114,.506,.621]]);
      loft(gold,[[-.283,.161,.159,.431,.518],[-.224,.159,.162,.465,.582]]);
      for (let i=0;i<4;i++) {
        const x=.601+.048*i;
        loft(pearl,[[-.177,.024,.031,.49+i*.036,x],[-.102,.023,.027,.501+i*.036,x+.083],
          [-.043,.008,.012,.504+i*.036,x+.118]],5);
      }
      gem(pearl,.539,-.105,.586,.049,.085);
    });
    const orb=joint(arm,'void-orb',.651,.139,.523);
    armor(orb,material,g=>{
      g.loft(ink,[[-.16,.01,.01],[-.11,.125,.125],[0,.16,.16],[.11,.125,.125],[.16,.01,.01]],12);
      regalia(g).ring(ENERGY,0,0,0,.21,.024,24);
      regalia(g).ring(gold,0,0,.02,.27,.014,24);
      g.gem(ENERGY,0,0,.165,.038,.085);
      regalia(g).ring(gold,0,0,.155,.105,.012,16);
    });
    const fan=joint(trunk,'phoenix-fan',side*.474,.221,-.326);
    fan.scale.x=side;
    armor(fan,material,g=>{
      const {ribbon}=regalia(g);
      for(let j=0;j<6;j++) {
        const x=1.048+.22*Math.sin(j*.68), y=1.094-.374*j;
        ribbon(j%2 ? plum : ink,[[0,.075,-.138,.068],[x*.51,y*.29,-.152,.142],
          [x*.87,y*.71,-.13,.119],[x,y,-.036,.002]],gold);
        g.gem(j%2 ? amber : jade,x*.866,y*.71,-.073,.032,.081);
      }
    });
    return {arm,orb,fan,side};
  });
  return {root,head,core,material,update({time,dt,windup,rage,strike,fallen,stunned,action}) {
    const tf=action.transform || 0;
    const fold=action.intro?.fold || 0, release=action.intro?.impact || 0;
    // Unique Phase-2: ascends into zero-gravity stillness, expands celestial halos & orbits void spheres!
    trunk.position.y=approach(trunk.position.y,fallen ? .54 : stunned ? 1.43 : 1.71+.082*Math.sin(time*2.1)+.62*tf+.18*rage,8,dt);
    trunk.rotation.x=approach(trunk.rotation.x,fallen ? 1.19 : strike ? .218 : -.09*windup-.18*tf,9,dt);
    head.rotation.y=Math.sin(time*1.19)*.123;
    head.rotation.x=stunned ? .412 : .042-.14*tf;
    outer.rotation.z-=dt*(.109+.52*rage+windup*.703+tf*3.4+release*5);
    inner.rotation.z+=dt*(.205+.78*rage+windup+tf*4.6+release*8);
    outer.scale.setScalar(1+.22*rage+.3*tf);
    inner.scale.setScalar(1+.26*rage+.35*tf);
    for(const {arm,orb,fan,side} of sleeves) {
      arm.rotation.z=approach(arm.rotation.z,side*(.08+.064*Math.sin(time*2)+(action.lift ? 1.16 : .68)*windup-.33*action.hit+.95*tf+release*(side>0 ? .92 : .36)),8,dt);
      arm.rotation.x=approach(arm.rotation.x,-1.13*action.hit-.26*windup-.22*tf-1.47*fold,19,dt);
      arm.rotation.y=side*(.34*windup-action.hit*.78+.38*tf-.79*fold);
      orb.position.y=.14+.046*Math.sin(time*3+side)+.32*tf*Math.sin(time*4.5+side);
      orb.scale.setScalar(1+windup*.98-.43*action.hit+.75*tf+1.15*release);
      fan.rotation.z=side*(.077*Math.sin(time*1.53)+.34*rage+.16*windup+.32*tf);
      fan.scale.y=1+.34*rage+.25*tf;
    }
  }};
}
