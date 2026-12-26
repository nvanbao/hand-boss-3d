import * as THREE from 'three';
import { createAttackMarkers } from './attackMarkers.js';
import { createElementalStrikes } from './elementalStrikes.js';

export function createDangerZones(scene) {
  const group=new THREE.Group();
  group.name='boss-warnings';
  group.visible=false;
  scene.add(group);
  const markers=createAttackMarkers();
  const strikes=createElementalStrikes();
  const plane=new THREE.PlaneGeometry();
  const slots=Array.from({length:3},()=>{
    const mark=new THREE.Mesh(plane,markers.disc);
    mark.renderOrder=12;
    const effect=new THREE.Mesh(strikes.rock,strikes.impact);
    group.add(mark,effect);
    return {mark,effect};
  });
  let attack=null, elapsed=0, fade=0, launched=false;
  function clear(){
    attack=null;
    group.visible=false;
  }
  return {
    clear,
    warn(skill){
      attack=skill;
      launched=false;
      fade=elapsed=0;
      markers.set(0);
      group.visible=true;
      slots.forEach(({mark,effect},i)=>{
        const zone=skill.zones[i];
        mark.visible=!!zone;
        effect.visible=false;
        if(!zone) return;
        mark.position.set(zone.x,.035+i*.003,zone.z);
        mark.material=zone.radius ? markers.disc : markers.strip;
        mark.rotation.set(-Math.PI/2,0,0);
        if(zone.radius) mark.scale.set(zone.radius*2,zone.radius*2,1);
        else {
          if(zone.width>zone.depth) mark.rotateZ(Math.PI/2);
          mark.scale.set(Math.min(zone.width,zone.depth),Math.max(zone.width,zone.depth),1);
        }
        strikes.prepare(effect,skill.id,zone,i);
      });
    },
    charge(p){ markers.set(p); },
    launch(){
      if(!attack) return;
      launched=true;
      elapsed=0;
      markers.set(1,true);
    },
    impact(){
      if(!attack) return;
      elapsed=attack.flight;
      fade=.24;
    },
    update(dt){
      if(!attack) return;
      if(!launched){
        if(attack.id==='scout'){
          elapsed+=dt;
          markers.set(elapsed/attack.windup);
        }
        return;
      }
      if(fade>0){
        fade=Math.max(0,fade-dt);
        if(!fade) return clear();
        markers.set(1,true,fade/.24);
      }
      if(attack.id==='bolt' || attack.id==='scout') return;
      elapsed+=dt;
      const progress=Math.min(1,elapsed/attack.flight);
      for(let i=0;i<attack.zones.length;i++){
        strikes.animate(slots[i].effect,attack.zones[i],progress,fade ? fade/.24 : 1);
      }
    }
  };
}
