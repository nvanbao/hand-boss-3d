import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';

// Each pair of curved digits bounds a cambered, scalloped sail. The digits,
// leading spar and web share their control points and animate as one wing.
export function createFrostWings(chest,material) {
  const wrist=new THREE.Vector3(1.32,1.08,.38);
  const tips=[
    [3.48,1.39,-.52],[3.09,.32,-.91],[2.64,-.22,-1.16],
    [1.94,-.58,-1.34],[1.16,-.69,-1.37],[.08,-.35,-.99],[0,0,.03]
  ];
  const rays=tips.map(([x,y,z],i)=>new THREE.QuadraticBezierCurve3(wrist,
    new THREE.Vector3((x+wrist.x)*.5+(i===0 ? .12 : .09),
      (y+wrist.y)*.5+(i===0 ? .46 : .1),(z+wrist.z)*.5+.14),
    new THREE.Vector3(x,y,z)));
  const wings=[];
  for(const side of [-1,1]){
    const arm=joint(chest,'frost-wing',side*.35,.17,.12);
    arm.scale.x=side;
    smoothMesh(arm,material,({tube})=>{
      tube([[0,0,0],[.47,.33,-.12],[.86,.59,-.06],wrist],
        [.22,.164,.105,.112],{colorFn:()=>0x204879,tubularSegs:14});
      tube([wrist,[1.43,1.33,.43],[1.58,1.64,.38]],[.105,.062,.003],
        {colorFn:()=>0xc9f9ff,energyFn:t=>.28+.63*t,tubularSegs:10});
      for(const [i,ray] of rays.entries()) {
        tube(ray.getPoints(7),[i===0 ? .111 : .065,.045,.026,.002],{
          colorFn:t=>t>.76 ? 0xafebff : 0x23508f,energyFn:t=>.12+.7*t*t,
          radialSegs:8,tubularSegs:16
        });
      }
    },'glacier-spars');
    const positions=[],paint=[],energy=[],uv=[],indices=[];
    const a=new THREE.Vector3(),b=new THREE.Vector3(),p=new THREE.Vector3();
    const blue=new THREE.Color(0x203574), edge=new THREE.Color(0x62deef);
    const tint=new THREE.Color();
    for(let panel=0;panel<rays.length-1;panel++){
      for(let i=0;i<=14;i++) for(let j=0;j<=10;j++){
        const u=j/10,v=i/14;
        const curve=Math.sin(u*Math.PI);
        const r=.015+.985*v-.17*curve*v**4;
        rays[panel].getPoint(r,a);
        rays[panel+1].getPoint(r,b);
        p.lerpVectors(a,b,u);
        p.z-=.105*curve*Math.sin(r*Math.PI);
        const index=positions.length/3;
        positions.push(p.x,p.y,p.z);
        tint.copy(blue).lerp(edge,.08+.44*v*v+.15*curve);
        paint.push(tint.r,tint.g,tint.b);
        energy.push(-1);
        uv.push(u,v);
        if(i && j) indices.push(index-12,index-11,index,index-12,index,index-1);
      }
    }
    const web=new THREE.BufferGeometry();
    for(const [key,array,n] of [['position',positions,3],['paint',paint,3],['energy',energy,1],['uv',uv,2]]) {
      web.setAttribute(key,new THREE.Float32BufferAttribute(array,n));
    }
    web.setIndex(indices);
    web.computeVertexNormals();
    const sail=new THREE.Mesh(web,material);
    sail.name='aurora-sail';
    arm.add(sail);
    wings.push({arm,side});
  }
  return (phase,windup,hit,rage,fallen)=>{
    const up=Math.sin(phase);
    for(const {arm,side} of wings) {
      arm.rotation.z=side*(.31*up+.06+.19*windup-.4*hit-.62*fallen);
      arm.rotation.y=side*(.23-.16*Math.cos(phase)+.43*hit+.66*fallen);
      arm.rotation.x=.12*Math.cos(phase)-.16*windup;
      arm.scale.y=1+.12*rage+.12*windup;
    }
  };
}
