import * as THREE from 'three';

// Trajectories and hit resolution run independently of the number of visible sprites.
export function createEnergyBolts(scene, effects, trail) {
  const capacity=48;
  const quad=new THREE.PlaneGeometry(2,2);
  const geometry=new THREE.InstancedBufferGeometry();
  geometry.setIndex(quad.index);
  geometry.setAttribute('position',quad.attributes.position);
  const positions=new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  const colors=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);
  geometry.setAttribute('originSize',positions.setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('tint',colors.setUsage(THREE.DynamicDrawUsage));
  geometry.instanceCount=0;
  const mesh=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      attribute vec4 originSize;
      attribute vec3 tint;
      varying vec2 local;
      varying vec3 paint;
      void main(){
        local=position.xy;
        paint=tint;
        vec4 center=viewMatrix*vec4(originSize.xyz,1.);
        center.xy+=local*originSize.w*1.92;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec3 paint;
      void main(){
        float d=length(local);
        float core=1.-smoothstep(.08,.34,d);
        float rim=1.-smoothstep(.0,.093,abs(d-.47));
        float alpha=1.-smoothstep(.28,.99,d);
        gl_FragColor=vec4(mix(paint,vec3(1.),.91*core+.36*rim),alpha*alpha);
        #include <colorspace_fragment>
      }`
  }));
  mesh.name='energy-bolts';
  mesh.visible=mesh.frustumCulled=false;
  mesh.renderOrder=8;
  mesh.raycast=()=>{};
  scene.add(mesh);
  let count=0;
  function launch(from,to,color,radius,duration,withTrail,onHit,offset=null){
    const start=from.clone(), end=to.clone(), point=from.clone();
    const shot={point,sliced:false};
    const tint=new THREE.Color(color);
    let age=0, trailTime=0;
    effects.push({update(dt){
      if(shot.sliced) return false;
      age+=dt;
      const t=Math.min(1,age/duration);
      point.lerpVectors(start,end,t);
      if(offset) point.addScaledVector(offset,2*t*(1-t));
      trailTime+=dt;
      if(withTrail && trailTime>=.027){
        trailTime=0;
        trail(point,color);
      }
      if(t>=1){
        onHit?.(end,shot);
        return false;
      }
      if(count<capacity){
        const size=offset ? radius*(1+.42*Math.sin(t*Math.PI)) : radius;
        positions.setXYZW(count,point.x,point.y,point.z,size);
        colors.setXYZ(count,tint.r,tint.g,tint.b);
        count++;
      }
      return true;
    }});
    return shot;
  }
  return {
    launch,
    curved(from,to,color,offset,duration=.34,radius=.22,onHit){
      launch(from,to,color,radius,duration,true,()=>onHit?.(),offset);
    },
    flush(){
      mesh.visible=count>0;
      geometry.instanceCount=count;
      if(count) positions.needsUpdate=colors.needsUpdate=true;
      count=0;
    }
  };
}
