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
  weaponGrip(b,1,true);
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
function drawFingers(b){
  b.orb(-.095,0,-.038,.124,.139,.098,dark,.06);
  for(let i=0;i<4;i++){
    const y=(1.5-i)*.071;
    line(b,[[-.13,y,.006],[-.073,y,.077],[.057,y,.064],[.066,y,-.018],[.011,y,-.054]],
      [.045,.044,.034,.03,.017],red,.1);
  }
  line(b,[[-.104,.096,-.096],[.014,.152,-.032],[.018,.097,.074],[-.035,.042,.102]],
    [.064,.054,.041,.02],red,.23);
}

export function createSolarBow(arms,material){
  const [draw,grip]=arms;
  const aim=arms.map(a=>createArmReach(a.shoulder,a.elbow,a.hand));
  const poles=[new THREE.Vector3(-1,-.38,-.4),new THREE.Vector3(.8,-.37,0)];
  smoothMesh(draw.hand,material,drawFingers,'string-fingers');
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
  const nock=joint(grip.hand,'bow-nock');
  const strings=[-1,1].map(s=>{
    const cord=smoothMesh(grip.hand,material,b=>line(b,[[0,0,0],[0,1,0]],.009,gold,.93,3),'bowstring');
    cord.position.set(-.52,s*1.48,0);
    return cord;
  });
  const up=new THREE.Vector3(0,1,0), delta=new THREE.Vector3();
  const position=new THREE.Vector3(), rotation=new THREE.Quaternion(), angle=new THREE.Euler();
  return (time,force,phase,mode)=>{
    const heavy=mode==='combo2'||mode==='art3';
    const raised=mode==='combo1'||mode==='art2';
    const release=THREE.MathUtils.smoothstep(phase,-.12,.08);
    const drawPower=force*(1-release);
    const length=1.18+.73*drawPower-.65*force*release;
    const lift=raised ? .38 : heavy ? .12 : .02;
    angle.set(-.08+.14*force,-.17-.23*force,-.27+.32*force+.035*Math.sin(2*time)+lift*force);
    rotation.setFromEuler(angle);
    position.set(1.49-.085*force,.47+.455*force,.61+.31*force);
    aim[1](position,poles[1],rotation);
    nock.position.set(-length,.21,.074);
    arrow.position.copy(nock.position);
    arrow.visible=release<.64 || force<.18;
    for(const cord of strings){
      delta.subVectors(nock.position,cord.position);
      cord.scale.y=delta.length();
      cord.quaternion.setFromUnitVectors(up,delta.normalize());
    }
    // Release the string and leave the drawing hand by the cheek.
    delta.copy(nock.position);
    delta.x-=force*release*1.12;
    delta.z+=force*release*.13;
    position.add(delta.applyQuaternion(rotation));
    aim[0](position,poles[0],rotation);
  };
}
