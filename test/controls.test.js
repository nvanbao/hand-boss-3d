import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandControls } from '../src/vision/handControls.js';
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

test('walking and firing are independent of detector order, and both hands are required',()=>{
  const input = createHandControls();
  const move = hand(.88,'v'), hit = hand(.24,'v');
  input.update([hand(.75,'v'),hit],1000);
  const result = input.update([hit,move],1100);
  assert.equal(result.vision.activeGesture,'DOUBLE_PINCH');
  assert.ok(result.spatial.move.x<-.8);
  assert.equal(result.slash.seq,0);
  const lost = input.update([hit],1120);
  assert.equal(lost.vision.handsDetected,0);
  assert.equal(lost.vision.activeGesture,'NONE');
  assert.equal(lost.spatial.move,null);
  assert.equal(input.update([hit,hand(.41,'open')],1200).vision.handsDetected,0);
});

test('swapped hands dash once per V while guarding, with no movement or slash from the guard',()=>{
  const input = createHandControls();
  const pose = [hand(.75,'fist'),hand(.12,'v')];
  input.update([pose[0],hand(.29,'v')],1000,true);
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
});

test('paper charges without slashing, scissors can slash, stale frames stop movement',()=>{
  const input = createHandControls();
  const attack = hand(.15,'open');
  input.update([hand(.68,'v'),attack],1000);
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
    input.update([hand(.75,'v'),right],1000);
    const left = hand(.75-dx*.09,'v');
    for (const p of left) p.y += dy*.12;
    const { spatial } = input.update([left,right],1250);
    assert.equal(spatial.dash,false);
    if (!dx && !dy) assert.equal(spatial.move,null);
    else {
      assert.equal(Math.sign(spatial.move.x),dx);
      assert.equal(Math.sign(spatial.move.z),dy);
    }
    assert.equal(input.update([hand(.83,'open'),right],1300).spatial.move,null);
    input.update([],1330);
    input.reset(true);
    const resumed = input.update([left,right],1400);
    assert.equal(resumed.spatial.origin.x,.75);
    assert.equal(resumed.spatial.origin.y,.5);
    assert.equal(resumed.spatial.dash,false);
    input.reset();
    const fresh = input.update([left,right],1500);
    assert.ok(Math.abs(fresh.spatial.origin.x-left[9].x)<.03);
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
