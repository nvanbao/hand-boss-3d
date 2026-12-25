import * as THREE from 'three';
import { createSkyFox } from './characters/skyFox.js';
import { createThunderHawk } from './characters/thunderHawk.js';

// Build each animal once, only after the first transformation.
export function createSpiritForms(scene) {
  const models={};
  let active=null, previewTime=0;
  function hide(){
    if(active) active.root.visible=false;
    active=null;
  }
  return {
    hide,
    start(art,player) {
      hide();
      if(art.tier!==3) return;
      const build=art.hero==='fox' ? createSkyFox : createThunderHawk;
      active=models[art.hero] ??= build(scene);
      active.root.visible=true;
      active.root.userData.spirit=art.hero;
      active.root.scale.setScalar(1);
      previewTime=1;
      active.root.position.copy(player.position);
      return active.root;
    },
    preview(dt,player) {
      if(!active) return;
      previewTime+=dt;
      active.root.rotation.y=player.rotation.y;
      active.pose(previewTime,0,false,0);
    },
    animate(art,t,player,target) {
      const {root,pose}=active;
      const scale=THREE.MathUtils.smoothstep(Math.min(t,art.duration-t),0,.45);
      const nearest=Math.min(...art.hits.map(([at])=>Math.abs(t-at)));
      const pounce=1-THREE.MathUtils.smoothstep(nearest,0,.34);
      const distance=Math.hypot(target.x-player.position.x,target.z-player.position.z);
      root.position.copy(player.position);
      root.rotation.y=player.rotation.y;
      root.scale.setScalar(Math.max(.001,scale));
      pose(t,pounce,t>art.hits.at(-1)[0]-.34,distance);
    },
    origin:()=>active.source.getWorldPosition(new THREE.Vector3())
  };
}
