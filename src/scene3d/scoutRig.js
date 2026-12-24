import * as THREE from 'three';
import { armor, ENERGY, joint } from './characters/armorGeometry.js';
import { createArmorMaterial } from './characters/armorMaterial.js';
import { reach } from '../core/scoutHunt.js';

export function createScoutRig(scene) {
  const root = joint(scene,'seal-guardian');
  const body = joint(root,'beetle',0,.85);
  const material = createArmorMaterial(0xffba42);
  armor(body,material,({loft,gem,plate,pair})=>{
    loft(0x221832,[[-.39,.12,.14],[-.12,.42,.28],[.19,.35,.32],[.31,.09,.1]],7);
    gem(0xffb544,0,0,.312,.23,.25,.061);
    gem(ENERGY,0,0,.386,.13,.14);
    pair(()=>{
      plate(0x714191,[[.08,.16,.24],[.16,.46,.18],[.42,.56,0],[.34,.13,.2]], [.22,.23,.29],.08);
      plate(0xeca243,[[.31,.2,.14],[.52,.44,0],[.53,-.2,.1],[.31,-.55,.3]], [.42,-.12,.24],.14);
    });
  });
  const radius = new THREE.Mesh(new THREE.RingGeometry(reach-.04,reach,56),
    new THREE.MeshBasicMaterial({color:0x71eeff,transparent:true,opacity:.82,depthWrite:false}));
  radius.rotation.x = -Math.PI/2;
  radius.position.y = .022;
  root.add(radius);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.16,.29,4),radius.material);
  arrow.rotation.z = Math.PI;
  root.add(arrow);
  let time = 0;
  root.visible = false;
  return {
    root,
    anchor:()=>body.getWorldPosition(new THREE.Vector3()),
    update(dt,pos,player,near,color) {
      time += dt;
      root.position.set(pos.x,0,pos.z);
      body.position.y = .89+.14*Math.sin(time*4.5);
      body.rotation.y = Math.atan2(player.x-pos.x,player.z-pos.z);
      body.rotation.z = Math.sin(time*3)*.16;
      arrow.position.y = 1.94+.09*Math.sin(time*6);
      radius.material.color.setHex(near ? 0x86ff76 : 0x64edff);
      material.uniforms.accent.value.setHex(color);
    }
  };
}
