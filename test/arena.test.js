import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayerMovement, ARENA } from '../src/core/playerMovement.js';
import { inDanger, planAttack } from '../src/core/bossPatterns.js';
import { createBossAI } from '../src/scene3d/bossAI.js';
import { createCombatSystem } from '../src/core/combatSystem.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { createMovementPad } from '../src/ui/movementPad.js';

test('walking, dashing and hand movement stay bounded and release without recentering', () => {
  const m = createPlayerMovement({x:0,z:1});
  const diagonal = {move:{x:1,z:-1}};
  const {x,z} = m.update(.2,diagonal);
  assert.ok(Math.abs(Math.hypot(x,z-1)-.74)<.0001);
  assert.equal(m.update(.1).x,x);
  assert.ok(m.update(.1,{...diagonal,dash:true}).invulnerable);
  assert.equal(m.update(.2,{dash:true}).started,false);
  assert.equal(m.pose.invulnerable,true);
  assert.equal(m.update(.06).invulnerable,false);
  m.update(2,diagonal);
  assert.equal(m.pose.x,ARENA.right);
  assert.equal(m.pose.z,ARENA.front);
  assert.equal(m.reset().cooldown,0);
  const hands = {arms:[{},{}],x:-.9,y:.25};
  assert.ok(m.update(.01,hands).started);
  m.update(2,hands);
  assert.equal(m.update(.01,hands).started,false);
  m.update(.1,{...hands,x:0});
  assert.ok(m.update(.01,hands).started);
  m.stop();
  assert.equal(m.update(.01).invulnerable,false);
  assert.equal(m.pose.vx,0);
});

test('touch pad ignores second finger, clamps direction and releases on cancel', () => {
  const pad = Object.assign(new EventTarget(),{
    firstElementChild:{style:{}}, setPointerCapture() {},
    getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})
  });
  const stick = createMovementPad(pad,()=>true);
  const emit = (type,id,x,z) => pad.dispatchEvent(Object.assign(new Event(type),
    {pointerId:id,button:0,clientX:x,clientY:z}));
  emit('pointerdown',1,50,0);
  emit('pointerdown',2,0,50);
  emit('pointerup',2);
  assert.deepEqual(stick.read(),{x:0,z:-1});
  emit('pointermove',1,170,50);
  assert.deepEqual(stick.read(),{x:1,z:0});
  emit('pointercancel',1);
  assert.equal(stick.read(),null);
});

test('phase change preserves locked target, cross requires both axes, only bolts parry', () => {
  const target = {x:0,z:1};
  let current, hits = 0;
  const ai = createBossAI({
    onTelegraphStart: skill => {current = skill;},
    onAttackImpact: () => hits++
  });
  ai.start();
  ai.update(2,false,target);
  target.x = 2;
  assert.equal(inDanger(current,target),false);
  ai.update(2,true,target);
  assert.ok(ai.attemptParry());
  ai.update(2,true,target);
  assert.equal(current.id,'cross');
  assert.ok(inDanger(current,{x:0,z:1}));
  assert.ok(inDanger(current,{x:2,z:3}));
  assert.equal(inDanger(current,{x:0,z:3}),false);
  ai.update(2,true,target);
  assert.equal(ai.attemptParry(),false);
  ai.update(1,true,target);
  assert.equal(hits,1);
  ai.stop();
  ai.update(4,true,target);
  assert.equal(ai.getState(),'idle');
});

test('every marker matches the damage test and always leaves reachable safe ground', () => {
  for (const x of [ARENA.left,0,ARENA.right]) {
    for (const z of [ARENA.front,1,ARENA.back]) {
      for (let i=0; i<6; i++) {
        const attack = planAttack(i,true,{x,z});
        assert.ok(inDanger(attack,{x,z}));
        for (const zone of attack.zones) assert.ok(inDanger(attack,zone));
        const safe = {x:x+(x>0?-1.35:1.35),z:z+(z>1?-1.45:1.45)};
        assert.ok(!inDanger(attack,safe),attack.id);
      }
    }
  }
});

test('battle simulation resolves hits, evasion, slicing and clean restarts', t => {
  globalThis.window = {};
  t.after(()=>{ delete globalThis.window; });
  const scene = new THREE.Scene();
  const hero = createPlayerRig(scene);
  const boss = createBossRig(scene);
  const events = {};
  const ai = createBossAI(events);
  const noop = () => {};
  const combat = createCombatSystem({
    playerRig:hero,bossRig:boss,bossAI:ai,vfx:createVFXSystem(scene),
    cameraFX:createCameraFX(new THREE.PerspectiveCamera(50,1,.1,120)),
    hud:{setCombo:noop,setClashState:noop,hideResult:noop,showBanner:noop,
      spawnFloatingDamage:noop,triggerFlash:noop},
    progression:{getEquippedSkills:()=>({attack:{},ultimate:{},guard:{}})}
  });
  Object.assign(events,combat.handlers);
  const marker = scene.getObjectByName('boss-warnings');
  const tick = (n,spatial={},manual=false) => {
    let hud;
    for (let i=0; i<n; i++) hud = combat.update(.05,{}, {seq:0,manual}, spatial);
    return hud;
  };
  combat.start();
  assert.equal(tick(72).playerHp,80);
  combat.restart();
  tick(40);
  assert.ok(marker.visible);
  tick(8,{move:{x:1,z:0}});
  assert.equal(tick(24).playerHp,100);
  combat.restart();
  assert.equal(hero.group.position.x,-.9);
  assert.equal(marker.visible,false);
  tick(62);
  assert.equal(ai.getState(),'attack');
  tick(1,{},true);
  assert.equal(ai.getState(),'recover');
  assert.equal(tick(12).playerHp,100);
  combat.restart();
  tick(65);
  tick(1,{dash:true});
  assert.equal(tick(6).playerHp,100);
});
