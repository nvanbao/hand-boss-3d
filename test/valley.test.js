import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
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
