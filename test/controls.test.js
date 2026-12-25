import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandControls } from '../src/vision/handControls.js';
import { createHuntEncounter } from '../src/core/huntEncounter.js';
import { stages, heroes } from '../src/core/huntCampaign.js';
import { createKeyBindings } from '../src/core/keyBindings.js';

function hand(x,state) {
  const lm = Array.from({length:21},()=>({x,y:.5}));
  lm[0].y = .62;
  lm[4].x -= .1;
  const count = { open:4, pinch:4, fist:0, v:2 }[state];
  for (let i=0; i<4; i++) {
    lm[6+i*4].y = .45;
    lm[8+i*4].y = i<count ? .33 : .53;
  }
  if (state === 'pinch') lm[4] = {...lm[8]};
  return lm;
}

function calibrate(input,hands,now,swapped=false) {
  input.update(hands,now-200,swapped);
  return input.update(hands,now,swapped);
}

test('both hands pair before combat, then losing movement leaves firing active',()=>{
  const input = createHandControls();
  const move = hand(.88,'v'), hit = hand(.24,'v');
  assert.equal(input.update([hit],500).vision.handsDetected,0);
  calibrate(input,[hand(.75,'v'),hit],1000);
  const result = input.update([hit,move],1100);
  assert.equal(result.vision.activeGesture,'DOUBLE_PINCH');
  assert.ok(result.spatial.move.x<-.8);
  assert.equal(result.slash.seq,0);
  const lost = input.update([hit],1120);
  assert.equal(lost.vision.handsDetected,1);
  assert.equal(lost.vision.activeGesture,'DOUBLE_PINCH');
  assert.ok(lost.spatial.move);
  assert.equal(input.update([hit],1350).spatial.move,null);
  assert.equal(input.update([hit,hand(.41,'open')],1200).vision.handsDetected,0);
  input.reset(true);
  const walk = input.update([move],1250);
  assert.ok(walk.spatial.move.x<-.8);
  assert.equal(walk.vision.activeGesture,'NONE');
  assert.equal(input.update([hand(.58,'v')],1260).vision.attackIndex,-1);
  assert.equal(input.update([hand(.42,'v')],1280).vision.attackIndex,-1);
  input.update([],1300);
  input.update([hit],1400);
  assert.equal(input.update([hit],1450).vision.activeGesture,'DOUBLE_PINCH');
  assert.equal(input.read(1700).vision.activeGesture,'NONE');
});

test('alternating detector dropouts preserve each role and never turn left V into a shot',()=>{
  for (const swapped of [false,true]) {
    const input = createHandControls();
    const right = hand(swapped ? .8 : .2,'v');
    const left = hand(swapped ? .25 : .75,'fist');
    const walking = hand(swapped ? .14 : .86,'v');
    calibrate(input,[left,right],1000,swapped);
    const step = input.update([walking],1100,swapped);
    assert.ok(step.spatial.move);
    assert.equal(step.vision.activeGesture,'NONE');
    input.update([right],1150,swapped);
    const shoot = input.update([right],1350,swapped);
    assert.equal(shoot.spatial.move,null);
    assert.equal(shoot.vision.activeGesture,'DOUBLE_PINCH');
    assert.equal(input.update([walking],1250,swapped).vision.activeGesture,'NONE');
  }
});

test('swapped hands dash once per V while guarding, with no movement or slash from the guard',()=>{
  const input = createHandControls();
  const pose = [hand(.75,'fist'),hand(.12,'v')];
  calibrate(input,[pose[0],hand(.29,'v')],1000,true);
  input.update(pose,1100,true);
  const frame = input.read(1100);
  assert.ok(frame.spatial.dash);
  assert.ok(frame.spatial.move.x>0);
  assert.equal(frame.vision.activeGesture,'DOUBLE_FIST');
  assert.equal(input.read(1116).spatial.dash,false);
  input.update(pose,3000,true);
  assert.equal(input.read(3010).spatial.dash,false);
  assert.ok(input.read(3010).spatial.move.x>0);
  const closed = [pose[0],hand(.12,'fist')];
  input.update(closed,3100,true);
  input.update(closed,3300,true);
  input.update([pose[0],hand(.3,'v')],3350,true);
  input.update(pose,3460,true);
  assert.ok(input.read(3470).spatial.dash);
  assert.equal(input.read(3470).slash.seq,0);
  input.read(3800);
  const reacquired = input.update(pose,3900,true);
  assert.ok(Math.abs(reacquired.spatial.origin.x-.29)<1e-6);
});

test('paper charges without slashing, scissors can slash, stale frames stop movement',()=>{
  const input = createHandControls();
  const attack = hand(.15,'open');
  calibrate(input,[hand(.68,'v'),attack],1000);
  assert.equal(input.update([hand(.79,'v'),attack],1050).slash.seq,0);
  const charged = input.update([hand(.81,'v'),attack],1310);
  assert.equal(charged.vision.activeGesture,'DOUBLE_OPEN_PALM');
  assert.ok(charged.spatial.move);
  assert.equal(input.read(1600).spatial.move,null);
  input.update([hand(.7,'fist'),attack],1700);
  assert.equal(input.update([hand(.7,'fist'),hand(.35,'open')],1750).slash.seq,0);
  input.update([hand(.7,'fist'),hand(.35,'v')],1800);
  const swing = input.update([hand(.7,'fist'),hand(.15,'v')],1850);
  assert.equal(swing.slash.seq,1);
  assert.equal(swing.vision.activeGesture,'DOUBLE_PINCH');
  assert.equal(swing.spatial.move,null);
});

test('fixed V supports eight directions and only explicit calibration moves the center',()=>{
  const right = hand(.2,'fist');
  for (const dx of [-1,0,1]) for (const dy of [-1,0,1]) {
    const input = createHandControls();
    const center = calibrate(input,[hand(.75,'v'),right],1000).spatial.origin;
    assert.ok(Math.abs(center.x-.75)<1e-6);
    assert.ok(Math.abs(center.y-.5384)<1e-6);
    const left = hand(.75-dx*.09,'v');
    for (const p of left) p.y += dy*.12;
    const { spatial } = input.update([left,right],1250);
    assert.equal(spatial.dash,false);
    if (!dx && !dy) assert.equal(spatial.move,null);
    else {
      assert.equal(Math.sign(spatial.move.x),dx);
      assert.equal(Math.sign(spatial.move.z),dy);
    }
    assert.equal(input.update([hand(.83,'fist'),right],1300).spatial.move,null);
    input.update([],1330);
    input.reset(true);
    const resumed = input.update([left,right],1400);
    assert.equal(resumed.spatial.origin,center);
    assert.equal(resumed.spatial.dash,false);
    input.reset();
    assert.equal(input.update([left,right],1500).vision.centerReady,false);
    const fresh = input.update([left,right],1700);
    assert.ok(Math.abs(fresh.spatial.origin.x-left[9].x)<1e-6);
    assert.equal(fresh.spatial.move,null);
  }
});

test('only the combat hand controls rock paper scissors, no stale guard during switches',()=>{
  const input = createHandControls();
  const left = hand(.75,'v');
  const right = hand(.24,'v');
  right[4] = {...right[9]};
  input.update([left,hand(.21,'fist')],1000);
  assert.equal(input.update([left,hand(.21,'fist')],1080).vision.activeGesture,'DOUBLE_FIST');
  assert.equal(input.update([right,left],1110).vision.activeGesture,'NONE');
  assert.equal(input.update([right,hand(.8,'fist')],1180).vision.activeGesture,'DOUBLE_PINCH');
  assert.equal(input.update([left,right],1250).vision.activeGesture,'DOUBLE_PINCH');
  const neutral = hand(.24,'pinch');
  assert.equal(input.update([left,neutral],1350).vision.activeGesture,'NONE');
  assert.equal(input.update([left,neutral],1510).vision.activeGesture,'NONE');
});

test('lock follows a settling palm near the divider without snapping to a preset region',()=>{
  const input = createHandControls();
  const right = hand(.21,'v');
  input.update([hand(.88,'v'),right],1000);
  const left = hand(.586,'v');
  for (const p of left) p.y -= .34;
  input.update([left,right],1100);
  assert.equal(input.update([left,right],1250).spatial.origin,null);
  const {origin,palm,move} = input.update([left,right],1300).spatial;
  assert.ok(Math.abs(origin.x-.586)<1e-6);
  assert.ok(Math.abs(origin.y-.1984)<1e-6);
  assert.equal(palm.y,origin.y);
  assert.equal(move,null);
  for (const p of left) p.x -= .1;
  const moved = input.update([right,left],1550);
  assert.ok(moved.spatial.move.x>.75);
  assert.equal(moved.vision.activeGesture,'DOUBLE_PINCH');
});

test('tilted combat hand uses its own 3D joints even when detector order flips',()=>{
  const input = createHandControls();
  const left = hand(.76,'v'), right = hand(.2,'fist');
  const tilt = pose=>hand(.2,pose).map(({x,y})=>({x,y:0,z:y-.5}));
  const frame = (time,sign,flip=false)=>input.update(
    flip ? [right,left] : [left,right],time,false,
    flip ? [tilt(sign),tilt('v')] : [tilt('v'),tilt(sign)]
  ).vision;
  frame(1000,'fist');
  assert.equal(frame(1200,'fist',true).activeGesture,'DOUBLE_FIST');
  frame(1230,'v');
  assert.equal(frame(1290,'v',true).activeGesture,'DOUBLE_PINCH');
  frame(1300,'open');
  frame(1340,'pinch',true);
  frame(1380,'open');
  assert.equal(frame(1590,'open',true).activeGesture,'DOUBLE_OPEN_PALM');
});

test('a flat world estimate still allows a clear V in the camera image',()=>{
  const input = createHandControls();
  const hands = [hand(.77,'fist'),hand(.21,'v')];
  const missingDepth = Array.from({length:21},()=>({x:0,y:0,z:0}));
  calibrate(input,hands,1000);
  input.update(hands,1050,false,[hands[0],missingDepth]);
  assert.equal(input.update(hands,1100,false,[hands[0],missingDepth]).vision.activeGesture,'DOUBLE_PINCH');
});

test('rock, scissors and paper reach the hunt from outside melee range',t=>{
  globalThis.window = {};
  t.after(()=>{ delete globalThis.window; });
  const input = createHandControls();
  const pose = {x:0,z:3.45};
  const noop = ()=>{};
  const damage = [];
  const encounter = createHuntEncounter({
    scout:{root:{position:{set:noop}},anchor:()=>({set:noop}),hide:noop,update:noop},
    playerRig:{group:{position:pose},getAnchor:noop,aimAt:noop,setGuarding:noop,setState(state){ this.state=state; }},
    vfx:{spawnDash:noop,sliceBossProjectiles:noop,spawnBossAttack:noop,
      danger:{clear:noop,warn:noop,launch:noop,impact:noop},setShieldActive:noop,
      spawnAttackBolt:(_,to,resolve)=>resolve(),spawnUltimateLaser:noop},
    hud:{showBanner:noop},hurt:noop,skills:{shot:(_,amount)=>amount},
    show:(_,value)=>damage.push(value)
  });
  encounter.start(stages[0],heroes[1]);
  const left = hand(.75,'v');
  calibrate(input,[left,hand(.2,'fist')],1000);
  function frame(now,sign,slash=false) {
    const {vision} = input.update([hand(.2,sign)],now);
    return encounter.update(.05,pose,vision.activeGesture,slash,{attack:{},ultimate:{}});
  }
  assert.equal(frame(1050,'fist').guarding,true);
  frame(1100,'v');
  assert.equal(damage.length,0);
  const shot = frame(1150,'v');
  assert.equal(shot.guarding,false);
  assert.ok(shot.attackCd>0);
  assert.equal(damage.length,0);
  for(let time=1200;time<=1300;time+=50) frame(time,'v');
  assert.equal(damage[0],'-58');
  for (let time=1350;time<1650;time+=50) frame(time,'open');
  assert.ok(frame(1650,'open').ultCd>0);
  assert.equal(damage[1],'-260');
  for (let time=1700;time<=2500;time+=50) frame(time,'v');
  assert.equal(damage.length,2);
  assert.equal(encounter.position.hp,0);
  assert.equal(encounter.active,true);
});

test('remapped keys swap conflicts and persist separately from camera roles',()=>{
  const store = new Map();
  const storage = {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  const bindings = createKeyBindings(storage);
  bindings.bind('DASH','KeyJ');
  assert.equal(bindings.action('KeyJ'),'DASH');
  assert.equal(bindings.action('ShiftLeft'),'DOUBLE_PINCH');
  assert.equal(bindings.bind('UP','Escape'),false);
  bindings.swapHands();
  const restored = createKeyBindings(storage);
  assert.equal(restored.swapped,true);
  assert.equal(restored.name('DASH'),'J');
  restored.preset(true);
  assert.equal(restored.action('ArrowUp'),'UP');
  assert.equal(restored.action('KeyA'),'DOUBLE_PINCH');
  restored.preset(false);
  assert.equal(restored.action('KeyA'),'LEFT');
  assert.equal(restored.swapped,true);
});
