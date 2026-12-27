import * as THREE from 'three';

// Use the live canvas dimensions. A phone in landscape can have the same
// aspect ratio as a desktop monitor but far less space for HUD and effects.
export function createSpiritFraming(camera) {
  let shortEdge=Infinity, hero=null, side=1;
  const origin=new THREE.Vector3(), focus=new THREE.Vector3();
  const compact=()=>camera.aspect<=1 || shortEdge<=560;
  return {
    resize(w,h){ shortEdge=Math.min(w,h); },
    clear(){ hero=null; },
    follow(id,player,target){
      if(!hero) side=target && target.x<player.x ? -1 : 1;
      hero=id;
      origin.copy(player);
      if(target) focus.copy(target);
      else focus.set(player.x,1.2,player.z-2.4);
      const separation=Math.hypot(focus.x-player.x,focus.z-player.z);
      const space=THREE.MathUtils.smoothstep(separation,1.65,6);
      if(compact()) return (id==='hawk' || id==='flame') ? .37+.073*space : .46+.112*space;
      return .65+.21*space;
    },
    frame(position,look,mode) {
      if(!hero || !['HUNT','BATTLE','ULTIMATE'].includes(mode)) return;
      const small=compact(), aspect=Math.max(.35,camera.aspect);
      const x=origin.x*.57+focus.x*.43;
      const z=origin.z*.57+focus.z*.43;
      const width=small ? 16.4 : 19;
      const depth=Math.hypot(origin.z-focus.z,origin.x-focus.x);
      const distance=Math.max(small ? 16.2 : (hero==='hawk' ? 18.25 : 16.8),width/aspect)+
        THREE.MathUtils.smoothstep(depth,3,11)*(small ? 2.25 : 5.5);
      const elevation=mode==='HUNT' ? .72 : small ? .575 : .47;
      // Keep one shoulder for the full transformation. Tracking every change
      // of target direction would flip the movement axes during a dash.
      const yaw=side*(small ? .38 : .31);
      const back=distance*Math.cos(elevation);
      look.set(x,small ? (mode==='HUNT' ? 1.14 : 1.9) : (hero==='hawk' ? 3.32 : 2.69),z);
      position.set(x+back*Math.sin(yaw),look.y+distance*Math.sin(elevation),z+back*Math.cos(yaw));
    }
  };
}
