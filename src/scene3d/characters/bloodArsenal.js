import { createArmReach } from './armReach.js';
import * as THREE from 'three';
import { armor } from './armorGeometry.js';
import { bloodGauntlet, upperSleeve } from './bloodRegalia.js';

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

export function bloodWeapon(b){

  // One long haft. The other hand sits 1.06 units below this one.
  rod(b,[[0,-1.94,0],[0,0,0],[0,1.45,0]],.049,0x211327);
  for(const y of [-1.79,-1.32,-.82,-.22,.22,.86,1.16]){
    rod(b,[[0,y-.023,0],[0,y+.023,0]],.065,brass,.09,3);
  }
  rod(b,[[0,-1.76,0],[0,-1.95,0],[0,-2.28,0]],[.059,.115,.003],iron);
  b.orb(0,-1.953,.077,.054,.091,.042,red,.92,8,6);

  // Swept crescent with a honed inside bevel and a crimson blood groove.
  const profile=t=>{
    const a=t*1.91;
    return [-1.49*Math.sin(a),.12+1.32*Math.cos(a),Math.sin(a),-Math.cos(a),
      .005+(.165+.104*Math.sin(t*3.3))*(1-t*t)];
  };
  forge(b,profile);
  // Socket braces, barbed spine and inlaid grip wrapping.
  for(let k=0;k<5;k++){
    const [x,y,nx,ny,w]=profile(.12+k*.095);
    const h=w+.17-.019*k;
    rod(b,[[x,y,0],[x-w*nx,y-w*ny,0],[x-h*nx-.125,y-h*ny,0]],
      [.076,.069,.001],iron,.08,6);
  }
  for(let k=0;k<7;k++){
    const y=-.79+.076*k;
    rod(b,[[-.038,y,.022],[0,y+.041,.052],[.038,y+.075,.022]],.009,red,.33,4);
  }
  for (const s of [-1,1]){
    b.patch(2,24,(u,t)=>{
      const [x,y,nx,ny,w]=profile(t);
      const v=.18+.12*u;
      return [x+nx*v*w,y+ny*v*w,s*(.49*w*(1-v)+.006)];
    },red,.79);
    rod(b,[[0,1.29,0],[.16*s,1.55,0],[.23*s,1.84,0]],[.074,.119,.002],iron);
    b.orb(0,1.39,s*.103,.122,.18,.067,brass,.04,10,6);
    b.orb(0,1.39,s*.165,.074,.125,.04,red,1,10,6);
  }
}

export function createBloodArms(body,material,arms){
  function pair(sculpt,name){
    const source=armor(body,material,sculpt);
    source.removeFromParent();
    const mesh=new THREE.InstancedMesh(source.geometry,material,2);
    mesh.name=name;
    mesh.frustumCulled=false;
    body.add(mesh);
    return mesh;
  }
  const sleeves=pair(upperSleeve,'reaper-sleeves');
  const bracers=pair(bloodGauntlet,'blood-vambraces');
  const solve=arms.map(({shoulder,elbow,blade})=>createArmReach(shoulder,elbow,blade));
  const poles=arms.map(({side})=>new THREE.Vector3(.92*side,-.8,-.42));
  const orientation=new THREE.Quaternion(), angle=new THREE.Euler(0,0,0,'YXZ');
  const center=new THREE.Vector3(), target=new THREE.Vector3(), matrix=new THREE.Matrix4();
  return (time,windup,action,fold,burst,reap,down)=>{
    const strike=Math.max(reap,action.hit);
    const load=Math.max(windup,burst);
    const wave=Math.sin(2.3*time);
    const slash=action.side<0 ? 1 : -1;
    // Draw the hook up, sweep it forward, then recover across the hips.
    angle.set(.04-.84*strike-.045*load, .12+.28*slash*strike,
      down ? 1.41 : 1.12+.036*wave-.51*load+.35*strike+.29*fold);
    orientation.setFromEuler(angle);
    center.set(-.115+.17*strike,down ? -.04 : .136+.028*wave+.28*load-.07*strike,.765-.14*strike);
    for(let i=0;i<arms.length;i++){
      const {shoulder,elbow,side,fist}=arms[i];
      target.set(0,-side*.53,0).applyQuaternion(orientation).add(center);
      solve[i](target,poles[i],orientation,fist);
      shoulder.updateMatrix();
      elbow.updateMatrix();
      sleeves.setMatrixAt(i,shoulder.matrix);
      bracers.setMatrixAt(i,matrix.multiplyMatrices(shoulder.matrix,elbow.matrix));
    }
    sleeves.instanceMatrix.needsUpdate=true;
    bracers.instanceMatrix.needsUpdate=true;
  };
}
