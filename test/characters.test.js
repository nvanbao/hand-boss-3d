import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { readArmPose } from '../src/vision/armPose.js';

function advance(rig, frames = 50) {
  for (let i = 0; i < frames; i++) rig.update(1/60);
}

test('palms track the mirrored arms regardless of detector ordering, then release', () => {
  const high = { 9: { x: .2, y: .17 } };
  const low = { 9: { x: .8, y: .81 } };
  const pose = readArmPose([high,low]);
  assert.deepEqual(readArmPose([low,high]), pose);
  assert.equal(readArmPose([low]), null);
  const hero = createPlayerRig(new THREE.Scene());
  hero.setArmPose(pose);
  advance(hero);
  const [sword, free] = hero.group.getObjectsByProperty('name','hand');
  const handHeight = hand => hand.getWorldPosition(new THREE.Vector3()).y;
  assert.ok(handHeight(sword) > handHeight(free)+.55);
  hero.setArmPose(null);
  advance(hero);
  assert.ok(handHeight(sword) < handHeight(free));
});

test('the sword trail uses the blade tip and fades after a slash', () => {
  const hero = createPlayerRig(new THREE.Scene());
  const blade = hero.group.getObjectByName('dawnblade');
  const trail = hero.group.getObjectByName('sword-trail');
  hero.setState('slash',.38);
  advance(hero,12);
  assert.ok(trail.visible);
  const tip = new THREE.Vector3().fromBufferAttribute(trail.geometry.attributes.position,1);
  const expected = blade.localToWorld(new THREE.Vector3(0,1.54,0));
  assert.ok(trail.localToWorld(tip).distanceTo(expected)<.0001);
  advance(hero);
  assert.equal(trail.visible,false);
});

test('three sword paths, a separate crossbow and a firing socket', () => {
  const hero = createPlayerRig(new THREE.Scene());
  const sword = hero.group.getObjectByName('dawnblade');
  const bow = hero.group.getObjectByName('thunder-crossbow');
  hero.setHero({id:'fox',name:'Bạch Hồ'});
  assert.ok(sword.visible && !bow.visible);
  const tips=[];
  for (let i=0;i<3;i++) {
    hero.setState('slash',.39);
    advance(hero,7);
    const tip=sword.localToWorld(new THREE.Vector3(0,1.54,0));
    assert.ok(tips.every(previous=>previous.distanceTo(tip)>.2));
    tips.push(tip);
    advance(hero,24);
  }
  hero.setHero({id:'hawk',name:'Lôi Ưng'});
  hero.setState('attack',.34);
  advance(hero,8);
  assert.ok(!sword.visible && bow.visible);
  assert.equal(hero.group.getObjectByName('sword-trail').visible,false);
  assert.ok(hero.getAnchor('muzzle').distanceTo(bow.getWorldPosition(new THREE.Vector3()))>.6);
});

test('beam origin stays between the hands, guard holds, armor plates stay batched', () => {
  const hero = createPlayerRig(new THREE.Scene());
  hero.setGuarding(true);
  hero.setState('guard',.28);
  advance(hero);
  const uniform = hero.group.getObjectByName('fox-mask').children[0].material.uniforms;
  assert.equal(uniform.accent.value.getHex(),0xffb329);
  hero.setState('ultimate');
  advance(hero);
  const [a,b] = hero.group.getObjectsByProperty('name','hand')
    .map(hand => hand.getWorldPosition(new THREE.Vector3()));
  assert.ok(hero.getAnchor('front').distanceTo(a.lerp(b,.5))<.0001);
  assert.ok(hero.group.getObjectsByProperty('isMesh',true).length < 35);
});

test('phase two expands horns and blades and returns to the base pose', () => {
  const boss = createBossRig(new THREE.Scene());
  const horn = boss.group.getObjectByName('horn');
  const blade = boss.group.getObjectByName('rail-blade');
  const size = horn.scale.y;
  const x = Math.abs(blade.position.x);
  boss.setEnraged(true);
  boss.setAdaptiveShield(true);
  advance(boss);
  assert.ok(horn.scale.y > size*1.25);
  assert.ok(Math.abs(blade.position.x) > x+.25);
  boss.setEnraged(false);
  boss.setAdaptiveShield(false);
  advance(boss,90);
  assert.ok(Math.abs(horn.scale.y-size)<.01);
  assert.equal(boss.group.getObjectByName('adaptive-shield').visible,false);
  assert.ok(boss.group.getObjectsByProperty('isMesh',true).length < 35);
});

test('both actors stay framed after leaving the viewer at mobile and desktop aspect ratios', () => {
  const scene = new THREE.Scene();
  const hero = createPlayerRig(scene);
  const boss = createBossRig(scene);
  const camera = new THREE.PerspectiveCamera(50,1,.1,120);
  const fx = createCameraFX(camera);
  for (const aspect of [.58,.72,1.2,16/9,2.2]) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    fx.setMode('INTRO');
    for (const rig of [hero,boss]) {
      fx.focusModel(rig.group);
      fx.update(1/60);
      camera.updateMatrixWorld();
      // The turntable is centered on the root. The mask moves with the
      // breathing torso and protrudes in front of the neck.
      const pivot = rig.group.position.clone().project(camera);
      const head = rig.getAnchor('head').project(camera);
      assert.ok(Math.abs(pivot.x-(aspect<=1 ? 0 : .388))<.001);
      assert.ok(Math.abs(head.x-pivot.x)<.12);
      assert.ok(Math.abs(head.y)<.85);
    }
    fx.focusModel(null);
    assert.equal(camera.view.enabled,false);
    fx.setMode('BATTLE');
    for (const x of [-1,0,1]) {
      hero.setStrafeX(x);
      fx.setParallax(x);
      advance(hero,110);
      advance(fx,110);
      camera.updateMatrixWorld();
      for (const rig of [hero,boss]) {
        for (const anchor of ['head','chest']) {
          const point = rig.getAnchor(anchor).project(camera);
          assert.ok(Math.abs(point.x)<.95 && Math.abs(point.y)<.95 && Math.abs(point.z)<1);
        }
      }
    }
  }
});
