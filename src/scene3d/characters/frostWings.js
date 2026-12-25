import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { approach } from './stance.js';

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
    const blue=new THREE.Color(0x2a1f7a), edge=new THREE.Color(0x6df6ff);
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
  return (phase,windup,hit,rage,fallen,dt=0.05)=>{
    // Asymmetric dragon wingbeat: brisk powerful downstroke, graceful gliding hang-time upstroke.
    const raw=Math.sin(phase);
    const up=raw+.24*Math.sin(phase*2-.35);
    for(const {arm,side} of wings) {
      const targetZ=side*(.26*up-.027+.22*windup-.44*hit-.62*fallen);
      const targetY=side*(.058-.11*Math.cos(phase)+.46*hit+.66*fallen);
      const targetX=.14*Math.cos(phase)-.18*windup+.08*hit;
      arm.rotation.z=approach(arm.rotation.z,targetZ,12,dt);
      arm.rotation.y=approach(arm.rotation.y,targetY,12,dt);
      arm.rotation.x=approach(arm.rotation.x,targetX,12,dt);
      arm.scale.y=approach(arm.scale.y,1+.15*rage+.14*windup,8,dt);
    }
  };
}
