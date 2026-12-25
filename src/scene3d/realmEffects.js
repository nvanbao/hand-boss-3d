import * as THREE from 'three';

const tints={sand:0xffbf58,frost:0x99eaff,oni:0xff5027,storm:0xbb94ff,void:0xf28cff};
const count=64, tau=2*Math.PI;

// One floor mesh and one animated ribbon mesh per hazard. Update the existing
// vertices in place, including the safe interior of the moving fire wave.
function bands(parent,n,alpha) {
  const geometry=new THREE.BufferGeometry();
  const pos=new THREE.BufferAttribute(new Float32Array(n*count*6),3);
  pos.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',pos);
  const indices=[];
  for(let j=0;j<n;j++) for(let i=0;i<count-1;i++){
    const a=(j*count+i)*2;
    indices.push(a,a+1,a+2,a+2,a+1,a+3);
  }
  geometry.setIndex(indices);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    transparent:true,opacity:alpha,depthWrite:false,side:THREE.DoubleSide
  }));
  mesh.frustumCulled=false;
  parent.add(mesh);
  return {mesh,pos};
}

export function createRealmEffects(scene) {
  const root=new THREE.Group();
  root.name='realm-ultimate';
  scene.add(root);
  root.visible=false;
  const slots=Array.from({length:3},()=>{
    const group=new THREE.Group();
    root.add(group);
    return {group,floor:bands(group,1,.33),air:bands(group,3,.72)};
  });
  return function draw(frame) {
    root.visible=!!frame;
    if(!frame) return;
    const {zones,t,id,warning}=frame;
    for(const [index,{group,floor,air}] of slots.entries()){
      const zone=zones[index];
      group.visible=!!zone;
      if(!zone) continue;
      const {kind,x,z,r,inner,charge,live}=zone;
      group.position.set(x,.072,z);
      floor.mesh.material.color.setHex(kind==='vortex' ? 0x100325 : tints[id]);
      floor.mesh.material.opacity=warning ? .23 : kind==='vortex' ? .93 : live ? .37 : .19;
      air.mesh.material.color.setHex(warning ? 0xffdc93 : tints[id]);
      air.mesh.material.opacity=warning ? .55 : .76;
      for(let i=0;i<count;i++){
        const u=i/(count-1), a=u*tau, k=i*2;
        const c=Math.cos(a),s=Math.sin(a);
        floor.pos.setXYZ(k,c*inner,0,s*inner);
        floor.pos.setXYZ(k+1,c*r,0,s*r);
        // Outer border remains visible throughout the windup.
        air.pos.setXYZ(k,c*r,.025,s*r);
        air.pos.setXYZ(k+1,c*(r-.069),.036,s*(r-.069));
        for(let j=1;j<3;j++){
          const q=k+j*count*2;
          let b=a+t*j, radius=r*(warning ? .89 : .73),y=.09,h=.063,width=.073;
          if(warning){
            radius=r*(j===1 ? .79 : .92);
          } else if(kind==='cyclone'){
            b=a*2.74+Math.PI*j-t*7;
            radius=.12+u*1.17;
            y=u*3.97;
            width=.16;
            h=.11+.32*u;
          } else if(kind==='ice'){
            radius=r*(j===1 ? .83 : .47);
            b=a+j;
            h=i%3 ? .08 : .57+.44*Math.sin(a*4+t);
            width=.13;
          } else if(kind==='flame'){
            radius=j===1 ? r-.04 : inner;
            h=.23+.38*Math.abs(Math.sin(10*a+6*t))+.17*Math.sin(21*a);
            width=.18;
          } else if(kind==='bolt'){
            if(live){
              y=u*8.2;
              b=j*3.14+u*28;
              radius=.13+.16*Math.sin(u*55+t*13);
              width=.21;
              h=.1;
            } else radius=r*(j===1 ? 1-charge : .84);
          } else if(kind==='sandpit'){
            radius=r*(.91-.69*u);
            b=a*2+j*3.14-4*t;
          } else {
            b=a*2+j*3.14+t*5;
            radius=.09+u*r;
            y=.14+(1-u)*1.35;
            h=.139;
            width=.13;
          }
          const dx=Math.cos(b),dz=Math.sin(b);
          air.pos.setXYZ(q,dx*radius,y,dz*radius);
          air.pos.setXYZ(q+1,dx*(radius-width),y+h,dz*(radius-width));
        }
      }
      floor.pos.needsUpdate=air.pos.needsUpdate=true;
    }
  };
}
