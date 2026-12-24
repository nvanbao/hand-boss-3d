import { classifySingleHand } from './gestureClassifier.js';

/**
 * Phát hiện "Kết Ấn" kiểu Naruto thật sự:
 * 2 bàn tay phải đưa lại gần nhau VÀ tạo 1 trong 2 thế kết hợp đặc biệt:
 *  - Song Thủ Ấn (Shadow Clone): 2 tay đều giơ chữ V (VICTORY + VICTORY)
 *  - Quyền Chưởng Ấn (Martial Seal): 1 tay Nắm (FIST) + 1 tay Xòe (OPEN_PALM)
 */
const SEAL_DISTANCE_RATIO = 2.85;
const SEAL_HOLD_MS = 220;
const SEAL_COOLDOWN_MS = 4500;

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function matchSealSign(stateA, stateB) {
  if (!stateA || !stateB) return null;
  if (stateA === 'VICTORY' && stateB === 'VICTORY') {
    return 'SONG ẤN ✌+✌';
  }
  if (
    (stateA === 'FIST' && stateB === 'OPEN_PALM') ||
    (stateA === 'OPEN_PALM' && stateB === 'FIST')
  ) {
    return 'QUYỀN CHƯỞNG ✊+🖐';
  }
  return null;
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
    update(landmarksList, nowMs, worldList = []) {
      const cdLeftMs = Math.max(0, SEAL_COOLDOWN_MS - (nowMs - lastTriggerAt));
      if (!Array.isArray(landmarksList) || landmarksList.length !== 2) {
        holdingSince = null;
        return { active: false, sign: null, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const [a, b] = landmarksList;
      if (!a?.[0] || !a?.[9] || !b?.[0] || !b?.[9]) {
        holdingSince = null;
        return { active: false, sign: null, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const palmA = Math.max(dist2D(a[0], a[9]), 0.03);
      const palmB = Math.max(dist2D(b[0], b[9]), 0.03);
      const avgPalm = (palmA + palmB) * 0.5;
      const gapRatio = dist2D(a[9], b[9]) / avgPalm;

      const stateA = classifySingleHand(a, worldList?.[0]);
      const stateB = classifySingleHand(b, worldList?.[1]);
      const sign = matchSealSign(stateA, stateB);
      const ready = gapRatio <= SEAL_DISTANCE_RATIO && Boolean(sign);

      if (!ready || cdLeftMs > 0) {
        holdingSince = null;
        return { active: ready, sign, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      holdingSince ??= nowMs;
      const progress = Math.min(1, (nowMs - holdingSince) / SEAL_HOLD_MS);
      if (progress >= 1) {
        holdingSince = null;
        lastTriggerAt = nowMs;
        seq += 1;
        return { active: true, sign, progress: 1, triggered: true, seq, cdSec: SEAL_COOLDOWN_MS / 1000 };
      }

      return { active: true, sign, progress, triggered: false, seq, cdSec: 0 };
    }
  };
}
