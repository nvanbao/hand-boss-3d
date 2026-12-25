const storageKey = 'handboss.keys.v1';
export const labels = {
  RAGE1:'Nộ I', RAGE2:'Nộ II', RAGE3:'Nộ III',
  UP:'Tiến', DOWN:'Lùi', LEFT:'Trái', RIGHT:'Phải', DASH:'Lướt',
  DOUBLE_PINCH:'Tấn công', DOUBLE_FIST:'Đỡ', DOUBLE_OPEN_PALM:'Tuyệt chiêu', SLASH:'Đòn mạnh'
};
const rageKeys={RAGE1:'Digit1',RAGE2:'Digit2',RAGE3:'Digit3'};
export const defaults = {
  ...rageKeys,
  UP:'KeyW', DOWN:'KeyS', LEFT:'KeyA', RIGHT:'KeyD', DASH:'ShiftLeft',
  DOUBLE_PINCH:'KeyJ', DOUBLE_FIST:'KeyK', DOUBLE_OPEN_PALM:'KeyL', SLASH:'Space'
};
export const leftHanded = {
  ...rageKeys,
  UP:'ArrowUp', DOWN:'ArrowDown', LEFT:'ArrowLeft', RIGHT:'ArrowRight', DASH:'ShiftRight',
  DOUBLE_PINCH:'KeyA', DOUBLE_FIST:'KeyS', DOUBLE_OPEN_PALM:'KeyD', SLASH:'Space'
};
const special = { ArrowLeft:'←', ArrowRight:'→', ArrowUp:'↑', ArrowDown:'↓',
  ShiftLeft:'Shift T', ShiftRight:'Shift P', Space:'Space' };
export const keyName = code => special[code] || code.replace(/^(Key|Digit)/,'');
export const allowed = code => Object.hasOwn(special,code) || /^(Key[A-Z]|Digit[0-9])$/.test(code);

export function createKeyBindings(storage) {
  let keys = {...defaults};
  let swapped = false;
  try {
    storage ??= globalThis.localStorage;
    const saved = JSON.parse(storage.getItem(storageKey));
    swapped = saved?.swapped === true;
    // Keep old custom layouts, assigning newly added actions to unused keys.
    for (const [action,code] of Object.entries(rageKeys)) {
      saved[action] ??= [code,...Array.from({length:10},(_,i)=>'Digit'+i),'KeyQ','KeyE','KeyR']
        .find(key=>!Object.values(saved).includes(key));
    }
    const codes = Object.keys(labels).map(action => saved[action]);
    if (codes.every(allowed) && new Set(codes).size === codes.length) {
      for (const action of Object.keys(labels)) keys[action] = saved[action];
    }
  } catch { /* Private browsing can disable storage. */ }

  function save() {
    try {
      storage.setItem(storageKey,JSON.stringify({...keys,swapped}));
      return true;
    } catch { return false; }
  }
  return {
    get swapped() { return swapped; },
    swapHands() { swapped = !swapped; return save(); },
    name: action => keyName(keys[action]),
    action(code) {
      const match = Object.keys(keys).find(action => keys[action] === code);
      if (match) return match;
      const arrow = code.startsWith('Arrow') && code.slice(5).toUpperCase();
      if (arrow && keys[arrow] === defaults[arrow]) return arrow;
      if (code === 'ShiftRight' && keys.DASH === 'ShiftLeft') return 'DASH';
    },
    bind(action,code) {
      if (!allowed(code) || !Object.hasOwn(labels,action)) return false;
      const old = Object.keys(keys).find(key => keys[key] === code);
      if (old) keys[old] = keys[action];
      keys[action] = code;
      return save();
    },
    preset(left) {
      keys = {...(left ? leftHanded : defaults)};
      return save();
    }
  };
}
