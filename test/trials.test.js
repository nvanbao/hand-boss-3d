import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { stages } from '../src/core/huntCampaign.js';
import { createScoutHunt } from '../src/core/scoutHunt.js';
import { createHuntLoot, drops } from '../src/core/huntLoot.js';

test('each boss has a separate animated body, live head and heart, and reusable geometry',()=>{
  const rig = createBossRig(new THREE.Scene());
  const names = ['basalt-colossus','glacial-coil','eclipse-warlord','storm-lord','void-emperor','abyss-overlord'];
  for (const i of [0,1,2,3,4,5,4,3,2,1,0]) {
    rig.setBoss(stages[i]);
    for (let j=0;j<names.length;j++) {
      assert.equal(!!rig.group.getObjectByName(names[j])?.visible,i===j);
      assert.ok(rig.group.getObjectsByProperty('name',names[j]).length<=1);
    }
    const head = rig.getAnchor('head');
    rig.setEnraged(true);
    rig.setState('telegraph',1);
    rig.setTelegraphProgress(.9);
    for (let k=0;k<16;k++) rig.update(.025);
    rig.setState('attack',.4);
    rig.update(.1);
    assert.ok(head.distanceTo(rig.getAnchor('head'))>.001);
    assert.ok(rig.getAnchor('chest').y>0);
  }
  for (const name of ['storm-gauntlet','raijin-halberd','imperial-sleeve','void-orb','phoenix-fan']) {
    assert.equal(rig.group.getObjectsByProperty('name',name).length,2);
  }
  for (const name of names.slice(3)) {
    const model=rig.group.getObjectByName(name);
    const meshes=model.getObjectsByProperty('isMesh',true);
    assert.ok(meshes.length<=12);
    const count=meshes.reduce((sum,mesh)=>{
      const {position,normal}=mesh.geometry.attributes;
      assert.ok(position.array.every(Number.isFinite));
      assert.ok(normal.array.every(Number.isFinite));
      assert.equal(mesh.material.defines.RELIC,1);
      return sum+position.count/3;
    },0);
    assert.ok(count<9000 && count>0);
  }
  assert.equal(rig.group.getObjectsByProperty('name','stone-hammer').length,2);
  const dragon=rig.group.getObjectByName('glacial-coil');
  const wings=dragon.getObjectsByProperty('name','frost-wing');
  assert.equal(wings.length,2);
  for(const wing of wings) assert.equal(wing.getObjectsByProperty('name','aurora-sail').length,1);
  assert.equal(dragon.getObjectsByProperty('name','frost-claw').length,4);
});

test('3/4/5/6 multi-enemy waves allow early collection by walking into the drop',()=>{
  assert.deepEqual(stages.map(s=>s.count),[3,4,5,5,6,6]);
  const hunt = createScoutHunt();
  for (const stage of stages) {
    hunt.start(stage);
    for (let i=0;i<stage.count;i++) {
      assert.equal(hunt.wave,i+1);
      assert.ok(hunt.remaining>=2);
      while (hunt.remaining) hunt.hit(999);
      assert.equal(hunt.drop,drops[i]);
      assert.equal(hunt.hit(999),'miss');
      assert.equal(hunt.update(1,{x:9,z:8}),undefined);
      const pickup = hunt.update(.05,{...hunt.position});
      assert.equal(pickup.item,drops[i]);
      assert.equal(pickup.boss,i+1===stage.count);
    }
  }
});

test('loot homes from across the arena without input, ending at the boss exactly once',()=>{
  for (const stage of stages) {
    const hunt = createScoutHunt();
    hunt.start(stage);
    const player = {x:0,z:-6.3};
    for (let i=0;i<stage.count;i++) {
      while (hunt.remaining) hunt.hit(999);
      const before = hunt.distance(player);
      let event;
      for (let frame=1;frame<=41 && !event;frame++) {
        event = hunt.update(.05,player);
        if (frame===22) {
          assert.ok(hunt.distance(player)<before);
          assert.ok(hunt.pickupSeconds>0 && hunt.pickupProgress>.5);
        }
      }
      assert.equal(event.item,drops[i]);
      assert.equal(event.boss,i===stage.count-1);
      assert.equal(hunt.drop,null);
    }
  }
});

test('surviving scouts pursue and finish a telegraphed shot when their ally falls',()=>{
  for (const evade of ['none','move','dash']) {
    const hunt = createScoutHunt();
    const player = {x:0,z:6};
    hunt.start(stages[0]);
    const before = hunt.distance(player);
    const {warning} = hunt.update(.4,player);
    assert.ok(hunt.distance(player)<before);
    assert.equal(hunt.hit(999),'kill');
    const {launch} = hunt.update(.65,player);
    assert.equal(launch,warning);
    if (evade==='move') player.z -= 1.6;
    player.invulnerable = evade==='dash';
    assert.equal(hunt.update(launch.flight,player).hit,evade==='none');
    assert.ok(hunt.update(1.2,player).warning);
  }
});

test('drops stack for the current boss, convert excess healing, and clear on reset',()=>{
  const loot = createHuntLoot();
  assert.equal(loot.collect(drops[0],85),85);
  assert.equal(loot.boost(100),112);
  loot.collect(drops[1],85);
  assert.equal(loot.collect(drops[2],85),100);
  assert.equal(loot.absorb(20),0);
  assert.equal(loot.absorb(18),10);
  loot.collect(drops[3],100);
  assert.equal(loot.boost(100),124);
  loot.reset();
  assert.equal(loot.label,'');
  assert.equal(loot.absorb(20),20);
  assert.equal(loot.boost(100),100);
});
