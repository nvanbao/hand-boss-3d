import { ensureAudioContext, getMasterGain } from './audioEngine.js';

/**
 * Âm thanh nền chờ nhẹ nhàng (Cyber Pad) tạo bằng Web Audio API.
 */
let padNodes = null;

export function startAmbient() {
  const ctx = ensureAudioContext();
  const master = getMasterGain();
  if (!ctx || !master || padNodes) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 1.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(280, now);
  filter.Q.value = 1.8;

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(65.41, now); // C2

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(98.0, now); // G2
  osc2.detune.setValueAtTime(6, now);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.18, now);
  lfoGain.gain.setValueAtTime(110, now);
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(master);

  osc1.start(now);
  osc2.start(now);
  lfo.start(now);

  padNodes = { osc1, osc2, lfo, gain };
}

export function stopAmbient() {
  if (!padNodes) return;
  const ctx = ensureAudioContext();
  const { osc1, osc2, lfo, gain } = padNodes;
  padNodes = null;

  if (!ctx) return;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

  setTimeout(() => {
    try {
      osc1.stop();
      osc2.stop();
      lfo.stop();
    } catch {
      // Ignore already stopped oscillators
    }
  }, 550);
}
