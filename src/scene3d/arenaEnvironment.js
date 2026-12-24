import * as THREE from 'three';
import { createDuskValley } from './duskValley.js';
import { createSunkenCitadel } from './sunkenCitadel.js';
import { createAshCanyon } from './ashCanyon.js';
import { createFrostBridge } from './frostBridge.js';
import { createStormSpire } from './stormSpire.js';
import { createVoidSanctum } from './voidSanctum.js';
import { createPortalGate } from './portalGate.js';
import { createTreasureChest } from './treasureChest.js';

export function createArenaEnvironment(scene) {
  const rage = { value: 0 };
  const winter = { value: 0 };
  createDuskValley(scene, rage, winter);
  const flutter = createSunkenCitadel(scene);
  const ashCanyon = createAshCanyon(scene);
  const frostBridge = createFrostBridge(scene);
  const stormSpire = createStormSpire(scene);
  const voidSanctum = createVoidSanctum(scene);
  const portal = createPortalGate(scene);
  const chest = createTreasureChest(scene);
  const citadel = scene.getObjectByName('sunken-citadel');
  const banners = scene.children.find((mesh) => mesh.isInstancedMesh);
  // Đẩy sương mù ra xa để phông cảnh, núi lửa, cầu băng và thành cổ sắc nét hơn
  scene.fog = new THREE.Fog(0xd88c68, 22, 86);

  const grains = new Float32Array(180 * 3);
  for (let i = 0; i < grains.length; i += 3) {
    grains[i] = Math.random() * 36 - 18;
    grains[i + 1] = Math.random() * 6;
    grains[i + 2] = Math.random() * 24 - 16;
  }
  const geometry = new THREE.BufferGeometry();
  const points = new THREE.BufferAttribute(grains, 3);
  geometry.setAttribute('position', points);
  const dust = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xffcd85,
      size: 0.055,
      transparent: true,
      opacity: 0.54,
      depthWrite: false
    })
  );
  dust.frustumCulled = false;
  scene.add(dust);

  let time = 0;
  let enraged = false;
  let stageId = 'oni';

  function applyPalette() {
    if (stageId === 'frost') {
      dust.material.color.setHex(0xd8ffff);
      scene.fog.color.setHex(enraged ? 0x3b6fa8 : 0x75aadc);
    } else if (stageId === 'sand') {
      dust.material.color.setHex(enraged ? 0xff4518 : 0xffaa44);
      scene.fog.color.setHex(enraged ? 0x6e2318 : 0x8d4a2a);
    } else if (stageId === 'storm') {
      dust.material.color.setHex(enraged ? 0x67e8f9 : 0xc4b5fd);
      scene.fog.color.setHex(enraged ? 0x312e81 : 0x1e1b4b);
    } else if (stageId === 'void') {
      dust.material.color.setHex(enraged ? 0xffd166 : 0xe9d5ff);
      scene.fog.color.setHex(enraged ? 0x2a1438 : 0x120a21);
    } else {
      dust.material.color.setHex(enraged ? 0xff6637 : 0xffcd85);
      scene.fog.color.setHex(enraged ? 0xa44943 : 0xd88c68);
    }
  }

  return {
    chest,
    setStage(stage) {
      stageId = stage?.id || 'oni';
      winter.value = stageId === 'frost' || stageId === 'storm' ? 1 : 0;

      if (citadel) citadel.visible = stageId === 'oni';
      if (banners) banners.visible = stageId === 'oni';
      ashCanyon.group.visible = stageId === 'sand';
      frostBridge.group.visible = stageId === 'frost';
      stormSpire.group.visible = stageId === 'storm';
      voidSanctum.group.visible = stageId === 'void';
      chest.hide();

      this.setEnraged(false);
    },
    setEnraged(next) {
      enraged = next;
      applyPalette();
    },
    openPortal(color) {
      portal.open(color);
    },
    closePortal() {
      portal.close();
    },
    update(dt) {
      rage.value = THREE.MathUtils.damp(rage.value, enraged ? 1 : 0, 3, dt);
      const wind = dt * (1 + rage.value * 1.55);
      time += wind;
      portal.update(dt);
      chest.update(dt);

      if (stageId === 'sand') {
        ashCanyon.update(time);
        for (let i = 0; i < grains.length; i += 3) {
          grains[i + 1] += wind * (0.9 + (i % 5) * 0.28);
          grains[i] += Math.sin(time + i) * wind * 0.35;
          if (grains[i + 1] > 6.5) grains[i + 1] = 0.05;
        }
      } else if (stageId === 'frost') {
        frostBridge.update(time);
        for (let i = 0; i < grains.length; i += 3) {
          grains[i + 1] -= wind * (0.55 + (i % 4) * 0.14);
          grains[i] += Math.sin(time * 0.7 + i) * wind * 0.32;
          if (grains[i + 1] < 0) grains[i + 1] = 6.2;
        }
      } else if (stageId === 'storm') {
        stormSpire.update(time);
        for (let i = 0; i < grains.length; i += 3) {
          grains[i + 1] -= wind * 1.8;
          if (grains[i + 1] < 0) grains[i + 1] = 6.5;
        }
      } else if (stageId === 'void') {
        voidSanctum.update(time);
        for (let i = 0; i < grains.length; i += 3) {
          grains[i + 1] += wind * 0.35 * Math.sin(time + i * 0.4);
          grains[i] += Math.cos(time * 0.5 + i) * wind * 0.25;
        }
      } else {
        flutter(time);
        for (let i = 0; i < grains.length; i += 3) {
          grains[i] += wind * (1.2 + (i % 5) * 0.2);
          if (grains[i] > 18) grains[i] -= 36;
          grains[i + 1] += wind * 0.19 * Math.sin(time + i);
        }
      }
      points.needsUpdate = true;
    }
  };
}
