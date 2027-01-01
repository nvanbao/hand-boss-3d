/**
 * Nhận diện mượt 3 Ấn Naruto qua hình học chuẩn hóa kích thước bàn tay MediaPipe
 * kèm bộ đệm chống rung (grace hysteresis) để tay lắc 1-2 frame không bị reset về 0%.
 *  1. HORSE (Ngọ 午): 2 ngón trỏ dựng chụm đỉnh hướng LÊN tạo tam giác, các ngón khác gập/đan.
 *  2. RAM   (Mùi 未): 1 tay dựng 2 ngón (trỏ + giữa) hướng LÊN, tay kia nắm/ôm sát bên dưới.
 *  3. BIRD  (Dậu 酉): 2 tay dựng hướng LÊN tạo chóp, cả ngón trỏ & các ngón khác duỗi cao chạm đỉnh.
 */
let SEAL_HOLD_MS = 210;
let SEAL_GRACE_MS = 180;
// Strict proximity: real Naruto seals bring both hands RIGHT next to each other,
// preventing normal move + attack poses from accidentally firing Rage seals!
let PALM_GAP_MAX = 1.75;
let TIP_GAP_MAX = 1.35;
let VERT_GAP_MAX = 1.15;
const SEAL_COOLDOWN_MS = 3800;
const SIGN_TIER = { HORSE: 1, RAM: 2, BIRD: 3 };

export function setSealSensitivity(mode = 'normal') {
  const easy = mode === 'easy';
  SEAL_HOLD_MS = easy ? 175 : 210;
  SEAL_GRACE_MS = easy ? 260 : 180;
  PALM_GAP_MAX = easy ? 2.15 : 1.75;
  TIP_GAP_MAX = easy ? 1.65 : 1.35;
  VERT_GAP_MAX = easy ? 1.4 : 1.15;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function fingerUp(lm, tip, pip, palm) {
  return lm[tip].y < lm[pip].y - palm * 0.08;
}

function countUpFingers(lm, palm) {
  return (
    (fingerUp(lm, 8, 6, palm) ? 1 : 0) +
    (fingerUp(lm, 12, 10, palm) ? 1 : 0) +
    (fingerUp(lm, 16, 14, palm) ? 1 : 0) +
    (fingerUp(lm, 20, 18, palm) ? 1 : 0)
  );
}

function classifyNarutoSeal(a, b) {
  const palmA = Math.max(dist(a[0], a[9]), 0.03);
  const palmB = Math.max(dist(b[0], b[9]), 0.03);
  const avgPalm = (palmA + palmB) * 0.5;

  const palmGap = dist(a[9], b[9]) / avgPalm;
  const vertGap = Math.abs(a[9].y - b[9].y) / avgPalm;
  if (palmGap > PALM_GAP_MAX || vertGap > VERT_GAP_MAX) return null;

  const upA = countUpFingers(a, palmA);
  const upB = countUpFingers(b, palmB);
  const aIndexUp = fingerUp(a, 8, 6, palmA);
  const bIndexUp = fingerUp(b, 8, 6, palmB);
  const indexTipGap = dist(a[8], b[8]) / avgPalm;

  // 2. RAM (Mùi): 1 tay dựng trỏ + giữa hướng lên, tay kia nắm/ôm sát
  const aTall = aIndexUp && fingerUp(a, 12, 10, palmA) && upB <= 1;
  const bTall = bIndexUp && fingerUp(b, 12, 10, palmB) && upA <= 1;
  if (aTall || bTall) {
    return 'RAM';
  }

  const bothHandsUp = a[8].y < a[0].y - palmA * 0.05 && b[8].y < b[0].y - palmB * 0.05;
  if (!bothHandsUp || !aIndexUp || !bIndexUp || indexTipGap > TIP_GAP_MAX) return null;

  const extraUp =
    (fingerUp(a, 12, 10, palmA) ? 1 : 0) +
    (fingerUp(a, 16, 14, palmA) ? 1 : 0) +
    (fingerUp(a, 20, 18, palmA) ? 1 : 0) +
    (fingerUp(b, 12, 10, palmB) ? 1 : 0) +
    (fingerUp(b, 16, 14, palmB) ? 1 : 0) +
    (fingerUp(b, 20, 18, palmB) ? 1 : 0);

  // 3. BIRD (Dậu): nhiều ngón cùng duỗi thẳng chụm đỉnh hướng lên
  if (extraUp >= 4) {
    return 'BIRD';
  }

  // 1. HORSE (Ngọ): chủ yếu 2 ngón trỏ dựng tam giác, các ngón khác gập/đan
  return 'HORSE';
}

export function createHandSealDetector() {
  let holdingSign = null;
  let consumed = null;
  let heldMs = 0;
  let lastSeenAt = -SEAL_GRACE_MS;
  let lastTickAt = null;
  let lastTriggerAt = -SEAL_COOLDOWN_MS;
  let seq = 0;

  function decay(nowMs, cdLeftMs) {
    const dt = lastTickAt == null ? 0 : Math.max(0, Math.min(80, nowMs - lastTickAt));
    lastTickAt = nowMs;
    if (nowMs-lastSeenAt>SEAL_GRACE_MS) consumed=null;
    if (holdingSign && nowMs - lastSeenAt > SEAL_GRACE_MS) {
      heldMs = Math.max(0, heldMs - dt * 1.8);
      if (heldMs <= 0) holdingSign = null;
    }
    const progress = holdingSign ? Math.min(1, heldMs / SEAL_HOLD_MS) : 0;
    return {
      active: Boolean(holdingSign),
      sign: holdingSign,
      tier: holdingSign ? SIGN_TIER[holdingSign] : 0,
      progress,
      triggered: false,
      seq,
      cdSec: cdLeftMs / 1000
    };
  }

  return {
    reset() {
      consumed=null;
      holdingSign = null;
      heldMs = 0;
      lastSeenAt = -SEAL_GRACE_MS;
      lastTickAt = null;
      lastTriggerAt = -SEAL_COOLDOWN_MS;
      seq = 0;
    },
    update(move, attack, nowMs) {
      const cdLeftMs = Math.max(0, SEAL_COOLDOWN_MS - (nowMs - lastTriggerAt));
      const a = move;
      const b = attack;
      if (!a?.[0] || !a?.[9] || !a?.[12] || !b?.[0] || !b?.[9] || !b?.[12]) {
        return decay(nowMs, cdLeftMs);
      }

      const sign = classifyNarutoSeal(a, b);
      // Holding the transformation sign through the intro must not
      // trigger the free follow-up. Brief tracking gaps are tolerated.
      if(sign && sign===consumed){
        lastSeenAt=lastTickAt=nowMs;
        return {active:true,sign,tier:SIGN_TIER[sign],progress:0,triggered:false,seq,cdSec:cdLeftMs/1000};
      }
      if (!sign || cdLeftMs > 0) {
        if (cdLeftMs > 0) {
          holdingSign = null;
          heldMs = 0;
          lastTickAt = nowMs;
          return { active: Boolean(sign), sign, tier: sign ? SIGN_TIER[sign] : 0, progress: 0, triggered: false, seq, cdSec: cdLeftMs / 1000 };
        }
        return decay(nowMs, cdLeftMs);
      }

      const dt = lastTickAt == null ? 0 : Math.max(0, Math.min(80, nowMs - lastTickAt));
      lastTickAt = nowMs;
      lastSeenAt = nowMs;

      if (holdingSign !== sign) {
        holdingSign = sign;
        heldMs = 0;
      } else {
        heldMs += dt;
      }

      const tier = SIGN_TIER[sign];
      const progress = Math.min(1, heldMs / SEAL_HOLD_MS);
      if (progress >= 1) {
        holdingSign = null;
        heldMs = 0;
        consumed=sign;
        lastTriggerAt = nowMs;
        seq += 1;
        return { active: true, sign, tier, progress: 1, triggered: true, seq, cdSec: SEAL_COOLDOWN_MS / 1000 };
      }

      return { active: true, sign, tier, progress, triggered: false, seq, cdSec: 0 };
    }
  };
}
