import * as THREE from 'three';
import { armor, ENERGY, joint } from './armorGeometry.js';
import { bowInlay } from './heroInlays.js';
import { regalia } from './regalia.js';

// The forward rail and both recurved limbs share a local +Z firing axis.
export function createThunderBow(hand,material) {
  const bow=joint(hand,'thunder-crossbow',0,-.079,.015);
  const muzzle=joint(bow,'bolt-socket',0,.038,.85);
  armor(bow,material,g=>{
    bowInlay(g);
    const {ribbon}=regalia(g);
    const {plate,gem,pair}=g;
    pair(()=>{
      plate(0x392560,[[0,.1,-.29],[.113,.069,-.13],[.092,.055,.641],[.048,.06,.831],[0,.054,.826]],
        [.109,.122,.244],.094);
      ribbon(0xeab961,[[.04,.006,.374,.083],[.32,.053,.524,.09],[.56,.106,.37,.065],
        [.73,.132,.062,.03],[.805,.128,.153,.004]],0xffedbf);
      ribbon(ENERGY,[[.066,.06,.47,.018],[.32,.084,.592,.027],[.566,.116,.437,.02],[.732,.143,.082,.005]]);
      plate(0x613991,[[.099,.024,.449],[.422,.177,.482],[.665,.39,.065],[.426,.075,.244]],
        [.394,.192,.424],.046);
      plate(ENERGY,[[.74,.127,.078],[0,.141,-.171],[0,.131,-.171]],[.372,.13,-.033]);
      gem(ENERGY,.07,.093,.769,.044,.059);
    });
    gem(ENERGY,0,.14,-.291,.069,.085,-.04);
  });
  const local=new THREE.Quaternion(), forward=new THREE.Vector3(0,0,1);
  const direction=new THREE.Vector3(),bank=new THREE.Quaternion();
  bow.visible=false;
  return {bow,muzzle,aim(torso,arm,pitch,recoil,raise,style) {
    local.copy(torso.quaternion).multiply(arm.shoulder.quaternion)
      .multiply(arm.elbow.quaternion).multiply(hand.quaternion).invert();
    direction.set(-.056,pitch+recoil*.23,1).normalize();
    bow.quaternion.setFromUnitVectors(forward,direction).premultiply(local);
    bank.setFromAxisAngle(forward,raise*(style===1 ? -.53 : style===2 ? .06 : .26));
    bow.quaternion.multiply(bank);
  }};
}
