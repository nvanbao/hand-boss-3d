import { ensureAudioContext, getMasterGain } from './audioEngine.js';

/**
 * Tổng hợp SFX chiến đấu tức thì bằng Web Audio API.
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

export function playGuard() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.23);
  });
}

export function playParry() {
  withAudio((ctx, master, now) => {
    const freqs = [980, 1480, 2220];
    for (const freq of freqs) {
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

export function playUltimateCharge() {
  withAudio((ctx, master, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.4);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.44);
  });
}

export function playUltimateBeam() {
  withAudio((ctx, master, now) => {
    // Sub-bass boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.75);
    subGain.gain.setValueAtTime(0.45, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(now);
    sub.stop(now + 0.82);

    // Laser roar
    const laser = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const laserGain = ctx.createGain();
    laser.type = 'sawtooth';
    laser.frequency.setValueAtTime(420, now);
    laser.frequency.exponentialRampToValueAtTime(95, now + 0.65);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.Q.value = 1.4;
    laserGain.gain.setValueAtTime(0.28, now);
    laserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    laser.connect(filter);
    filter.connect(laserGain);
    laserGain.connect(master);
    laser.start(now);
    laser.stop(now + 0.7);
  });
}

export function playTelegraph() {
  withAudio((ctx, master, now) => {
    for (let i = 0; i < 2; i += 1) {
      const start = now + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i === 0 ? 520 : 680, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.15);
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
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  });
}

export function playDefeat() {
  withAudio((ctx, master, now) => {
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.15;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  });
}
