import * as THREE from 'three';
import { armor } from './armorGeometry.js';
import { bloodGauntlet } from './bloodRegalia.js';
import { weaponGrip } from './weaponGrip.js';

const iron=0x483955, edge=0xf5c6a9, red=0xaa1735, brass=0xcf935a;
const rod=(b,path,radii,color,heat=0,steps=10)=>b.tube(path,radii,{
  tubularSegs:steps,radialSegs:7,colorFn:()=>color,energyFn:()=>heat
});

// Two faces meet along a thin edge. Sample the spine and the cutting edge
// from the same curve so neither highlight floats free of the steel.
function forge(b,shape){
  for(const face of [-1,1]){
    b.patch(6,26,(u,t)=>{
      const [x,y,nx,ny,width]=shape(t);
      const v=2*u-1;
      return [x+nx*v*width,y+ny*v*width,face*.49*width*(1-Math.abs(v))];
    },u=>u<.48 ? iron : red);
    b.patch(2,26,(u,t)=>{
      const [x,y,nx,ny,width]=shape(t);
      const v=.78+.224*u;
      return [x+nx*v*width,y+ny*v*width,face*(.49*width*(1-v)+.004)];
    },edge,.88);
  }
}

export function bloodWeapon(b,side){
  const scythe=side<0;
  weaponGrip(b,side);
  const end=scythe ? -.81 : -.328;
  rod(b,[[0,end,0],[0,0,0],[0,scythe ? 1.406 : .36,0]],.045,0x1b1026);
  b.orb(0,end,0,.074,.099,.074,brass,.04,10,6);
  for(const y of [-.19,.183,.253]){
    rod(b,[[0,y-.016,0],[0,y+.016,0]],.055,brass,.04,3);
  }
  if(scythe){
    for(const y of [.89,1.08,1.19]){
      rod(b,[[0,y-.019,0],[0,y+.019,0]],.061,brass,.04,3);
    }
    forge(b,t=>{
      const a=t*1.99;
      return [-1.11*Math.sin(a),.263+1.11*Math.cos(a),Math.sin(a),-Math.cos(a),
        .008+.194*(1-t**1.4)];
    });
    rod(b,[[0,1.207,0],[.134,1.397,0],[.287,1.61,0]],[.068,.118,.002],iron);
    b.orb(0,1.363,0,.173,.18,.153,brass,.03,12,8);
    for(const s of [-1,1]) b.orb(0,1.363,s*.136,.079,.122,.051,red,1,10,6);
  }else{
    forge(b,t=>[.065*Math.sin(3*t)+.187*t**3,.283+1.43*t,1,0,
      .004+(.111+.04*Math.sin(4*t))*(1-t**6)]);
    for(const s of [-1,1]){
      rod(b,[[0,.263,0],[s*.16,.313,0],[s*.29,.487,0]],[.063,.055,.003],brass);
    }
    b.orb(0,.306,0,.118,.156,.123,iron);
    b.orb(0,.321,.105,.051,.094,.038,red,.94);
  }
}

// Batch the matching vambraces while allowing both fists to rotate independently.
export function createBloodArms(body,material,arms){
  const source=armor(body,material,bloodGauntlet);
  source.removeFromParent();
  const bracers=new THREE.InstancedMesh(source.geometry,material,2);
  bracers.name='blood-vambraces';
  bracers.frustumCulled=false;
  body.add(bracers);
  const orient=new THREE.Euler(0,0,0,'ZXY');
  const forearm=new THREE.Matrix4(), q=new THREE.Quaternion();
  return (windup,action,fold,burst,reap,down)=>{
    for(let i=0;i<arms.length;i++){
      const {shoulder,elbow,blade,side}=arms[i];
      shoulder.updateMatrix();
      elbow.updateMatrix();
      forearm.multiplyMatrices(shoulder.matrix,elbow.matrix);
      bracers.setMatrixAt(i,forearm);
      const left=side<0, attack=action.hit*(side===action.side ? 1 : .65);
      // Directions are relative to the chest. Elbow flex cannot tilt the
      // haft back through the mask, even while unfolding the wings.
      const pitch=down ? 1.95 : left ? .27-.51*windup+1.19*attack+1.17*reap :
        .27-.29*windup+1.17*attack+.64*burst;
      const roll=left ? .31+.34*windup-.79*attack-.71*reap+.18*fold :
        -1.28+.72*windup+.98*attack-.21*burst;
      orient.set(pitch,side*((left ? .14 : .36)-.48*attack-.31*reap),roll);
      q.copy(shoulder.quaternion).multiply(elbow.quaternion).invert();
      blade.quaternion.setFromEuler(orient).premultiply(q);
    }
    bracers.instanceMatrix.needsUpdate=true;
  };
}
