import * as THREE from 'three';
import { createRealmLighting } from './realmLighting.js';
import { createRealmWeather, realms } from './realmWeather.js';
import { createStormStrike } from './stormStrike.js';
import { createDuskValley } from './duskValley.js';
import { createSunkenCitadel } from './sunkenCitadel.js';
import { createAshCanyon } from './ashCanyon.js';
import { createFrostBridge } from './frostBridge.js';
import { createStormSpire } from './stormSpire.js';
import { createVoidSanctum } from './voidSanctum.js';
import { createAbyssCrater } from './abyssCrater.js';
import { createPortalGate } from './portalGate.js';
import { createTreasureChest } from './treasureChest.js';

export function createArenaEnvironment(scene) {
  const rage = { value: 0 };
  const realm = {value:realms.oni};
  const clockTime = {value:0};
  const lighting=createRealmLighting();
  const uniforms = {rage,realm,clockTime,...lighting.uniforms};
  createDuskValley(scene, uniforms);
  const flutter = createSunkenCitadel(scene);
  const ashCanyon = createAshCanyon(scene);
  const frostBridge = createFrostBridge(scene);
  const stormSpire = createStormSpire(scene);
  const voidSanctum = createVoidSanctum(scene);
  const abyssCrater = createAbyssCrater(scene);
  const portal = createPortalGate(scene);
  const chest = createTreasureChest(scene);
  const citadel = scene.getObjectByName('sunken-citadel');
  const banners = scene.children.find((mesh) => mesh.isInstancedMesh);
  // Đẩy sương mù ra xa để phông cảnh, núi lửa, cầu băng và thành cổ sắc nét hơn
  scene.fog = new THREE.Fog(0xd88c68, 22, 86);

  const weather = createRealmWeather(scene,uniforms);
  const storm = createStormStrike(stormSpire.group);
  let preview = false;
  let time = 0;
  let enraged = false;
  let stageId = 'oni';

  function applyPalette() {
    if (stageId === 'frost') {
      scene.fog.color.setHex(enraged ? 0x1e1542 : 0x162b4d);
    } else if (stageId === 'sand') {
      scene.fog.color.setHex(enraged ? 0x6e2d1a : 0x8f5638);
    } else if (stageId === 'storm') {
      scene.fog.color.setHex(enraged ? 0x261d66 : 0x141338);
    } else if (stageId === 'void') {
      scene.fog.color.setHex(enraged ? 0x240d33 : 0x0d071a);
    } else if (stageId === 'abyss') {
      scene.fog.color.setHex(enraged ? 0x3b050f : 0x1a040c);
    } else {
      scene.fog.color.setHex(enraged ? 0x4d0e18 : 0x611e18);
    }
  }

  return {
    chest,
    lighting,
    reduceQuality(reduced=true){
      weather.reduceQuality(reduced);
      lighting.setDetail(!reduced);
    },
    setStage(stage, gallery=false) {
      preview=gallery;
      lighting.reset();
      storm.reset();
      stageId = stage?.id || 'oni';
      realm.value = realms[stageId] ?? realms.oni;

      if (citadel) citadel.visible = stageId === 'oni';
      if (banners) banners.visible = stageId === 'oni';
      ashCanyon.group.visible = stageId === 'sand';
      frostBridge.group.visible = stageId === 'frost';
      stormSpire.group.visible = stageId === 'storm';
      voidSanctum.group.visible = stageId === 'void';
      abyssCrater.group.visible = stageId === 'abyss';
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

      lighting.update(dt);
      clockTime.value = time;
      if (stageId==='storm') {
        stormSpire.update(time);
        storm.update(dt,rage.value,!preview);
      }
      if (stageId==='void') voidSanctum.update(time);
      if (stageId==='abyss') abyssCrater.update(time,rage.value);
      if (stageId==='oni') flutter(time);
    }
  };
}
