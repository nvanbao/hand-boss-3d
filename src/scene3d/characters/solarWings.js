import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { plumeBatch } from './crimsonSpirit.js';

// Three overlapping courses of flight feathers follow the same arched leading
// edge. The tapered trailing edge is visible from both sides of the model.
function flightFan(b,side){
  for(let row=0;row<3;row++){
    const count=19-row*3;
    for(let i=0;i<count;i++){
      const f=i/(count-1);
      const x=.078+f*.941;
      const y=.37*Math.sin(f*2.11)-.245*(1-f)+.083*row;
      const length=(1.14+.584*f)*(1-row*.191);
      const angle=-1.346+1.725*f+.153*row;
      const dx=Math.cos(angle), dy=Math.sin(angle);
      b.patch(6,13,(u,t)=>{
        const barb=Math.sin(Math.PI*t**.71);
        const w=(u-.5)*(.35+.087*f)*barb;
        return [side*(x+length*t*dx-w*dy),
          y+length*t*dy+w*dx-.29*t*t+.08*Math.sin(Math.PI*t),
          -.57*f-.208*t+.085*row+.037*Math.sin(Math.PI*u)];
      },row===2 ? 0xd6320c : i%2 ? 0x991418 : 0xb51b0a,-5);
    }
  }
}

export function createFireMantle(torso,body,veil){
  const wings=[-1,1].map(side=>{
    const wing=joint(torso,'flame-mantle',side*.39,.939,-.268);
    smoothMesh(wing,body,b=>flightFan(b,side),'fire-flight');
    plumeBatch(wing,veil,'mantle-streams',14,(i,t)=>{
      const f=(i+.5)/14;
      const y=.06+.854*f+.096*Math.sin(4*f);
      return [side*(2.33*f+t*.213),y-.156+t*(.51+.16*Math.sin(i*7.36)),
        -.673*f,.177*(1-t*t),.026,.031];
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
