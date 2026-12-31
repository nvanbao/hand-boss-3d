import { Group, MathUtils } from 'three';

// Keep ritual motion local to the model. Targeting, shadows and floor
// telegraphs remain on the authoritative arena anchor. First tell is at 1.8s.
export function createBossEntrance(anchor){
  const mount=new Group();
  mount.name='boss-entrance';
  anchor.add(mount);
  const cue={fold:0,impact:0,swing:0};
  let age=Infinity, id;
  function reset(){
    if(age===Infinity) return;
    age=Infinity;
    anchor.userData.arrivalZoom=0;
    mount.position.set(0,0,0);
    mount.rotation.set(0,0,0);
    mount.scale.setScalar(1);
    cue.fold=cue.impact=cue.swing=0;
  }
  function update(dt){
    if(age===Infinity) return null;
    age+=dt;
    if(age>=1.58){ reset(); return null; }
    const t=age/1.58;
    const ramp=(a,b)=>MathUtils.smoothstep(t,a,b);
    const pulse=(a,b,c)=>ramp(a,b)-ramp(b,c);
    const p=mount.position,r=mount.rotation;
    // Fold is anticipation, impact the contact beat, swing the follow-through.
    switch(id){
      case 'sand': {
        cue.fold=1-ramp(.05,.48);
        cue.impact=pulse(.34,.52,.8);
        cue.swing=pulse(.55,.68,1);
        p.y=-1.07*cue.fold-.13*cue.impact;
        anchor.userData.arrivalZoom=.33*cue.fold+.27*cue.impact;
        r.x=.26*cue.fold+.12*cue.impact;
        r.z=-.095*cue.fold+.045*cue.swing;
        break;
      }
      case 'frost': {
        cue.fold=1-ramp(0,.58);
        cue.impact=pulse(.21,.5,.87);
        cue.swing=pulse(.49,.73,1);
        p.set(-1.68*cue.fold+.34*cue.swing,.73*cue.fold-.39*cue.impact,
          -2.45*cue.fold+.42*cue.impact);
        r.set(.21*cue.fold-.14*cue.swing,.78*cue.fold-.27*cue.impact,-.63*cue.fold+.32*cue.impact);
        break;
      }
      case 'oni': {
        cue.fold=1-ramp(.16,.5);
        cue.impact=pulse(.31,.5,.81);
        cue.swing=pulse(.47,.67,1);
        p.z=-.79*cue.fold+.21*cue.impact;
        anchor.userData.arrivalZoom=.385*pulse(.04,.44,.96);
        r.y=-.88*cue.fold+.52*cue.swing;
        break;
      }
      case 'storm': {
        cue.fold=1-ramp(.12,.39);
        cue.impact=pulse(.27,.4,.68);
        cue.swing=pulse(.43,.62,.97);
        anchor.userData.arrivalZoom=.24*cue.fold+.113*cue.impact;
        p.y=1.65*cue.fold-.3*cue.impact+.12*cue.swing;
        r.x=.21*cue.impact;
        r.y=.44*cue.fold-.15*cue.swing;
        break;
      }
      case 'void': {
        cue.fold=1-ramp(.04,.7);
        cue.impact=pulse(.33,.64,.93);
        cue.swing=pulse(.55,.8,1);
        mount.scale.setScalar(1-.82*cue.fold+.053*cue.impact);
        p.y=1.62*cue.fold+.11*cue.swing;
        r.y=-Math.PI*cue.fold;
        break;
      }
      case 'abyss': {
        cue.fold=1-ramp(.28,.56);
        cue.impact=pulse(.35,.57,.81);
        cue.swing=pulse(.48,.69,1);
        p.y=.38*cue.fold-.14*cue.impact;
        p.z=-.56*cue.fold+.26*cue.impact;
        r.y=.54*cue.fold-.41*cue.swing;
        r.z=.09*cue.fold-.067*cue.impact;
        break;
      }
    }
    return cue;
  }
  return {mount,update,reset,start(stage){ reset(); id=stage; age=0; update(0); }};
}
