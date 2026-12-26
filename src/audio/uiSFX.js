import { ensureAudioContext, getMasterGain, isAudioMuted } from './audioEngine.js';

const UI_SFX_KEY = 'hand_boss_3d_ui_sfx_v1';
let uiSfxEnabled = true;
try {
  const saved = globalThis.localStorage?.getItem(UI_SFX_KEY);
  if (saved === '0') uiSfxEnabled = false;
} catch { /* ignore storage errors */ }

let lastHoverMs = 0;

function tone({ freq = 640, endFreq = null, type = 'triangle', gain = 0.08, duration = 0.065, delay = 0 } = {}) {
  if (typeof window === 'undefined' || !uiSfxEnabled || isAudioMuted()) return;
  const ctx = ensureAudioContext();
  const master = getMasterGain();
  if (!ctx || !master || ctx.state !== 'running') return;

  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
  }
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(amp);
  amp.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.015);
}

export function isUISfxEnabled() {
  return uiSfxEnabled;
}

export function setUISfxEnabled(enabled) {
  uiSfxEnabled = Boolean(enabled);
  try {
    globalThis.localStorage?.setItem(UI_SFX_KEY, uiSfxEnabled ? '1' : '0');
  } catch { /* ignore */ }
}

export function playUIHover() {
  const now = performance.now();
  if (now - lastHoverMs < 65) return;
  lastHoverMs = now;
  tone({ freq: 920, endFreq: 1240, type: 'sine', gain: 0.032, duration: 0.04 });
}

export function playUIClick() {
  tone({ freq: 520, endFreq: 860, type: 'triangle', gain: 0.075, duration: 0.055 });
  tone({ freq: 1180, endFreq: 1480, type: 'sine', gain: 0.04, duration: 0.045, delay: 0.015 });
}

export function playUISwitch() {
  tone({ freq: 380, endFreq: 760, type: 'sawtooth', gain: 0.045, duration: 0.07 });
  tone({ freq: 760, endFreq: 1140, type: 'triangle', gain: 0.05, duration: 0.07, delay: 0.03 });
}

export function playStyleRankUp(tierIndex = 1) {
  const base = 440 + Math.min(6, tierIndex) * 75;
  tone({ freq: base, endFreq: base * 1.25, type: 'triangle', gain: 0.085, duration: 0.09 });
  tone({ freq: base * 1.5, endFreq: base * 1.68, type: 'sine', gain: 0.075, duration: 0.13, delay: 0.055 });
}

export function playAchievementPing() {
  tone({ freq: 659.25, type: 'triangle', gain: 0.075, duration: 0.08 });
  tone({ freq: 880, type: 'triangle', gain: 0.08, duration: 0.09, delay: 0.07 });
  tone({ freq: 1318.5, type: 'sine', gain: 0.085, duration: 0.19, delay: 0.14 });
}

export function playBossSplash() {
  tone({ freq: 140, endFreq: 48, type: 'sawtooth', gain: 0.14, duration: 0.42 });
  tone({ freq: 320, endFreq: 180, type: 'triangle', gain: 0.085, duration: 0.28, delay: 0.05 });
  tone({ freq: 1080, endFreq: 760, type: 'sine', gain: 0.045, duration: 0.18, delay: 0.09 });
}

// Each note is triggered by contact, so cancelling a preview cancels the next beat.
export function playExhibitionHit(kind,id,index) {
  if (kind==='boss') {
    tone({freq:174,endFreq:46,type:'triangle',gain:.105,duration:.36});
    tone({freq:id==='frost' ? 1380 : 640,endFreq:204,type:'sine',gain:.05,duration:.23});
    return;
  }
  const heavy=index===2;
  const pitch=(id==='hawk' ? 784 : 438)*[1,1.25,1.5][index];
  tone({freq:pitch,endFreq:id==='hawk' ? pitch*1.85 : 145,
    type:'triangle',gain:.061,duration:heavy ? .20 : .11});
  if(heavy) tone({freq:kind==='spirit' ? 196 : 262,endFreq:84,type:'sine',gain:.105,duration:.29});
}

export function playCutInSlash() {
  tone({ freq: 980, endFreq: 260, type: 'sawtooth', gain: 0.09, duration: 0.14 });
  tone({ freq: 520, endFreq: 1320, type: 'triangle', gain: 0.09, duration: 0.16, delay: 0.04 });
}

export function playTransformAwaken() {
  tone({ freq: 110, endFreq: 65, type: 'sawtooth', gain: 0.15, duration: 0.52 });
  tone({ freq: 330, endFreq: 660, type: 'triangle', gain: 0.11, duration: 0.32, delay: 0.06 });
  tone({ freq: 660, endFreq: 1320, type: 'sine', gain: 0.10, duration: 0.38, delay: 0.16 });
  tone({ freq: 990, endFreq: 1980, type: 'sine', gain: 0.075, duration: 0.32, delay: 0.24 });
}

export function attachGlobalUISfx(rootEl) {
  if (!rootEl || typeof window === 'undefined') return;
  let lastTarget = null;
  rootEl.addEventListener('pointerover', (e) => {
    const btn = e.target?.closest?.('button:not(:disabled), [role="tab"]');
    if (!btn || btn === lastTarget) return;
    lastTarget = btn;
    playUIHover();
  });
  rootEl.addEventListener('pointerout', (e) => {
    if (lastTarget && !lastTarget.contains(e.relatedTarget)) lastTarget = null;
  });
  rootEl.addEventListener('pointerdown', (e) => {
    const btn = e.target?.closest?.('button:not(:disabled), [role="tab"]');
    if (!btn) return;
    ensureAudioContext();
    playUIClick();
  });
}
