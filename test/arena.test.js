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
  const moved = Math.hypot(x,z-1);
  assert.ok(moved>.6 && moved<=.74);
  const coast = m.update(.1).x;
  assert.ok(coast>=x && coast<x+.2);
  m.update(.5);
  const settled = m.pose.x;
  assert.equal(m.update(.1).x,settled);
  assert.ok(m.update(.1,{...diagonal,dash:true}).invulnerable);
  assert.equal(m.update(.2,{dash:true}).started,false);
  assert.equal(m.pose.invulnerable,true);
  assert.equal(m.update(.06).invulnerable,false);
  m.update(2,diagonal);
  assert.ok(m.pose.x>3.6 && m.pose.z<-.6);
  assert.ok(Math.abs(Math.hypot(m.pose.x,m.pose.z)-ARENA.radius)<1e-6);
  assert.ok(m.pose.z>=ARENA.bossFront);
  assert.equal(m.reset().cooldown,0);
  const hands = {arms:[{},{}],x:-.9,y:.25};
  assert.equal(m.update(.1,hands).started,false);
  assert.equal(m.pose.x,0);
  assert.ok(m.update(.01,{dash:true}).started);
  m.stop();
  assert.equal(m.update(.01).invulnerable,false);
  assert.equal(m.pose.vx,0);
});

test('walking and dashing can reach the entire marked hunting circle in eight directions',()=>{
  const m = createPlayerMovement({x:0,z:0});
  for (let i=0;i<8;i++) {
    const x = Math.sin(i*Math.PI/4), z = Math.cos(i*Math.PI/4);
    m.reset();
    for (let j=0;j<50;j++) {
      const pose = m.update(.05,{move:{x,z},dash:j===25},true);
      assert.ok(Math.hypot(pose.x,pose.z)<=ARENA.radius+1e-6);
    }
    assert.ok(Math.abs(m.pose.x-x*ARENA.radius)<1e-5);
    assert.ok(Math.abs(m.pose.z-z*ARENA.radius)<1e-5);
  }
  m.reset();
  assert.equal(m.update(3,{move:{x:0,z:-1}}).z,ARENA.bossFront);
});

test('camera keeps the player in frame at the edges on portrait and desktop',()=>{
  for (const aspect of [.55,1,1.78,2.2]) {
    const camera = new THREE.PerspectiveCamera(50,aspect,.1,120);
    const fx = createCameraFX(camera);
    for (const mode of ['HUNT','BATTLE','ULTIMATE','CLASH']) {
      fx.setMode(mode);
      for (let i=0;i<32;i++) {
        const x = Math.sin(i*Math.PI/16), z = Math.cos(i*Math.PI/16);
        if (mode!=='HUNT' && z*ARENA.radius<ARENA.bossFront) continue;
        fx.setParallax(x,z);
        fx.update(1);
        camera.updateMatrixWorld();
        for (const y of [0,2.45]) {
          const p = new THREE.Vector3(x*ARENA.radius,y,z*ARENA.radius).project(camera);
          assert.ok(Math.abs(p.x)<.9 && Math.abs(p.y)<.9 && Math.abs(p.z)<1);
        }
      }
    }
  }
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
  assert.equal(current.id,'inferno');
  assert.ok(inDanger(current,target));
  assert.ok(inDanger(current,{x:0,z:3}));
  assert.equal(inDanger(current,{x:2,z:3}),false);
  const cross=planAttack(1,true,target);
  assert.equal(cross.id,'cross');
  assert.ok(inDanger(cross,{x:0,z:1}));
  assert.ok(inDanger(cross,{x:2,z:3}));
  assert.equal(inDanger(cross,{x:0,z:3}),false);
  ai.update(2,true,target);
  assert.equal(ai.attemptParry(),false);
  ai.update(1,true,target);
  assert.equal(hits,1);
  ai.stop();
  ai.update(4,true,target);
  assert.equal(ai.getState(),'idle');
});

test('every marker matches the damage test and always leaves reachable safe ground', () => {
  for (const x of [-ARENA.radius,0,ARENA.radius]) {
    for (const z of [ARENA.bossFront,1,ARENA.radius]) {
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
  assert.equal(tick(72).playerHp,78);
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
