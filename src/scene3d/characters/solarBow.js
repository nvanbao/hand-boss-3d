import { createBlackFire } from '../blackFire.js';
import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { weaponGrip } from './weaponGrip.js';
import { createArmReach } from './armReach.js';

const gold=0xffae37, red=0xc72812, dark=0x511023;
function line(b,points,radii,color,heat=.1,steps=14){
  b.tube(points,radii,{colorFn:()=>color,energyFn:()=>heat,radialSegs:7,tubularSegs:steps});
}

function sunbow(b){
  line(b,[[0,-.36,0],[0,.36,0]],.057,dark);
  for(const s of [-1,1]){
    const limb=[[0,.22*s,0],[.095,.46*s,0],[.064,.78*s,0],[-.24,1.17*s,0],
      [-.52,1.48*s,0],[-.44,1.69*s,0]];
    line(b,limb,[.071,.122,.081,.073,.041,.002],dark,.05,32);
    for(const side of [-1,1]){
      line(b,limb.map(([x,y],i)=>[x,y,side*[.052,.117,.078,.064,.038,0][i]]),
        [.018,.044,.025,.022,.014,.001],gold,.9,32);
    }
    for(let k=0;k<4;k++){
      const y=.39+k*.21,x=.135-.045*k*k;
      b.patch(6,12,(u,t)=>[
        x+.26*t-.12*t*t+.084*(2*u-1)*(1-t*t),
        s*(y+t*(.36+.045*k)),.056*Math.sin(Math.PI*u)*(1-t)
      ],k%2 ? red : gold,-1);
    }
    b.orb(.106,.43*s,.089,.081,.128,.062,red,.65);
    line(b,[[.01,.22*s,0],[.2,.33*s,0],[.32,.56*s,0]],[.044,.064,.001],gold,.64);
  }
}
// Three-finger archery release. The index sits above the nock, the
// middle and ring fingers below it. The little finger stays folded.
function drawingGlove(b){
  b.orb(-.179,-.038,.008,.129,.141,.085,dark,.03,14,8);
  line(b,[[-.261,-.047,.011],[-.172,-.02,.063],[-.111,.006,.063]],
    [.064,.077,.052],red,.08);
  line(b,[[-.161,-.114,.057],[-.098,-.152,.072],[-.056,-.139,.008],[-.1,-.117,-.019]],
    [.032,.03,.024,.017],red,.07);
  line(b,[[-.239,.009,-.04],[-.165,.082,-.078],[-.085,.099,-.063],[-.045,.094,-.022]],
    [.055,.047,.033,.016],red,.12);
  line(b,[[-.226,-.011,.118],[-.174,.024,.14],[-.129,.026,.117]],
    [.004,.012,.002],gold,.74);
}

function hookedFingers(b){
  for(const y of [.076,-.047,-.104]){
    line(b,[[0,y,.005],[.063,y,.014],[.136,y,-.017],[.147,y,-.089],[.105,y,-.126]],
      [.038,.035,.032,.028,.018],red,.1);
    line(b,[[.028,y+.008,.035],[.059,y+.008,.048],[.096,y+.006,.04]],
      [.004,.009,.003],gold,.45,5);
  }
}

export function createSolarBow(arms,material){
  const [draw,grip]=arms;
  const aim=arms.map(a=>createArmReach(a.shoulder,a.elbow,a.hand));
  const poles=[new THREE.Vector3(-1,-.27,-.05),new THREE.Vector3(.55,-1,-.24)];
  smoothMesh(draw.hand,material,drawingGlove,'drawing-glove');
  const fingers=smoothMesh(draw.hand,material,hookedFingers,'string-fingers');
  fingers.position.set(-.102,0,.052);
  const fist=smoothMesh(grip.hand,material,b=>weaponGrip(b,1,true),'bow-fist');
  smoothMesh(grip.hand,material,sunbow,'solar-bow');
  const arrow=joint(grip.hand,'nocked-arrow');
  smoothMesh(arrow,material,b=>{
    line(b,[[0,0,0],[2.32,0,0]],.024,gold,1);
    for(const s of [-1,1]){
      line(b,[[2.11,.118*s,0],[2.29,.059*s,0],[2.56,0,0]],[.002,.052,.002],gold,1);
      line(b,[[0,.08*s,0],[.19,.061*s,0],[.38,0,0]],[.004,.039,.002],red,.58);
    }
  },'sun-arrow');
  joint(grip.hand,'arrow-rest',0,.21,.074);
  const shroud=createBlackFire(arrow,'blackfire-draw');
  shroud.position.set(2.46,0,0);
  shroud.rotation.z=Math.PI/2;
  const nock=joint(grip.hand,'bow-nock');
  const strings=[-1,1].map(s=>{
    const cord=smoothMesh(grip.hand,material,b=>line(b,[[0,0,0],[0,1,0]],.009,gold,.93,3),'bowstring');
    cord.position.set(-.52,s*1.48,0);
    return cord;
  });
  const up=new THREE.Vector3(0,1,0), delta=new THREE.Vector3();
  const position=new THREE.Vector3(), rotation=new THREE.Quaternion(), angle=new THREE.Euler();
  return (time,force,phase,mode)=>{
    const darkShot=mode==='blackfire'||mode==='art3';
    const heavy=mode==='combo2'||darkShot;
    const raised=mode==='combo1'||mode==='art2';
    const release=THREE.MathUtils.smoothstep(phase,-.045,.14);
    const loose=release*THREE.MathUtils.smoothstep(force,.06,.59);
    // Aim with the shoulder open and the nock beside the cheek. The draw
    // hand follows through behind the jaw as the string springs forward.
    const drawLength=1.35+.825*force;
    const length=drawLength+(.55-drawLength)*loose;
    const lift=raised ? .18 : heavy ? .06 : .015;
    // Cant the top limb out so the taut string clears the mask.
    angle.set(.22+.055*force,-.125-.048*force,-.12+.013*Math.sin(2*time)+(.084+lift)*force);
    rotation.setFromEuler(angle);
    position.set(1.18+.47*force,.32+(.639+lift)*force,.8+.02*force);
    aim[1](position,poles[1],rotation,fist);
    nock.position.set(-length,.21,.074);
    arrow.position.copy(nock.position);
    arrow.visible=phase<0 || force<.07;
    shroud.visible=darkShot && force>.08 && arrow.visible;
    if(shroud.visible){
      const width=.23+.47*force;
      shroud.scale.set(width,.42+1.57*force,width);
      shroud.material.uniforms.clock.value=time;
    }
    for(const cord of strings){
      delta.subVectors(nock.position,cord.position);
      cord.scale.y=delta.length();
      cord.quaternion.setFromUnitVectors(up,delta.normalize());
    }
    // Release the string and leave the drawing hand by the cheek.
    delta.copy(nock.position);
    delta.x=-drawLength-.22*loose;
    delta.z+=.058*loose;
    position.add(delta.applyQuaternion(rotation));
    poles[0].y=-.27+.42*force;
    aim[0](position,poles[0],rotation);
    fingers.rotation.y=-1.08*loose;
  };
}
