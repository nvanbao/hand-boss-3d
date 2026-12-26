import * as THREE from 'three';
import { createEnergyLane } from './energyLane.js';

// A whole row of irregular spires shares one geometry. The long local Z
// axis is rotated onto the long axis of the announced lane on launch.
function ridge(frost) {
  const vertices=[], colors=[];
  const count=frost ? 17 : 23;
  function point(p,shade){
    vertices.push(...p);
    colors.push(shade,shade,shade);
  }
  for(let i=0;i<count;i++){
    const center=(i+.5)/count-.5;
    const lean=.17*Math.sin(i*12.3), h=.53+.47*Math.cos(i*7.9)**2;
    const tip=[lean,h,center+.013*Math.cos(i*4.)];
    const base=[], waist=[];
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      base.push([.48*Math.cos(a),0,center+Math.sin(a)*.72/count]);
      waist.push([lean*.7+.29*Math.cos(a),h*(frost ? .47 : .78),center+Math.sin(a)*.46/count]);
    }
    for(let j=0;j<6;j++){
      const k=(j+1)%6, value=.38+.48*((i+j)%3)/2;
      point(base[j],.065);point(waist[j],value);point(base[k],.065);
      point(base[k],.065);point(waist[j],value);point(waist[k],value);
      point(waist[j],value);point(tip,1.32);point(waist[k],value);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return g;
}

export function createElementalStrikes(){
  const lane=createEnergyLane();
  const ice=ridge(true), stone=ridge(false);
  const rock=new THREE.IcosahedronGeometry(1,1);
  const path=Array.from({length:20},(_,i)=>{
    const end=i===0 || i===19;
    return new THREE.Vector3(end ? 0 : Math.sin(i*9.2)*.34,1-i/19,end ? 0 : Math.cos(i*4)*.2);
  });
  const bolt=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),38,.063,6,false);
  const palette={shards:0x80f7ff,glacier:0x8adfff,upheaval:0xffab4e,fault:0xf79e59,
    inferno:0xff4916,tempest:0xcabaff,eclipse:0xe1a2ff,laser:0xff565f,cross:0xff5271};
  const spires=new THREE.MeshBasicMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexColors:true
  });
  spires.forceSinglePass=true;
  const impact=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false});
  function prepare(mesh,id,zone,i){
    const strip=!zone.radius;
    const color=palette[id] ?? 0xff7947;
    if(strip && ['laser','cross','eclipse','inferno'].includes(id)){
      mesh.geometry=lane.geometry;
      mesh.material=lane.material;
      lane.set(id,color);
    } else {
      mesh.material=strip ? spires : impact;
      mesh.material.color.setHex(color);
      mesh.geometry=strip ? (id==='shards' || id==='glacier' ? ice : stone) :
        id==='tempest' ? bolt : rock;
    }
    mesh.position.set(zone.x,.05,zone.z);
    mesh.rotation.set(0,strip ? (zone.width>zone.depth ? Math.PI/2 : 0) : i*2,0);
  }
  function animate(mesh,zone,t,fade){
    mesh.visible=true;
    if(mesh.geometry===lane.geometry){
      lane.animate(mesh,zone,t,fade);
    }else if(mesh.geometry===bolt){
      mesh.scale.set(1,9*t,1);
      mesh.position.y=9*(1-t);
      mesh.material.opacity=.97*fade;
    }else if(zone.radius){
      mesh.scale.setScalar(zone.radius*(.19+.43*t)*fade);
      mesh.position.y=.24+6*(1.-t*t);
      mesh.rotation.x=t*4.15;
      mesh.material.opacity=.78*fade;
    }else{
      const height=mesh.geometry===ice ? 1.78 : 1.03;
      mesh.scale.set(Math.min(zone.width,zone.depth),height*t*t*fade,Math.max(zone.width,zone.depth));
      mesh.material.opacity=.84*fade;
    }
  }
  return {prepare,animate,rock,impact};
}
