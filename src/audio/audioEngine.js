/**
 * Khởi tạo Web Audio API (siêu nhẹ, không cần tải file âm thanh ngoài) & quản lý Mute.
 */
let audioCtx = null;
let masterGain = null;
let muted = false;

export function ensureAudioContext() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
    } catch (error) {
      console.warn('Không mở được âm thanh', error);
      return null;
    }
    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : 0.72;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function getMasterGain() {
  return masterGain;
}

export function isAudioMuted() {
  return muted;
}

export function toggleAudioMute() {
  muted = !muted;
  if (masterGain && audioCtx) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.02);
  }
  return muted;
}
