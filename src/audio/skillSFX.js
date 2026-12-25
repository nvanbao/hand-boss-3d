import { ensureAudioContext, getMasterGain } from './audioEngine.js';

/**
 * Tổng hợp SFX chiến đấu tức thì bằng Web Audio API cho tất cả kỹ năng cơ bản & nâng cấp.
 */
function withAudio(fn) {
  const ctx = ensureAudioContext();
  const master = getMasterGain();
  if (!ctx || !master) return;
  fn(ctx, master, ctx.currentTime);
}

export function playAttack() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.17);
  });
}

export function playThunderBarrage() {
  withAudio((ctx, master, now) => {
    for (let i = 0; i < 3; i += 1) {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1120 - i * 160, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.11);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  });
}

export function playGuard() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.12);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.23);
  });
}

export function playParry() {
  withAudio((ctx, master, now) => {
    for (const freq of [980, 1480, 2220]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.48);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.52);
    }
  });
}

export function playAegisNova() {
  playParry();
  withAudio((ctx, master, now) => {
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.55);
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    sub.connect(gain);
    gain.connect(master);
    sub.start(now);
    sub.stop(now + 0.6);
  });
}

export function playUltimateCharge() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.35);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.32);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.4);
  });
}

export function playUltimateBeam() {
  withAudio((ctx, master, now) => {
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.78);
    subGain.gain.setValueAtTime(0.45, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(now);
    sub.stop(now + 0.84);

    const laser = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const laserGain = ctx.createGain();
    laser.type = 'sawtooth';
    laser.frequency.setValueAtTime(420, now);
    laser.frequency.exponentialRampToValueAtTime(95, now + 0.66);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.Q.value = 1.4;
    laserGain.gain.setValueAtTime(0.28, now);
    laserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    laser.connect(filter);
    filter.connect(laserGain);
    laserGain.connect(master);
    laser.start(now);
    laser.stop(now + 0.72);
  });
}

export function playMeteorStorm() {
  withAudio((ctx, master, now) => {
    for (let i = 0; i < 5; i += 1) {
      const t = now + i * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240 + i * 25, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.34);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.38);
    }
  });
}

export function playTelegraph() {
  withAudio((ctx, master, now) => {
    for (let i = 0; i < 2; i += 1) {
      const t = now + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i === 0 ? 520 : 690, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  });
}

export function playHit() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.22);
  });
}

export function playVictory() {
  withAudio((ctx, master, now) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  });
}

export function playDefeat() {
  withAudio((ctx, master, now) => {
    [330, 277.18, 220, 146.83].forEach((freq, idx) => {
      const t = now + idx * 0.15;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  });
}

export function playSlash() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(600, now);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.19);
  });
}

export function playClashBurst() {
  playUltimateBeam();
  playParry();
}

// Continuous pitch-shifting charge synth driven by palm spread (0..1) and charge level (0..1).
let chargeOsc = null;
let chargeGain = null;

export function updateChargeTone(level = 0, spread = 0.5) {
  if (level <= 0.02) {
    if (chargeOsc && chargeGain) {
      try {
        const ctx = ensureAudioContext();
        if (ctx) chargeGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
        chargeOsc.stop(ctx ? ctx.currentTime + 0.12 : undefined);
      } catch { /* already stopped */ }
      chargeOsc = null;
      chargeGain = null;
    }
    return;
  }
  withAudio((ctx, master, now) => {
    if (!chargeOsc || !chargeGain) {
      chargeOsc = ctx.createOscillator();
      chargeGain = ctx.createGain();
      chargeOsc.type = 'triangle';
      chargeGain.gain.setValueAtTime(0.001, now);
      chargeOsc.connect(chargeGain);
      chargeGain.connect(master);
      chargeOsc.start(now);
    }
    const freq = 180 + Math.min(1, level) * 280 + Math.min(1, Math.max(0, spread)) * 220;
    chargeOsc.frequency.setTargetAtTime(freq, now, 0.04);
    chargeGain.gain.setTargetAtTime(Math.min(0.16, 0.04 + level * 0.12), now, 0.04);
  });
}
