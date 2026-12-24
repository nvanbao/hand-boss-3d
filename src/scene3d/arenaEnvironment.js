import * as THREE from 'three';
import { createDuskValley } from './duskValley.js';
import { createSunkenCitadel } from './sunkenCitadel.js';

export function createArenaEnvironment(scene) {
  const rage = { value:0 };
  createDuskValley(scene,rage);
  const flutter = createSunkenCitadel(scene);
  scene.fog = new THREE.Fog(0xd88c68,13,67);

  const grains = new Float32Array(180*3);
  for (let i=0; i<grains.length; i+=3) {
    grains[i] = Math.random()*36-18;
    grains[i+1] = Math.random()*6;
    grains[i+2] = Math.random()*24-16;
  }
  const geometry = new THREE.BufferGeometry();
  const points = new THREE.BufferAttribute(grains,3);
  geometry.setAttribute('position',points);
  const dust = new THREE.Points(geometry,new THREE.PointsMaterial({
    color:0xffcd85, size:.055, transparent:true, opacity:.54, depthWrite:false
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  let time = 0;
  let enraged = false;
  return {
    setEnraged(next) {
      enraged = next;
      dust.material.color.setHex(next ? 0xff6637 : 0xffcd85);
      scene.fog.color.setHex(next ? 0xa44943 : 0xd88c68);
    },
    update(dt) {
      rage.value = THREE.MathUtils.damp(rage.value,enraged ? 1 : 0,3,dt);
      const wind = dt*(1+rage.value*1.55);
      time += wind;
      flutter(time);
      for (let i=0; i<grains.length; i+=3) {
        grains[i] += wind*(1.2+i%5*.2);
        if (grains[i]>18) grains[i] -= 36;
        grains[i+1] += wind*.19*Math.sin(time+i);
      }
      points.needsUpdate = true;
    }
  };
}
