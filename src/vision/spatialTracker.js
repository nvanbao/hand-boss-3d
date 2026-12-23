import { readArmPose } from './armPose.js';

/**
 * Theo dõi vị trí không gian 2 bàn tay (chuẩn hóa lật gương -1..1)
 * để điều khiển VR-AR Camera Parallax & lướt né ngang (Spatial Dodge).
 */
export function createSpatialTracker() {
  let smoothX = 0;
  let smoothY = 0;

  return {
    reset() {
      smoothX = 0;
      smoothY = 0;
    },
    update(landmarksList, dt = 0.016) {
      let targetX = 0;
      let targetY = 0;

      if (Array.isArray(landmarksList) && landmarksList.length > 0) {
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        for (const lm of landmarksList) {
          if (lm && lm[9]) {
            // Lật gương để tay người chơi qua trái -> nhân vật qua trái
            sumX += 1 - lm[9].x;
            sumY += lm[9].y;
            count += 1;
          }
        }
        if (count > 0) {
          targetX = ((sumX / count) - 0.5) * 2.2;
          targetY = ((sumY / count) - 0.5) * 2.0;
        }
      }

      const alpha = Math.min(1, dt * 7);
      smoothX += (Math.max(-1, Math.min(1, targetX)) - smoothX) * alpha;
      smoothY += (Math.max(-1, Math.min(1, targetY)) - smoothY) * alpha;

      return { x: smoothX, y: smoothY, arms: readArmPose(landmarksList) };
    }
  };
}
