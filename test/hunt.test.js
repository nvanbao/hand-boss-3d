import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createHuntCampaign, heroes, stages } from '../src/core/huntCampaign.js';
import { createHeroSkills } from '../src/core/heroSkills.js';
import { createCombatSystem } from '../src/core/combatSystem.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createScoutRig } from '../src/scene3d/scoutRig.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createBossAI } from '../src/scene3d/bossAI.js';
import { planAttack,inDanger } from '../src/core/bossPatterns.js';

test('quick fight cannot unlock stages, victories save the highest gate',()=>{
  const data = new Map();
  const storage = {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const game = createHuntCampaign(storage);
  game.select(2);
  assert.equal(game.index,0);
  game.select(-1);
  assert.equal(game.complete(),false);
  assert.equal(game.unlocked,0);
  for (const i of [0,1,2,3,4,5]) {
    game.select(i);
    assert.equal(game.index,i);
    assert.equal(game.complete(),i<5);
  }
  game.select(0);
  game.complete();
  assert.equal(createHuntCampaign(storage).unlocked,5);
});

test('stone and frost mark different escape routes',()=>{
  const player = {x:0,z:1};
  const fault = planAttack(0,false,player,'sand');
  const shards = planAttack(0,false,player,'frost');
  assert.ok(inDanger(fault,{x:2,z:1}));
  assert.ok(!inDanger(fault,{x:0,z:0}));
  assert.ok(inDanger(shards,{x:0,z:0}));
  assert.ok(!inDanger(shards,{x:1.45,z:1}));
});

test('each awakening opens with its own move, increases damage and reduces recovery',()=>{
  const player={x:0,z:1};
  const specials=['upheaval','glacier','inferno','tempest','eclipse','bloodmoon'];
  for (const [i,stage] of stages.entries()) {
    const cycle=rage=>Array.from({length:8},(_,j)=>planAttack(j,rage,player,stage.id));
    const base=cycle(false), fury=cycle(true);
    assert.equal(fury[0].id,specials[i]);
    assert.ok(!base.some(a=>a.id===specials[i]));
    assert.ok(new Set(fury.map(a=>a.id)).size>new Set(base.map(a=>a.id)).size);
    const common=base.find(a=>fury.some(b=>a.id===b.id));
    const powered=fury.find(a=>a.id===common.id);
    assert.ok(powered.damage>common.damage && powered.windup<common.windup);
    assert.equal(powered.recovery,common.recovery/2);
  }
});

test('skills are exclusive and charge resets between hunts',()=>{
  let hp = 0, damage = 0;
  const noop = ()=>{};
  const skills = createHeroSkills({playerRig:{getAnchor:noop},vfx:{spawnSlashArc:noop,spawnThunderBarrage:noop},
    show:noop,heal:v=>hp+=v});
  const target = new THREE.Vector3();
  for (const hero of heroes) {
    skills.reset(hero);
    skills.dash(target,n=>damage+=n);
    for (let i=0;i<3;i++) damage+=skills.shot(target,10);
  }
  assert.equal(hp,6);
  assert.equal(damage,44+90+54+52+48);
});

test('auto-approach and manual hunts survive wave transitions and lead to winnable bosses', t=>{
  globalThis.window = {};
  t.after(()=>{ delete globalThis.window; });
  const scene = new THREE.Scene();
  const playerRig = createPlayerRig(scene);
  const bossRig = createBossRig(scene);
  const scout = createScoutRig(scene);
  const campaign = createHuntCampaign({getItem:()=>null,setItem:()=>{}});
  const events = {};
  const bossAI = createBossAI(events);
  const noop = ()=>{};
  let result;
  const combat = createCombatSystem({
    campaign,scout,playerRig,bossRig,bossAI,
    vfx:createVFXSystem(scene),cameraFX:createCameraFX(new THREE.PerspectiveCamera()),
    hud:{setCombo:noop,setClashState:noop,hideResult:noop,showBanner:noop,
      spawnFloatingDamage:noop,triggerFlash:noop,showResult:value=>{result=value;}},
    progression:{getEquippedSkills:()=>({attack:{},ultimate:{},guard:{}}),
      recordMatch:()=>({coresEarned:1,newlyUnlocked:[]})}
  });
  Object.assign(events,combat.handlers);
  const tick = move=>combat.update(.05,{activeGesture:combat.isClashing()?'DOUBLE_OPEN_PALM':'DOUBLE_PINCH'},
    {manual:!scout.root.visible,seq:0},{move});
  for (let i=0;i<3;i++) {
    campaign.select(i);
    campaign.pickHero(i%2);
    playerRig.setHero(campaign.hero);
    result = null;
    combat.start();
    assert.equal(bossRig.group.name,stages[i].boss);
    for (let k=0;k<16;k++) tick();
    assert.equal(bossRig.group.visible,false);
    assert.equal(scout.root.visible,true);
    let tookHit = false, collecting = false;
    for (let frame=0;frame<500 && scout.root.visible;frame++) {
      if (i===0) {
        // Hold the sword combo without a steering hand. The first wave must retaliate
        // and the dropped fang must not leave the match stuck at zero HP.
        const info = tick();
        tookHit ||= info.playerHp<info.playerMaxHp;
        collecting ||= info.pickupSeconds>0;
        continue;
      }
      const dx = scout.root.position.x-playerRig.group.position.x;
      const dz = scout.root.position.z-playerRig.group.position.z;
      tick({x:dx,z:dz});
    }
    if (i===0) {
      assert.ok(tookHit);
      assert.ok(collecting);
    }
    assert.equal(scout.root.visible,false);
    assert.equal(bossRig.group.visible,true);
    const mantle=bossRig.group.getObjectByName('ascension-'+stages[i].id);
    assert.equal(mantle.visible,false);
    const threshold=Math.floor(stages[i].hp*35/100);
    let info, reachedRage=false, transformed=false, escapeFrames=0;
    for (let frame=0;frame<450 && !result && info?.bossHp !== 0;frame++) {
      // Steer out of the ice field while firing. Standing in it now freezes the hero.
      if(i===1 && info?.realm) escapeFrames++;
      info = tick(escapeFrames>0 && escapeFrames<23 ? {x:0,z:-1} : undefined);
      if (!reachedRage && info.bossHp<=threshold) {
        assert.equal(info.bossHp,threshold);
        reachedRage=true;
      }
      transformed ||= mantle.visible;
    }
    assert.ok(reachedRage && transformed);
    if (i<4) {
      info = tick();
      // Closing to sword range can leave the hero inside the chest trigger.
      assert.ok(['🎁 Mở Rương kho báu','🌀 Vào Cổng Truyền Tống'].includes(info?.objective));
      // Walk to the chest, then into the teleport portal (zero clicking!).
      for (let f=0;f<100 && info?.objective==='🎁 Mở Rương kho báu';f++) {
        info = tick({x:-playerRig.group.position.x,z:-1.55-playerRig.group.position.z});
      }
      assert.equal(info?.objective,'🌀 Vào Cổng Truyền Tống');
      for (let f=0;f<100 && campaign.index===i;f++) {
        info = tick({x:-playerRig.group.position.x,z:-4.8-playerRig.group.position.z});
      }
      assert.equal(campaign.index,i+1);
    } else {
      assert.equal(result?.type,'VICTORY');
      assert.equal(result.advance,false);
      assert.equal(result.finale,true);
    }
  }
});
