import { createSolarVolley } from '../src/scene3d/solarVolley.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createSpiritForms } from '../src/scene3d/spiritForms.js';
import { createBeastSkillVFX } from '../src/scene3d/beastSkillVFX.js';
import { stages } from '../src/core/huntCampaign.js';

test('both hands grip the pole below its blade during guard and all three strokes',()=>{
  const player=createPlayerRig(new THREE.Scene());
  player.setHero({id:'flame'});
  const shaft=player.group.getObjectByName('flame-halberd');
  const hands=player.group.getObjectsByProperty('name','hand');
  assert.equal(hands.length,2);
  for(const y of [-3,2,9]){
    player.aimAt({x:0,y,z:-1});
    for(let i=0;i<4;i++){
      player.setState(i===3 ? 'guard' : 'slash',.5,i);
      for(let j=0;j<32;j++){
        player.update(1/60);
        for(const hand of hands){
          const p=shaft.worldToLocal(hand.localToWorld(new THREE.Vector3(0,-.09,0)));
          assert.ok(Math.hypot(p.x,p.z)<.0001);
          if(hand!==shaft.parent) assert.ok(p.y>.36 && p.y<.92);
        }
      }
    }
  }
  player.setHero({id:'fox'});
  assert.ok(!shaft.visible);
  assert.equal(hands[0].rotation.x,0);
});

test('the armoured pilot and arrow rest follow the avatar through the opening combo',()=>{
  const scene=new THREE.Scene(), actor=new THREE.Group();
  const forms=createSpiritForms(scene);
  const art={tier:3,hero:'flame',hits:[[1,20],[2,20],[3,20]],duration:120};
  const root=forms.start(art,actor);
  const pilot=root.getObjectByName('viem-hoang');
  assert.equal(pilot.parent,root.getObjectByName('ashura-torso'));
  const first=pilot.position.y;
  forms.animate(art,.75,actor,null,.03);
  const early=forms.origin(0);
  assert.notEqual(pilot.position.y,first);
  assert.ok(root.getObjectByName('nocked-arrow').visible);
  forms.animate(art,.88,actor,null,.03);
  assert.equal(root.getObjectByName('nocked-arrow').visible,false);
  assert.ok(forms.origin(0).distanceTo(early)>.15);
  assert.ok(forms.origin(0).distanceTo(root.getObjectByName('arrow-rest').getWorldPosition(new THREE.Vector3()))<.0001);
  assert.equal(root.getObjectByName('ember-blade'),undefined);
  forms.hide();
  assert.equal(root.visible,false);
  assert.equal(forms.start(art,actor).getObjectByName('viem-hoang'),pilot);
});

test('Susanoo attacks resolve once without fox claws',()=>{
  let hits=0, pillars=0;
  const scene=new THREE.Scene();
  const arrows=createSolarVolley(scene);
  const noop=()=>{};
  const fx=createBeastSkillVFX({
    spawnSparks:noop,spawnRing:noop,drawArcSlash:noop,drawTiltedHalo:noop,
    shoot:arrows.shoot,
    drawZenithPillar(){ pillars++; }
  });
  for(let step=0;step<3;step++){
    fx.spawnBasicCombo(new THREE.Vector3(),new THREE.Vector3(0,2,3),'flame',false,step,()=>hits++);
    arrows.update(.10);
    assert.equal(hits,step);
    assert.equal(scene.children.filter(m=>m.visible).length,[1,5,3][step]);
    arrows.update(.10);
    assert.equal(hits,step+1);
  }
  assert.equal(scene.children.length,5);
  assert.equal(pillars,1);
});

test('six arrivals have distinct trajectories and release the arena before the first tell',()=>{
  const rig=createBossRig(new THREE.Scene());
  const mount=rig.group.getObjectByName('boss-entrance');
  const anchor=rig.group.position.clone();
  const paths=new Set();
  for(const stage of stages){
    rig.setBoss(stage);
    rig.playIntro();
    const path=[];
    for(let i=0;i<100;i++){
      rig.update(1/60);
      if(i%12===0) path.push(...mount.position.toArray(),mount.rotation.y,mount.scale.x);
      assert.ok(Number.isFinite(rig.getAnchor('head').y));
      assert.equal(rig.group.position.distanceTo(anchor),0);
    }
    paths.add(path.join());
    assert.equal(mount.position.length(),0);
    assert.equal(mount.scale.x,1);
    assert.equal(mount.rotation.y,0);
  }
  assert.equal(paths.size,6);
  rig.playIntro();
  rig.update(.3);
  rig.setState('telegraph',0,'bloodmoon');
  rig.update(.02);
  assert.equal(mount.position.length(),0);
  assert.equal(rig.group.userData.arrivalZoom,0);
  rig.setBoss(stages[0]);
  assert.equal(mount.rotation.y,0);
  assert.equal(mount.getObjectByName('sword-trail').visible,false);
});
