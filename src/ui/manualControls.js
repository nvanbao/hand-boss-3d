const keys = {
  KeyJ: 'DOUBLE_PINCH', KeyK: 'DOUBLE_FIST', KeyL: 'DOUBLE_OPEN_PALM',
  Space: 'SLASH', KeyA: 'LEFT', KeyD: 'RIGHT'
};

export function createManualControls(panel, stateManager) {
  const held = new Map();
  const buttons = panel.querySelectorAll('[data-action]');
  const armory = panel.querySelector('.armory-overlay');
  let tap = null;
  let slashed = false;
  let lastSlash = -Infinity;

  function reset() {
    held.clear();
    tap = null;
    slashed = false;
    lastSlash = -Infinity;
  }

  function enabled() {
    return stateManager.getState() === 'BATTLE' && (!armory || armory.classList.contains('hidden'));
  }

  function press(id, action) {
    if (!enabled()) return;
    held.set(id, action);
    if (action === 'SLASH') {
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
    if (!enabled() || !keys[event.code] || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) press(event.code, keys[event.code]);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', reset);
  stateManager.onChange(reset);

  return {
    read({ vision, slash, spatial, latencyMs }) {
      if (!enabled()) {
        reset();
        return { vision, slash, spatial, latencyMs };
      }
      let activeGesture = tap || 'NONE';
      let x = 0;
      for (const action of held.values()) {
        if (action === 'LEFT') x = -1;
        else if (action === 'RIGHT') x = 1;
        else if (!tap && action !== 'SLASH') activeGesture = action;
      }
      tap = null;
      const input = {
        vision: activeGesture === 'NONE' ? vision : {
          activeGesture, chargeProgress: activeGesture === 'DOUBLE_OPEN_PALM' ? 1 : 0
        },
        slash: slashed ? { ...slash, manual: true } : slash,
        spatial: x ? { ...spatial, x } : spatial,
        latencyMs
      };
      slashed = false;
      return input;
    }
  };
}
