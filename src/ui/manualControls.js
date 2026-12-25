import { createMovementPad } from './movementPad.js';

import { createKeyBindings } from '../core/keyBindings.js';

export function createManualControls(panel, stateManager, bindings = createKeyBindings(), permitted = () => true) {
  const held = new Map();
  const buttons = panel.querySelectorAll('[data-action]');
  const armory = panel.querySelector('.armory-overlay');
  const pad = createMovementPad(panel.querySelector('[data-stick]'),enabled);
  let dash = false;
  let tap = null, rageTier=0;
  let slashed = false;
  let lastSlash = -Infinity;

  function reset() {
    held.clear();
    pad.reset();
    dash = false;
    tap = null;
    rageTier=0;
    slashed = false;
    lastSlash = -Infinity;
  }

  function enabled() {
    return permitted() && stateManager.getState() === 'BATTLE' && (!armory || armory.classList.contains('hidden'));
  }

  function press(id, action) {
    if (!enabled()) return;
    if (action.startsWith('RAGE')) {
      rageTier=Number(action.at(-1));
      return;
    }
    held.set(id, action);
    if (action === 'DASH') {
      dash = true;
    } else if (action === 'SLASH') {
      const now = performance.now();
      if (now-lastSlash >= 340) {
        lastSlash = now;
        slashed = true;
      }
    } else if (action.startsWith('DOUBLE_')) {
      tap = action; // A short tap may begin and end between two frames.
    }
  }

  for (const button of buttons) {
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      press(event.pointerId, button.dataset.action);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => held.delete(event.pointerId));
    }
    button.addEventListener('click', event => {
      if (event.detail === 0) {
        press('accessible', button.dataset.action);
        held.delete('accessible');
      }
    });
  }
  window.addEventListener('keydown', event => {
    if (!enabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    const action = bindings.action(event.code);
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) press(event.code,action);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', reset);
  stateManager.onChange(reset);

  return {
    reset,
    read({ vision, slash, spatial, seal, latencyMs }) {
      if (!enabled()) {
        reset();
        return { vision, slash, spatial, seal, latencyMs };
      }
      let activeGesture = tap || 'NONE';
      let x = 0, z = 0;
      for (const action of held.values()) {
        if (action === 'LEFT') x--;
        else if (action === 'RIGHT') x++;
        else if (action === 'UP') z--;
        else if (action === 'DOWN') z++;
        else if (!tap && action.startsWith('DOUBLE_')) activeGesture = action;
      }
      const move = pad.read() || (x || z ? {x,z} : null);
      tap = null;
      const input = {
        vision: activeGesture === 'NONE' ? vision : {
          activeGesture, chargeProgress: activeGesture === 'DOUBLE_OPEN_PALM' ? 1 : 0
        },
        slash: slashed ? { ...slash, manual: true } : slash,
        spatial: move || dash ? { ...spatial, x: move?.x ?? spatial?.x, move, dash } : spatial,
        seal:rageTier ? {manual:rageTier} : seal,
        latencyMs
      };
      dash = false;
      slashed = false;
      rageTier=0;
      return input;
    }
  };
}
