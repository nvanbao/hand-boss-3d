import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { plumeBatch } from './crimsonSpirit.js';

// Two overlapping courses of flight feathers follow the same arched leading
// edge. The stepped trailing edge is visible from both sides of the model.
function flightFan(b,side){
  function point(t,v,offset){
    const top=.115+.867*Math.sin(2.92*t)-.46*t*t;
    const span=1.18+.26*Math.sin(4*t)+.45*t**3;
    return [side*(2.32*t+(.38-.36*t)*v+.18*Math.sin(v*2.41)*t),
      top-v*span-.77*t**4,-.636*t-.148*Math.sin(t*4.2)+.28*v*v+offset];
  }
  b.patch(32,10,(u,v)=>point(u,v,0),0x9a200c);
  for(const dir of [-1,1]){
    for(let row=0;row<2;row++){
      const n=12+row*3;
      for(let i=0;i<n;i++){
        b.patch(4,6,(u,v)=>{
          const x=(i+u)/n;
          const t=(row===0 ? 1.07 : .62)*v+.08*u*v;
          const depth=.019+.016*row+.042*v*(1-u)+.012*Math.sin(u*Math.PI);
          return point(x,t,dir*depth);
        },row===1 ? 0xc43614 : 0xa12b11,-5);
      }
    }
    b.patch(26,4,(u,v)=>point(u,.152*v,dir*(.064+.018*Math.sin(v*Math.PI))),0xd95515,-1);
  }
}

export function createFireMantle(torso,body,veil){
  const wings=[-1,1].map(side=>{
    const wing=joint(torso,'flame-mantle',side*.39,.939,-.268);
    smoothMesh(wing,body,b=>flightFan(b,side),'fire-flight');
    plumeBatch(wing,veil,'mantle-streams',14,(i,t)=>{
      const f=(i+.5)/14;
      const y=.115+.867*Math.sin(2.92*f)-.46*f*f-.77*f**4;
      return [side*(2.32*f+t*.16),y-.156+t*(.51+.16*Math.sin(i*7.36)),
        -.636*f-.148*Math.sin(f*4.2),.177*(1-t*t),.026,.031];
    });
    return {wing,side};
  });
  return (time,force)=>{
    for(const {wing,side} of wings){
      const beat=Math.sin(2.2*time+side*.37);
      wing.rotation.y=side*(.22+.17*beat+.51*force);
      wing.rotation.z=side*(.04+.099*beat+.14*force);
      wing.rotation.x=-.074+.07*beat;
    }
  };
}

export function createFireSpiral(root,material){
  const spiral=joint(root,'fire-spiral');
  plumeBatch(spiral,material,'vortex-strands',11,(i,t)=>{
    const a=i*2.4+t*2.46;
    const r=(.53+.76*t+.27*Math.sin(4*t))*(.82+.23*Math.cos(i*5));
    const w=(.058+.07*Math.sin(t*Math.PI))*(1-.55*t);
    const y=.018+t*(1.55+.53*Math.sin(i*2.8));
    return [Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*w,.72*w,Math.sin(a)*w];
  });
  return (time,force)=>{
    spiral.rotation.y=time*1.25+force*.51;
    spiral.scale.setScalar(1+force*.16);
  };
}
