/**
 * Nhận diện đúng 3 Ấn Naruto người dùng chọn qua hình học 21 khớp tay MediaPipe:
 *  1. HORSE (Ngọ 午): 2 ngón trỏ dựng chụm đỉnh hướng LÊN tạo tam giác, các ngón khác gập/đan.
 *  2. RAM   (Mùi 未): 1 tay dựng 2 ngón (trỏ + giữa) hướng LÊN, tay kia nắm/ôm sát bên dưới.
 *  3. BIRD  (Dậu 酉): 2 tay dựng hướng LÊN tạo chóp, cả ngón trỏ & các ngón khác duỗi cao chạm đỉnh.
 */
const SEAL_HOLD_MS = 220;
const SEAL_COOLDOWN_MS = 3800;

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function fingerUp(lm, tip, pip) {
  return lm[tip].y < lm[pip].y - 0.015;
}

function countUpFingers(lm) {
  return (
    (fingerUp(lm, 8, 6) ? 1 : 0) +
    (fingerUp(lm, 12, 10) ? 1 : 0) +
    (fingerUp(lm, 16, 14) ? 1 : 0) +
    (fingerUp(lm, 20, 18) ? 1 : 0)
  );
}

function classifyNarutoSeal(a, b) {
  const palmA = Math.max(dist(a[0], a[9]), 0.03);
  const palmB = Math.max(dist(b[0], b[9]), 0.03);
  const avgPalm = (palmA + palmB) * 0.5;

  const palmGap = dist(a[9], b[9]) / avgPalm;
  if (palmGap > 3.1) return null;

  const upA = countUpFingers(a);
  const upB = countUpFingers(b);
  const aIndexUp = fingerUp(a, 8, 6);
  const bIndexUp = fingerUp(b, 8, 6);
  const indexTipGap = dist(a[8], b[8]) / avgPalm;

  // 2. RAM (Mùi): 1 tay dựng trỏ + giữa hướng lên, tay kia nắm/ôm sát
  const aTall = aIndexUp && fingerUp(a, 12, 10) && upB <= 1;
  const bTall = bIndexUp && fingerUp(b, 12, 10) && upA <= 1;
  if (aTall || bTall) {
    return 'RAM';
  }

  const bothHandsUp = a[8].y < a[0].y - palmA * 0.15 && b[8].y < b[0].y - palmB * 0.15;
  if (!bothHandsUp || !aIndexUp || !bIndexUp || indexTipGap > 1.4) return null;

  const extraUp =
    (fingerUp(a, 12, 10) ? 1 : 0) +
    (fingerUp(a, 16, 14) ? 1 : 0) +
    (fingerUp(a, 20, 18) ? 1 : 0) +
    (fingerUp(b, 12, 10) ? 1 : 0) +
    (fingerUp(b, 16, 14) ? 1 : 0) +
    (fingerUp(b, 20, 18) ? 1 : 0);

  // 3. BIRD (Dậu): nhiều ngón cùng duỗi thẳng chụm đỉnh hướng lên
  if (extraUp >= 4) {
    return 'BIRD';
  }

  // 1. HORSE (Ngọ): chủ yếu 2 ngón trỏ dựng tam giác, các ngón khác gập/đan
  return 'HORSE';
}

export function createHandSealDetector() {
  let holdingSign = null;
  let holdingSince = null;
  let lastTriggerAt = -SEAL_COOLDOWN_MS;
  let seq = 0;

  return {
    reset() {
      holdingSign = null;
      holdingSince = null;
      lastTriggerAt = -SEAL_COOLDOWN_MS;
      seq = 0;
    },
    update(landmarksList, nowMs) {
      const cdLeftMs = Math.max(0, SEAL_COOLDOWN_MS - (nowMs - lastTriggerAt));
      if (!Array.isArray(landmarksList) || landmarksList.length !== 2) {
        holdingSign = holdingSince = null;
        return { active: false, sign: null, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const [a, b] = landmarksList;
      if (!a?.[0] || !a?.[9] || !a?.[12] || !b?.[0] || !b?.[9] || !b?.[12]) {
        holdingSign = holdingSince = null;
        return { active: false, sign: null, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      const sign = classifyNarutoSeal(a, b);
      if (!sign || cdLeftMs > 0) {
        holdingSign = holdingSince = null;
        return { active: Boolean(sign), sign, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
      }

      if (holdingSign !== sign) {
        holdingSign = sign;
        holdingSince = nowMs;
      }

      const progress = Math.min(1, (nowMs - holdingSince) / SEAL_HOLD_MS);
      if (progress >= 1) {
        holdingSign = holdingSince = null;
        lastTriggerAt = nowMs;
        seq += 1;
        return { active: true, sign, progress: 1, triggered: true, seq, cdSec: SEAL_COOLDOWN_MS / 1000 };
      }

      return { active: true, sign, progress, triggered: false, seq, cdSec: 0 };
    }
  };
}
