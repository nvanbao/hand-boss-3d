import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createFlameQilin } from '../src/scene3d/characters/flameQilin.js';
import { stages } from '../src/core/huntCampaign.js';

test('each boss draws its own seal, then releases it on defeat or stage change', () => {
  const scene=new THREE.Scene();
  const boss=createBossRig(scene);
  const seals=new Set();
  for (const stage of stages) {
    boss.setBoss(stage);
    const sigil=boss.group.getObjectByName('boss-cast-sigil');
    assert.equal(sigil.visible,false);
    seals.add(sigil.geometry);
    assert.ok(sigil.geometry.attributes.position.array.every(Number.isFinite));
    boss.setState('telegraph',1);
    boss.setTelegraphProgress(.8);
    boss.update(.1);
    assert.ok(sigil.visible);
    boss.setState('attack',.4);
    boss.update(.2);
    assert.ok(sigil.visible);
    boss.setState('defeat');
    boss.update(.01);
    assert.equal(sigil.visible,false);
  }
  assert.equal(seals.size,6);
  boss.setBoss(stages[0]);
  assert.ok(seals.has(boss.group.getObjectByName('boss-cast-sigil').geometry));
});

test('intro and rage share the correct transform envelope and leave no orphan burst', () => {
  const scene=new THREE.Scene();
  const rig=createBossRig(scene);
  rig.setBoss(stages[5]);
  const initial=rig.group.scale.x;
  rig.playIntro();
  rig.update(.525);
  assert.ok(Math.abs(rig.group.scale.x/initial-1.08)<.001);
  const burst=scene.getObjectByName('boss-transform-vfx');
  assert.equal(burst.parent,rig.group);
  rig.update(.54);
  assert.equal(burst.parent,null);
  rig.setEnraged(true);
  rig.update(.01);
  assert.ok(rig.group.scale.x>=initial);
  assert.equal(scene.getObjectByName('boss-transform-vfx'),burst);
  rig.setBoss(stages[1]);
  assert.equal(burst.parent,null);
});

test('Viêm Hoàng trails the moving glaive tip, including after switching from the sword', () => {
  const rig=createPlayerRig(new THREE.Scene());
  for(const id of ['fox','flame']){
    rig.setHero({id});
    rig.setState('slash',.38);
    for(let i=0;i<12;i++)rig.update(1/60);
  }
  const trail=rig.group.getObjectByName('sword-trail');
  const blade=rig.group.getObjectByName('flame-halberd');
  assert.ok(trail.visible && blade.visible);
  const tip=new THREE.Vector3().fromBufferAttribute(trail.geometry.attributes.position,1);
  const expected=blade.localToWorld(new THREE.Vector3(.02,2.08,0));
  assert.ok(trail.localToWorld(tip).distanceTo(expected)<.0001);
});

test('archer wears a fire mantle and the imperial scythe pivots on impact', () => {
  const scene=new THREE.Scene();
  const avatar=createFlameQilin(scene);
  const fans=avatar.root.getObjectsByProperty('name','fire-flight');
  const legs=avatar.root.getObjectsByProperty('name','flight-leg');
  assert.equal(fans.length,2);
  assert.equal(legs.length,2);
  const wingRest=fans[0].parent.quaternion.clone();
  const legRest=legs[1].quaternion.clone();
  const wings=avatar.root.getObjectsByProperty('name','mantle-streams');
  assert.equal(wings.length,2);
  assert.equal(wings[0].material,wings[1].material);
  avatar.pose(1,.8,true,2,1,'art3');
  assert.ok(fans[0].parent.quaternion.angleTo(wingRest)>.3);
  assert.ok(legs[1].quaternion.angleTo(legRest)>.1);
  assert.equal(avatar.root.getObjectByName('solar-bow').material,avatar.root.getObjectByName('flame-mask').material);
  assert.equal(wings[0].material.uniforms.uMotion.value,1);
  assert.equal(wings[0].material.depthWrite,false);
  for(const wing of wings){
    for(const key of ['position','uv','phase']){
      assert.ok(wing.geometry.attributes[key].array.every(Number.isFinite));
    }
  }
  avatar.pose(2);
  assert.equal(wings[0].material.uniforms.uMotion.value,0);
  const boss=createBossRig(scene);
  boss.setBoss(stages[5]);
  const scythe=boss.group.getObjectByName('abyss-blade');
  for(let i=0;i<30;i++)boss.update(1/60);
  const idle=scythe.quaternion.clone();
  boss.setState('attack',.4);
  for(let i=0;i<18;i++)boss.update(1/60);
  assert.ok(scythe.quaternion.angleTo(idle)>.45);
});
