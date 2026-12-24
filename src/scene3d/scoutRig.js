import * as THREE from 'three';
import { armor, ENERGY, joint } from './characters/armorGeometry.js';
import { createArmorMaterial } from './characters/armorMaterial.js';
import { reach, pickupRange } from '../core/scoutHunt.js';

export function createScoutRig(scene) {
  const root = joint(scene,'seal-guardian');
  const bodies = ['beetle','bat','warden'].map(name=>joint(scene,name));
  const [body,bat,warden] = bodies;
  for (const model of bodies) model.visible = false;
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
  armor(bat,material,({loft,plate,gem,pair})=>{
    loft(0x441634,[[-.29,.02,.04],[0,.22,.15],[.19,.16,.1]],5);
    gem(ENERGY,0,0,.171,.135,.055);
    pair(()=>{
      plate(0xff452d,[[.1,0,0],[.39,.34,.05],[.79,.16,-.09],[.45,-.05,0],[.29,-.26,0]],
        [.34,.071,.126],.07);
      plate(0xf9aa59,[[.03,.11,.05],[.16,.47,0],[.18,.12,0]],[.12,.19,.1]);
    });
  });
  armor(warden,material,({loft,plate,gem,pair})=>{
    loft(0x162944,[[-.58,.09,.17],[-.13,.31,.28],[.31,.32,.22],[.57,.08,.1]],6);
    gem(ENERGY,0,.22,.267,.13,.074);
    pair(()=>{
      plate(0x477dc9,[[0,-.52,.18],[.35,-.19,.27],[.41,.22,.25],[0,.07,.33]],
        [.15,-.13,.42],.12);
      loft(0xb6faff,[[-.46,.062,.087,0,.486],[.26,.108,.145,0,.486],[.76,.006,.005,0,.486]],5);
    });
  });
  const relic = new THREE.Mesh(new THREE.OctahedronGeometry(.32),
    new THREE.MeshBasicMaterial({color:0xffffff}));
  root.add(relic);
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
    anchor:()=>root.localToWorld(new THREE.Vector3(0,.94,0)),
    hide() {
      root.visible = false;
      for (const mesh of bodies) mesh.visible = false;
    },
    update(dt,patrol,player,near,color) {
      time += dt;
      const item = patrol.drop;
      const target = patrol.position;
      root.visible = true;
      root.position.set(target.x,0,target.z);
      for (const mesh of bodies) mesh.visible = false;
      for (const enemy of patrol.enemies) {
        if (!enemy.hp) continue;
        const mesh = bodies[enemy.kind];
        mesh.visible = true;
        mesh.position.set(enemy.x,.91+.13*Math.sin(time*4+enemy.kind),enemy.z);
        mesh.rotation.y = Math.atan2(player.x-enemy.x,player.z-enemy.z);
        mesh.rotation.z = Math.sin(time*3)*.16;
        mesh.scale.y = enemy.kind===1 ? 1+.31*Math.sin(time*11) : 1;
      }
      relic.visible = !!item;
      if (item) {
        relic.position.y = .63+.14*Math.cos(time*4);
        relic.rotation.y = time*2;
        relic.material.color.setHex(item.color);
      }
      arrow.position.y = (item ? 1.36 : 1.94)+.09*Math.sin(time*6);
      radius.scale.setScalar(item ? pickupRange/reach : 1);
      radius.material.color.setHex(item ? item.color : near ? 0x86ff76 : 0x64edff);
      material.uniforms.accent.value.setHex(color);
    }
  };
}
