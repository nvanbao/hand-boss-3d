/**
 * Nhận diện động tác vung tay chém gió theo tốc độ cổ tay / lòng bàn tay (Velocity Cyber-Slash).
 * Chuẩn hóa theo kích thước lòng bàn tay để hoạt động ổn định cả gần và xa Camera.
 */
const SLASH_SPEED_THRESHOLD = 7.2; // palm-sizes / second
const SLASH_COOLDOWN_MS = 380;
const MAX_TRAIL_POINTS = 7;

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function createSlashDetector() {
  let prevCenter = null;
  let prevTimeMs = 0;
  let lastSlashAtMs = 0;
  let trail = [];
  let seq = 0;

  return {
    reset() {
      prevCenter = null;
      prevTimeMs = 0;
      lastSlashAtMs = 0;
      trail = [];
      seq = 0;
    },
    update(landmarksList, nowMs) {
      if (!Array.isArray(landmarksList) || landmarksList.length === 0) {
        prevCenter = null;
        trail = [];
        return { triggered: false, seq, angle: 0, speed: 0, trail };
      }

      // Ưu tiên tay đầu tiên có tốc độ vung lớn (hoặc tay phải/chính)
      const lm = landmarksList[0];
      const palm = lm[9];
      const wrist = lm[0];
      if (!palm || !wrist) {
        return { triggered: false, seq, angle: 0, speed: 0, trail };
      }

      const palmSize = Math.max(dist2D(wrist, palm), 0.03);
      const dtSec = prevTimeMs ? (nowMs - prevTimeMs) / 1000 : 0;

      trail.push({ x: palm.x, y: palm.y, t: nowMs });
      if (trail.length > MAX_TRAIL_POINTS) {
        trail.shift();
      }

      let triggered = false;
      let speed = 0;
      let angle = 0;

      if (prevCenter && dtSec >= 0.008 && dtSec <= 0.18) {
        const dx = palm.x - prevCenter.x;
        const dy = palm.y - prevCenter.y;
        const moveDist = Math.hypot(dx, dy);
        speed = moveDist / (palmSize * dtSec);
        angle = Math.atan2(dy, dx);

        if (
          speed >= SLASH_SPEED_THRESHOLD &&
          nowMs - lastSlashAtMs >= SLASH_COOLDOWN_MS
        ) {
          triggered = true;
          lastSlashAtMs = nowMs;
          seq += 1;
        }
      }

      prevCenter = { x: palm.x, y: palm.y };
      prevTimeMs = nowMs;

      return {
        triggered,
        seq,
        angle,
        speed,
        trail: [...trail]
      };
    }
  };
}
