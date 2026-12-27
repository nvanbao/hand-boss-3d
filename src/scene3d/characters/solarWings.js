import { joint } from './armorGeometry.js';
import { plumeBatch } from './crimsonSpirit.js';

// Layered streams rise from the shoulder blades, then curl inwards.
// Leaving the middle open keeps the face clear when seen from the front.
export function createFireMantle(torso,material){
  const wings=[-1,1].map(side=>{
    const wing=joint(torso,'flame-mantle',side*.58,1,-.43);
    plumeBatch(wing,material,'mantle-streams',10,(i,t)=>{
      const f=i/9;
      const wave=Math.sin(t*5.2+f*2.1);
      const width=(.32+.09*Math.sin(i*8))*(1-t*t);
      const x=side*(.06+1.71*f*t+.46*Math.sin(t*3.9)+wave*.18);
      const y=-.52*f+(2.04-f*.64+.21*Math.sin(i*5.38))*t+.16*wave;
      return [x,y,-.16*f-.67*t+.11*Math.sin(i+t*6),side*width,-width*.28,width*.33];
    });
    return {wing,side};
  });
  return (time,force)=>{
    for(const {wing,side} of wings){
      const beat=Math.sin(2.2*time+side*.37);
      wing.rotation.y=side*(.13+.1*beat+.12*force);
      wing.rotation.z=side*(-.03+.056*beat-.16*force);
      wing.scale.y=1+.04*beat+.1*force;
    }
  };
}

export function createFireSpiral(root,material){
  const spiral=joint(root,'fire-spiral');
  plumeBatch(spiral,material,'vortex-strands',11,(i,t)=>{
    const a=i*2.4+t*2.46;
    const r=(.27+.83*t+.27*Math.sin(4*t))*(.82+.23*Math.cos(i*5));
    const w=(.075+.135*Math.sin(t*Math.PI))*(1-.55*t);
    const y=.018+t*(1.55+.53*Math.sin(i*2.8));
    return [Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*w,.72*w,Math.sin(a)*w];
  });
  return (time,force)=>{
    spiral.rotation.y=time*1.25+force*.51;
    spiral.scale.setScalar(1+force*.16);
  };
}
