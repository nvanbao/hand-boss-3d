import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { stages } from '../src/core/huntCampaign.js';
import { createScoutHunt } from '../src/core/scoutHunt.js';
import { createHuntLoot, drops } from '../src/core/huntLoot.js';

test('each boss has a separate animated body, live head and heart, and reusable geometry',()=>{
  const rig = createBossRig(new THREE.Scene());
  const names = ['basalt-colossus','glacial-coil','eclipse-warlord'];
  for (const i of [0,1,2,1,0]) {
    rig.setBoss(stages[i]);
    for (let j=0;j<3;j++) {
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
  assert.equal(rig.group.getObjectsByProperty('name','stone-hammer').length,2);
  assert.equal(rig.group.getObjectsByProperty('name','crystal-hood').length,2);
});

test('3/4/5 multi-enemy waves require moving into the drop to advance',()=>{
  assert.deepEqual(stages.map(s=>s.count),[3,4,5]);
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
