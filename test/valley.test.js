import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { stages } from '../src/core/huntCampaign.js';
import { createArenaEnvironment } from '../src/scene3d/arenaEnvironment.js';

test('the valley keeps a flat arena and reuses scenery in both phases',()=>{
  const scene = new THREE.Scene();
  const sky = createArenaEnvironment(scene);
  const objects = scene.children.slice();
  const sand = scene.getObjectByName('wind-carved-dunes');
  const vertices = sand.geometry.attributes.position;
  for (let i=0; i<vertices.count; i++) {
    if (Math.hypot(vertices.getX(i),vertices.getZ(i)) <= 7) {
      assert.ok(Math.abs(vertices.getY(i)+.035)<.001);
    }
  }
  assert.ok(scene.getObjectByName('sunken-citadel'));
  assert.equal(scene.children.find(mesh => mesh.isInstancedMesh).count,6);
  for (const active of [true,false]) {
    sky.setEnraged(active);
    for (let i=0; i<120; i++) sky.update(1/60);
    assert.equal(scene.children.length,objects.length);
    assert.ok(objects.every((object,i)=>scene.children[i]===object));
    assert.ok(Math.abs(sand.material.uniforms.rage.value-Number(active))<.01);
  }
});

test('switching realms reuses the weather buffer, isolates lightning and reduces mobile load',()=>{
  const scene=new THREE.Scene();
  const env=createArenaEnvironment(scene);
  const weather=scene.getObjectByName('realm-weather');
  const strike=scene.getObjectByName('perimeter-strike');
  const floor=scene.getObjectByName('wind-carved-dunes');
  const scenery=['ash-canyon','frost-bridge','sunken-citadel','storm-spire','void-sanctum'];
  const original=weather.geometry.attributes.position;
  for(const i of [0,1,2,3,4,3,0]) {
    env.setStage(stages[i],true);
    env.setEnraged(true);
    for(let j=0;j<45;j++) env.update(1/60);
    assert.equal(strike.visible,i===3);
    assert.equal(weather.material.uniforms.realm.value,i);
    assert.equal(floor.material.uniforms.realm.value,i);
    assert.equal(weather.geometry.attributes.position,original);
    assert.ok(weather.material.uniforms.clockTime.value>0);
    scenery.forEach((name,k)=>assert.equal(scene.getObjectByName(name).visible,k===i));
  }
  env.reduceQuality();
  assert.ok(weather.geometry.drawRange.count<original.count);
  assert.equal(scene.getObjectsByProperty('name','realm-weather').length,1);
});
