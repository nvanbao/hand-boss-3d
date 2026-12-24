import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createStateManager } from '../src/core/stateManager.js';
import { renderRatio } from '../src/scene3d/renderBudget.js';
import { createManualControls } from '../src/ui/manualControls.js';
import { startCamera, stopCamera, subscribeVideoFrames } from '../src/vision/cameraFeed.js';

test('overlapping attacks share two particle batches and all hits still resolve', () => {
  const scene = new THREE.Scene();
  const vfx = createVFXSystem(scene);
  const from = new THREE.Vector3(0,1,0);
  const to = new THREE.Vector3(0,1,-7);
  const sparks = scene.getObjectByName('sparks');
  const trail = scene.getObjectByName('bolt-trails');
  let hits = 0;
  for (let i=0; i<12; i++) vfx.spawnAttackBolt(from,to,() => hits++);
  for (let i=0; i<11; i++) vfx.update(1/60);
  assert.ok(trail.visible && trail.count <= 48);
  for (let i=0; i<12; i++) vfx.update(1/60);
  assert.equal(hits,12);
  assert.equal(sparks.count,72);
  for (let i=0; i<60; i++) vfx.update(1/60);
  assert.equal(trail.visible,false);
  assert.equal(sparks.visible,false);
  assert.equal(scene.getObjectsByProperty('isInstancedMesh',true).length,2);
});

test('large displays and high-density phones stay inside their render budget', () => {
  for (const [width,height,dpr] of [[390,844,3],[1920,970,2],[3840,2160,1]]) {
    const normal = renderRatio(width,height,dpr);
    const reduced = renderRatio(width,height,dpr,true);
    assert.ok(normal <= 1.5 && normal <= dpr);
    assert.ok(reduced <= normal && reduced <= 1);
    assert.ok(width*height*normal**2 < 1550001);
    assert.ok(width*height*reduced**2 < 850001);
  }
});

function replaceGlobal(t, name, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{ configurable:true, value });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis,name,descriptor);
    else delete globalThis[name];
  });
}

test('keyboard and touch work without a camera, release cleanly and reset on replay', t => {
  const win = new EventTarget();
  replaceGlobal(t,'window',win);
  const button = Object.assign(new EventTarget(), {
    dataset:{ action:'DOUBLE_FIST' }, setPointerCapture() {}
  });
  const panel = { querySelector:()=>null, querySelectorAll:()=>[button] };
  const state = createStateManager('INTRO');
  const controls = createManualControls(panel,state);
  const neutral = { vision:{activeGesture:'NONE'}, slash:{seq:0}, spatial:{x:0} };
  const next = () => controls.read(neutral);
  const key = (type,code) => win.dispatchEvent(Object.assign(new Event(type),{code}));
  key('keydown','KeyJ');
  assert.equal(next().vision.activeGesture,'NONE');
  state.setState('BATTLE');
  key('keydown','KeyJ');
  key('keyup','KeyJ');
  assert.equal(next().vision.activeGesture,'DOUBLE_PINCH');
  assert.equal(next().vision.activeGesture,'NONE');
  button.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerId:1,button:0}));
  assert.equal(next().vision.activeGesture,'DOUBLE_FIST');
  assert.equal(next().vision.activeGesture,'DOUBLE_FIST');
  button.dispatchEvent(Object.assign(new Event('pointercancel'),{pointerId:1}));
  assert.equal(next().vision.activeGesture,'NONE');
  key('keydown','Space');
  assert.ok(next().slash.manual);
  assert.ok(!next().slash.manual);
  key('keydown','KeyD');
  assert.equal(next().spatial.x,1);
  key('keydown','KeyW');
  key('keydown','ShiftLeft');
  const diagonal = next().spatial;
  assert.deepEqual(diagonal.move,{x:1,z:-1});
  assert.equal(diagonal.dash,true);
  assert.equal(next().spatial.dash,false);
  key('keydown','KeyL');
  assert.equal(next().vision.chargeProgress,1);
  state.setState('RESULT');
  state.setState('BATTLE');
  assert.equal(next().vision.activeGesture,'NONE');
});

test('late permission after cancel releases the camera without attaching it', async t => {
  const controller = new AbortController();
  const stop = t.mock.fn();
  const stream = { getTracks: () => [{stop}] };
  replaceGlobal(t,'navigator',{mediaDevices:{getUserMedia:async()=>stream}});
  const video = {};
  const pending = startCamera(video,controller.signal);
  controller.abort();
  await assert.rejects(pending);
  assert.equal(stop.mock.callCount(),1);
  assert.equal(video.srcObject,null);
});

test('fixed-resolution webcams retry with soft constraints and sample at most once per frame', async t => {
  const stop = t.mock.fn();
  const getUserMedia = t.mock.fn(async ({video})=>{
    if (video.width.max) throw Object.assign(new Error(),{name:'OverconstrainedError'});
    return { getTracks:()=>[{stop}] };
  });
  replaceGlobal(t,'navigator',{mediaDevices:{getUserMedia}});
  let callback;
  const video = {
    readyState:2,videoWidth:640,videoHeight:480,currentTime:0,play:async()=>{},
    requestVideoFrameCallback(fn) { callback=fn; return 1; },
    cancelVideoFrameCallback() {}
  };
  await startCamera(video,new AbortController().signal);
  assert.equal(getUserMedia.mock.callCount(),2);
  const frame = t.mock.fn();
  const unsubscribe = subscribeVideoFrames(video,frame);
  for (const time of [0,16,33,49,66]) {
    video.currentTime = time/1000;
    callback(time);
  }
  assert.equal(frame.mock.callCount(),3);
  unsubscribe();
  stopCamera(video);
  assert.equal(stop.mock.callCount(),1);
});
