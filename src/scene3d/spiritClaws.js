import * as THREE from 'three';

// A single reusable mesh traces all three talons from the leading paw.
// The strike crosses the target on the damage frame, then tapers away.
export function createSpiritClaws(scene){
  const geometry=new THREE.BufferGeometry();
  const steps=20;
  const pos=new THREE.BufferAttribute(new Float32Array(3*(steps+1)*2*3),3);
  pos.setUsage(THREE.DynamicDrawUsage);
  const triangles=[];
  for(let j=0;j<3;j++) for(let i=0;i<steps;i++){
    const n=(j*(steps+1)+i)*2;
    triangles.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  geometry.setIndex(triangles);
  geometry.setAttribute('position',pos);
  const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,
    depthTest:false,depthWrite:false});
  const mesh=new THREE.Mesh(geometry,mat);
  mesh.name='spirit-claws';
  mesh.frustumCulled=false;
  mesh.renderOrder=11;
  mesh.visible=false;
  scene.add(mesh);
  const mid=new THREE.Vector3(),side=new THREE.Vector3();
  let age=0,heavy=false,hand=1,callback;
  const start=new THREE.Vector3(),end=new THREE.Vector3();
  return {
    strike(from,to,strong,chain,hit){
      start.copy(from);
      end.copy(to);
      heavy=strong;
      hand=chain%2 ? -1 : 1;
      mat.color.setHex(strong ? 0xff8057 : 0xffdc8e);
      age=0;
      callback=hit;
      mesh.visible=true;
    },
    update(dt){
      if(!mesh.visible) return;
      age+=dt;
      const progress=Math.min(age/.19,1);
      mat.opacity=.97*(1-THREE.MathUtils.smoothstep(age,.16,.32));
      mid.lerpVectors(start,end,progress);
      const scale=heavy ? 1.36 : 1;
      for(let j=-1;j<=1;j++) for(let i=0;i<=steps;i++){
        const u=i/steps-.5;
        const x=hand*(u*1.84+.52-2.08*u*u)+j*.21;
        const y=-u*2.48+j*.166;
        const w=Math.sin(Math.PI*i/steps)*(heavy ? .094 : .064);
        const n=((j+1)*(steps+1)+i)*2;
        side.set(mid.x+scale*x,mid.y+scale*y,mid.z+.29-.47*u*u);
        pos.setXYZ(n,side.x-w,side.y-w*hand,side.z);
        pos.setXYZ(n+1,side.x+w,side.y+w*hand,side.z);
      }
      pos.needsUpdate=true;
      if(age>=.19 && callback){
        const hit=callback;
        callback=null;
        hit();
      }
      if(age>=.32) mesh.visible=false;
    }
  };
}
