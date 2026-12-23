import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monitorPerformance } from '../src/core/performanceMonitor.js';
import { enableBattleWakeLock } from '../src/core/wakeLock.js';
import { createStateManager } from '../src/core/stateManager.js';

function mockBrowser(t, hints = {}) {
  const page = new EventTarget();
  Object.defineProperty(globalThis, 'document', { configurable: true, value: page });
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: hints });
  t.after(() => {
    delete globalThis.document;
    Object.defineProperty(globalThis, 'navigator', original);
  });
  return hidden => {
    page.hidden = hidden;
    page.dispatchEvent(new Event('visibilitychange'));
  };
}

test('weak devices start at reduced quality without sampling', t => {
  mockBrowser(t, { hardwareConcurrency: 4 });
  const reduce = t.mock.fn();
  monitorPerformance(null, reduce);
  assert.equal(reduce.mock.callCount(), 1);
});

test('only three visible seconds below 45 FPS trigger a single reduction', t => {
  const hide = mockBrowser(t);
  const reduce = t.mock.fn();
  let tick;
  const loop = {
    onTick(fn) {
      tick = fn;
      return () => { tick = null; };
    }
  };
  monitorPerformance(loop, reduce);
  for (let i = 0; i <= 135; i++) tick({ now: i * 3000 / 135 });
  hide(true);
  tick({ now: 10000 });
  hide(false);
  for (let i = 0; i < 120; i++) tick({ now: 20000 + i * 25 });
  assert.equal(reduce.mock.callCount(), 0);
  tick({ now: 23000 });
  assert.equal(reduce.mock.callCount(), 1);
  assert.equal(tick, null);
});

test('wake lock follows visible battles, including requests completed after RESULT', async t => {
  const release = t.mock.fn(async () => {});
  const request = t.mock.fn(async () => Object.assign(new EventTarget(), { release }));
  const hide = mockBrowser(t, { wakeLock: { request } });
  const state = createStateManager();
  enableBattleWakeLock(state);
  state.setState('TUTORIAL');
  assert.equal(request.mock.callCount(), 0);
  state.setState('BATTLE');
  await Promise.resolve();
  assert.deepEqual(request.mock.calls[0].arguments, ['screen']);
  hide(true);
  assert.equal(release.mock.callCount(), 1);
  hide(false);
  await Promise.resolve();
  state.setState('RESULT');
  assert.equal(release.mock.callCount(), 2);
  state.setState('BATTLE');
  state.setState('RESULT');
  await Promise.resolve();
  assert.equal(request.mock.callCount(), 3);
  assert.equal(release.mock.callCount(), 3);
});
