import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFlameQilin } from '../src/scene3d/characters/flameQilin.js';
import { createAbyssOverlord } from '../src/scene3d/characters/abyssOverlord.js';

const world = obj => obj.getWorldPosition(new THREE.Vector3());

test('both fire guardian eyes are exposed across the iris, not just the center', () => {
  const { root } = createFlameQilin(new THREE.Scene());
  root.updateMatrixWorld(true);
  const eyes = root.getObjectByName('spirit-irises');
  const mask = root.getObjectByName('flame-mask');
  const { position, uv } = eyes.geometry.attributes;
  const ray = new THREE.Raycaster();
  const samples = [0, 0];
  for (let i = 0; i < uv.count; i++) {
    if (Math.abs(uv.getX(i)) > .4 || Math.abs(uv.getY(i)) > .01) continue;
    const point = new THREE.Vector3().fromBufferAttribute(position, i);
    samples[Number(point.x > 0)]++;
    ray.set(eyes.localToWorld(point).add(new THREE.Vector3(0, 0, 2)), new THREE.Vector3(0, 0, -1));
    assert.equal(ray.intersectObjects([eyes, mask])[0]?.object.name, eyes.name);
  }
  assert.ok(samples.every(n => n >= 5));
});

test('the sword stays in the fist and the fire seed clears the open palm throughout the combo', () => {
  const rig = createFlameQilin(new THREE.Scene());
  const [fist, palm] = rig.strikes;
  const sword = fist.getObjectByName('firebrand');
  const seed = palm.getObjectByName('palm-fire');
  for (const mode of ['combo0', 'combo1', 'combo2']) {
    for (const t of [-.5, 0, .5]) {
      rig.pose(1, .8, false, 1.5, 1, mode, t);
      assert.ok(world(fist).distanceTo(world(sword)) < 1e-6);
      assert.ok(palm.worldToLocal(world(seed)).z > .2);
    }
  }
});

test('blood weapons track their respective gauntlets and clear the mask on either lead', () => {
  const rig = createAbyssOverlord(new THREE.Scene());
  const bracers = rig.root.getObjectByName('blood-vambraces');
  const weapons = ['crescent-scythe', 'thorn-saber'].map(name => rig.root.getObjectByName(name));
  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 60; i++) {
      const hit = i <= 30 ? 0 : Math.sin((i-30)*Math.PI/30);
      rig.update({ time: i/30, dt: 1/30, rage: Number(side > 0), strike: hit > 0,
        windup: i <= 30 ? i/30 : 0, action: { hit, side } });
      rig.root.updateMatrixWorld(true);
      const head = world(rig.head);
      for (const [index, weapon] of weapons.entries()) {
        bracers.getMatrixAt(index, matrix);
        const socket = point.set(0, -.56, .179).applyMatrix4(matrix).applyMatrix4(bracers.matrixWorld);
        assert.ok(socket.distanceTo(world(weapon)) < 1e-5);
        const vertices = weapon.geometry.attributes.position;
        for (let j = 0; j < vertices.count; j += 5) {
          point.fromBufferAttribute(vertices, j).applyMatrix4(weapon.matrixWorld);
          assert.ok(point.distanceToSquared(head) > .5 ** 2, weapon.name);
        }
      }
    }
  }
});
