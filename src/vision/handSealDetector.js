/**
 * Phát hiện "Kết Ấn" kiểu Naruto: 2 bàn tay chập lại gần nhau ở phía trước
 * (chuẩn hóa theo kích thước lòng bàn tay để ổn định cả gần và xa camera).
 */
const SEAL_DISTANCE_RATIO = 2.35;
const SEAL_HOLD_MS = 220;
const SEAL_COOLDOWN_MS = 6000;

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function createHandSealDetector() {
  let holdingSince = null;
  let lastTriggerAt = -SEAL_COOLDOWN_MS;
  let seq = 0;

  return {
    reset() {
      holdingSince = null;
      lastTriggerAt = -SEAL_COOLDOWN_MS;
      seq = 0;
    },
    update(landmarksList, nowMs) {
      const cdLeftMs = Math.max(0, SEAL_COOLDOWN_MS - (nowMs - lastTriggerAt));
      if (!Array.isArray(landmarksList) || landmarksList.length !== 2) {
        holdingSince = null;
        return { active: false, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const [a, b] = landmarksList;
      if (!a?.[0] || !a?.[9] || !b?.[0] || !b?.[9]) {
        holdingSince = null;
        return { active: false, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const palmA = Math.max(dist2D(a[0], a[9]), 0.03);
      const palmB = Math.max(dist2D(b[0], b[9]), 0.03);
      const avgPalm = (palmA + palmB) * 0.5;
      const gapRatio = dist2D(a[9], b[9]) / avgPalm;
      const close = gapRatio <= SEAL_DISTANCE_RATIO;

      if (!close || cdLeftMs > 0) {
        holdingSince = null;
        return { active: close, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      holdingSince ??= nowMs;
      const progress = Math.min(1, (nowMs - holdingSince) / SEAL_HOLD_MS);
      if (progress >= 1) {
        holdingSince = null;
        lastTriggerAt = nowMs;
        seq += 1;
        return { active: true, progress: 1, triggered: true, seq, cdSec: SEAL_COOLDOWN_MS / 1000 };
      }

      return { active: true, progress, triggered: false, seq, cdSec: 0 };
    }
  };
}
