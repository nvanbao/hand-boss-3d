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
  const move = hand(.91,'open'), hit = hand(.24,'pinch');
  input.update([move,hit],1000);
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
  input.update(pose,1000,true);
  input.update(pose,1100,true);
  const frame = input.read(1100);
  assert.ok(frame.spatial.dash);
  assert.ok(frame.spatial.move.x>0);
  assert.equal(frame.vision.activeGesture,'DOUBLE_FIST');
  assert.equal(input.read(1116).spatial.dash,false);
  input.update(pose,3000,true);
  assert.equal(input.read(3010).spatial.dash,false);
  assert.equal(input.read(3010).spatial.move,null);
  const closed = [pose[0],hand(.12,'fist')];
  input.update(closed,3100,true);
  input.update(closed,3300,true);
  input.update(pose,3350,true);
  input.update(pose,3460,true);
  assert.ok(input.read(3470).spatial.dash);
  assert.equal(input.read(3470).slash.seq,0);
});

test('only an attack palm may slash or charge and stale frames stop movement',()=>{
  const input = createHandControls();
  const attack = hand(.15,'open');
  input.update([hand(.61,'open'),attack],1000);
  assert.equal(input.update([hand(.89,'open'),attack],1050).slash.seq,0);
  const charged = input.update([hand(.89,'open'),attack],1310);
  assert.equal(charged.vision.activeGesture,'DOUBLE_OPEN_PALM');
  assert.ok(charged.spatial.move);
  assert.equal(input.read(1600).spatial.move,null);
  input.update([hand(.7,'fist'),attack],1700);
  const swing = input.update([hand(.7,'fist'),hand(.35,'open')],1750);
  assert.equal(swing.slash.seq,1);
  assert.equal(swing.vision.activeGesture,'NONE');
  assert.equal(swing.spatial.move,null);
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
