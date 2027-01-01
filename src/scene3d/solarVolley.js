import { createBlackFire } from './blackFire.js';
import * as THREE from 'three';
import { createSmoothBuilder } from './characters/smoothGeometry.js';

// Pool geometry across the three salvos. Only the leading arrow resolves
// a basic attack. Seal damage stays on the combat simulation clock.
export function createSolarVolley(scene) {
  let geometry,material,pyre,life=0,clock=0;
  const pool=[];
  const forward=new THREE.Vector3(0,0,1), tangent=new THREE.Vector3();
  function acquire(){
    const free=pool.find(a=>!a.mesh.visible);
    if(free) return free;
    if(!geometry){
      const b=createSmoothBuilder();
      const stroke=(path,radii,color)=>b.tube(path,radii,{
        radialSegs:6,tubularSegs:6,colorFn:()=>color
      });
      stroke([[0,0,-1.65],[0,0,-.55],[0,0,0]],[.001,.04,.068],0xffd678);
      for(const s of [-1,1]){
        stroke([[s*.18,0,-.39],[s*.074,0,-.24],[0,0,0]],[.005,.076,.003],0xff5016);
        stroke([[s*.17,0,-1.41],[0,0,-.86]],[.004,.042],0xff7931);
      }
      geometry=b.build();
      geometry.setAttribute('color',geometry.attributes.paint);
      material=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
    }
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name='flying-sun-arrow';
    scene.add(mesh);
    const arrow={mesh,start:new THREE.Vector3(),end:new THREE.Vector3(),curve:new THREE.Vector3()};
    pool.push(arrow);
    return arrow;
  }

  function shoot(from,to,tier,duration,onHit,black=false){
    const count=tier===2 ? 5 : tier===3 ? 3 : 1;
    for(let i=0;i<count;i++){
      const a=acquire(), k=i===0 ? 0 : Math.ceil(i/2)*(i%2 ? -1 : 1);
      a.mesh.visible=true;
      a.mesh.position.copy(from);
      a.start.copy(from);
      a.end.copy(to);
      a.curve.set(k*(tier===3 ? 2.3 : 1.15),tier===2 ? 3.9-Math.abs(k)*.55 : .24+Math.abs(k),0);
      a.mesh.scale.setScalar(tier===3 && !i ? 1.7 : 1);
      a.duration=duration;
      a.age=0;
      a.black=black && i===0;
      if(a.black){
        a.fire ??= createBlackFire(a.mesh,'blackfire-tail');
        a.fire.rotation.x=-Math.PI/2;
        a.fire.scale.set(.97,2.75,.97);
      }
      if(a.fire) a.fire.visible=a.black;
      a.callback=i===0 ? onHit : null;
    }
  }
  function ignite(point,duration=.68){
    pyre ??= createBlackFire(scene,'blackfire-impact');
    pyre.position.copy(point);
    pyre.position.y-=.88;
    pyre.visible=true;
    pyre.scale.set(2.8,3.1,2.8);
    pyre.material.uniforms.alpha.value=1;
    life=duration;
  }
  function update(dt){
    clock+=dt;
    if(life>0){
      life=Math.max(0,life-dt);
      pyre.visible=life>0;
      pyre.material.uniforms.alpha.value=Math.min(1,life*4);
      pyre.material.uniforms.clock.value=clock;
      pyre.rotation.y+=dt*3;
    }
    for(const a of pool){
      if(!a.mesh.visible) continue;
      a.age+=dt;
      if(a.black) a.fire.material.uniforms.clock.value=clock;
      const t=Math.min(1,a.age/a.duration);
      a.mesh.position.lerpVectors(a.start,a.end,t).addScaledVector(a.curve,4*t*(1-t));
      tangent.subVectors(a.end,a.start).addScaledVector(a.curve,4-8*t);
      a.mesh.quaternion.setFromUnitVectors(forward,tangent.normalize());
      if(t===1){
        const hit=a.callback;
        a.callback=null;
        a.mesh.visible=false;
        if(a.black && dt<.64) ignite(a.end);
        hit?.();
      }
    }
  }
  return {shoot,update,ignite};
}
