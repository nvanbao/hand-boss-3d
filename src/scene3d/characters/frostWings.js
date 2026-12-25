import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';

// Each pair of curved digits bounds a cambered, scalloped sail. The digits,
// leading spar and web share their control points and animate as one wing.
export function createFrostWings(chest,material) {
  const wrist=new THREE.Vector3(1.425,1.37,.14);
  const tips=[
    [3.67,1.957,-.287],[3.21,.28,-.58],[2.733,-.39,-.809],
    [2.038,-.81,-1.189],[1.244,-.816,-1.31],[.08,-.35,-.99],[0,0,.03]
  ];
  const rays=tips.map(([x,y,z],i)=>new THREE.QuadraticBezierCurve3(wrist,
    new THREE.Vector3((x+wrist.x)*.5+(i===0 ? .12 : .09),
      (y+wrist.y)*.5+(i===0 ? .46 : .1),(z+wrist.z)*.5+.14),
    new THREE.Vector3(x,y,z)));
  const wings=[];
  for(const side of [-1,1]){
    const arm=joint(chest,'frost-wing',side*.35,.17,.12);
    arm.scale.x=side*.905;
    smoothMesh(arm,material,({tube})=>{
      tube([[0,0,0],[.47,.33,-.219],[.96,.725,-.09],wrist],
        [.249,.189,.14,.126],{colorFn:()=>0x204879,tubularSegs:14});
      tube([wrist,[1.503,1.619,.203],[1.792,1.923,.077]],[.105,.062,.003],
        {colorFn:()=>0xc9f9ff,energyFn:t=>.28+.63*t,tubularSegs:10});
      for(const [i,ray] of rays.entries()) {
        tube(ray.getPoints(7),[i===0 ? .127 : .074,.055,.029,.002],{
          colorFn:t=>t>.78 ? 0xa9edff : 0x3b6697,energyFn:t=>.12+.7*t*t,
          radialSegs:8,tubularSegs:16
        });
      }
    },'glacier-spars');
    const positions=[],paint=[],energy=[],uv=[],indices=[];
    const a=new THREE.Vector3(),b=new THREE.Vector3(),p=new THREE.Vector3();
    const blue=new THREE.Color(0x161e55), edge=new THREE.Color(0x62deef);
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
        tint.copy(blue).lerp(edge,.02+.67*v**3+.123*curve);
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
      arm.rotation.z=side*(.248*up-.027+.19*windup-.4*hit-.62*fallen);
      arm.rotation.y=side*(.058-.098*Math.cos(phase)+.43*hit+.66*fallen);
      arm.rotation.x=.12*Math.cos(phase)-.16*windup;
      arm.scale.y=1+.12*rage+.12*windup;
    }
  };
}
