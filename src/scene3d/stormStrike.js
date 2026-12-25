import * as THREE from 'three';
import { playThunder } from '../audio/stormThunder.js';

// Branched strips outside the fighting circle. No flash over the game canvas.
export function createStormStrike(group) {
  const vertices=[];
  function branch(x,y,z,endX,endY,steps,w) {
    let a=x,b=y;
    for(let j=1;j<=steps;j++) {
      const k=j/steps;
      const c=x+(endX-x)*k+(k===1 ? 0 : (Math.random()-.5)*1.25);
      const d=y+(endY-y)*k;
      vertices.push(a-w,b,z,a+w,b,z,c+w,d,z,a-w,b,z,c+w,d,z,c-w,d,z);
      if(steps>10 && (j===5 || j===9)) branch(c,d,z,j===5 ? c+2.2 : c-2.6,d-3,7,.021);
      a=c; b=d;
    }
  }
  branch(1,17,0,0,0,20,.073);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const bolt=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({
    color:0xaedfff,transparent:true,side:THREE.DoubleSide,depthWrite:false
  }));
  bolt.name='perimeter-strike';
  group.add(bolt);
  let delay=.68, side=1;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function reset(){ bolt.visible=false; delay=.68; }
  reset();
  return {reset,update(dt,rage,audible){
    delay-=dt;
    if(delay<=0) {
      side=-side;
      bolt.position.set(side*(5.4+Math.random()*4),0,-8-Math.random()*5);
      bolt.scale.x=side*(.86+Math.random()*.65);
      bolt.material.opacity=reduced ? .32 : .98;
      bolt.visible=true;
      delay=3.9+Math.random()*1.9-rage*.97;
      if(audible) playThunder(side);
    }
    if(bolt.visible){
      bolt.material.opacity*=Math.exp(-dt*4.3);
      if(bolt.material.opacity<.015) bolt.visible=false;
    }
  }};
}
