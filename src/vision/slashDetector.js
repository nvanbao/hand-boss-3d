/**
 * Nhận diện động tác vung tay chém gió theo tốc độ cổ tay / lòng bàn tay (Velocity Cyber-Slash).
 * Chuẩn hóa theo kích thước lòng bàn tay để hoạt động ổn định cả gần và xa Camera.
 */
const SLASH_SPEED_THRESHOLD = 4.8; // palm-sizes / second
const SLASH_COOLDOWN_MS = 340;
const MAX_TRAIL_POINTS = 8;

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function createSlashDetector() {
  const prevByHand = [null, null];
  const trailsByHand = [[], []];
  let prevTimeMs = 0;
  let lastSlashAtMs = 0;
  let seq = 0;

  return {
    reset() {
      prevByHand[0] = null;
      prevByHand[1] = null;
      trailsByHand[0] = [];
      trailsByHand[1] = [];
      prevTimeMs = 0;
      lastSlashAtMs = 0;
      seq = 0;
    },
    update(landmarksList, nowMs) {
      if (!Array.isArray(landmarksList) || landmarksList.length === 0) {
        prevByHand[0] = null;
        prevByHand[1] = null;
        trailsByHand[0] = [];
        trailsByHand[1] = [];
        return { triggered: false, seq, angle: 0, speed: 0, trail: [] };
      }

      const dtSec = prevTimeMs ? (nowMs - prevTimeMs) / 1000 : 0;
      let bestSpeed = 0;
      let bestAngle = 0;
      let bestTrail = trailsByHand[0];

      for (let i = 0; i < 2; i += 1) {
        const lm = landmarksList[i];
        if (!lm || !lm[9] || !lm[0]) {
          prevByHand[i] = null;
          trailsByHand[i] = [];
          continue;
        }

        const palm = lm[9];
        const wrist = lm[0];
        const palmSize = Math.max(dist2D(wrist, palm), 0.03);
        const trail = trailsByHand[i];
        trail.push({ x: palm.x, y: palm.y, t: nowMs });
        if (trail.length > MAX_TRAIL_POINTS) trail.shift();

        if (prevByHand[i] && dtSec >= 0.008 && dtSec <= 0.25) {
          const dx = palm.x - prevByHand[i].x;
          const dy = palm.y - prevByHand[i].y;
          const speed = Math.hypot(dx, dy) / (palmSize * dtSec);
          if (speed > bestSpeed) {
            bestSpeed = speed;
            bestAngle = Math.atan2(dy, dx);
            bestTrail = trail;
          }
        }

        prevByHand[i] = { x: palm.x, y: palm.y };
      }

      prevTimeMs = nowMs;
      let triggered = false;

      if (
        bestSpeed >= SLASH_SPEED_THRESHOLD &&
        nowMs - lastSlashAtMs >= SLASH_COOLDOWN_MS
      ) {
        triggered = true;
        lastSlashAtMs = nowMs;
        seq += 1;
      }

      return {
        triggered,
        seq,
        angle: bestAngle,
        speed: bestSpeed,
        trail: [...bestTrail]
      };
    }
  };
}
