/**
 * Thuật toán phân loại 3 cử chỉ 2 bàn tay có chuẩn hóa theo kích thước lòng bàn tay
 * và chống nhiễu bằng hold-time + release grace.
 */
const HOLD_TIMES_MS = {
  DOUBLE_PINCH: 45,
  DOUBLE_FIST: 55,
  DOUBLE_OPEN_PALM: 280
};

const RELEASE_GRACE_MS = 50;

function distance(a,b) {
  return Math.hypot(a.x-b.x,a.y-b.y,(a.z??0)-(b.z??0));
}

// Measure joint extension in 3D so a palm tilted towards the camera
// doesn't look like a fist just because its fingertips are foreshortened.
function finger(lm,base) {
  const m = lm[base], p = lm[base+1], tip = lm[base+3];
  const a = distance(m,p), b = distance(p,tip), c = distance(m,tip);
  if (a*b < 1e-9) return 0;
  const cosine = (c*c-a*a-b*b)/(2*a*b);
  const outward = distance(tip,lm[0])/Math.max(.00001,distance(p,lm[0]));
  if (cosine<-.24 || outward<1.04) return -1;
  if (cosine>.43 || (cosine>-.08 && outward>1.18)) return 1;
  return 0;
}

export function classifySingleHand(image,world) {
  if (world?.length!==21) return classifyPose(image);
  const pose = classifyPose(world);
  // Recover a clear V when depth is inconclusive. A foreshortened hand
  // in the image alone must not interrupt charging with a false guard.
  if (pose==='NEUTRAL' && classifyPose(image)==='VICTORY') return 'VICTORY';
  return pose;
}

function classifyPose(lm) {
  if (!lm || lm.length<21) return 'NEUTRAL';
  const index = finger(lm,5), middle = finger(lm,9);
  const ring = finger(lm,13), pinky = finger(lm,17);

  if (index===1 && middle===1) {
    if (ring<=0 && pinky<=0 && (ring<0 || pinky<0)) return 'VICTORY';
    if (ring===1 && pinky>=0 && distance(lm[4],lm[8])>.28*distance(lm[0],lm[9])) {
      return 'OPEN_PALM';
    }
  }
  if (index<0 && middle<0 && ring<0 && pinky<0) return 'FIST';
  return 'NEUTRAL';
}

// Keep combat action identifiers compatible with equipped skills.
const actions = { VICTORY: 'DOUBLE_PINCH', FIST: 'DOUBLE_FIST', OPEN_PALM: 'DOUBLE_OPEN_PALM' };

export function createGestureClassifier() {
  let candidateGesture = 'NONE';
  let candidateSince = 0;
  let activeGesture = 'NONE';
  let lastMatchedActiveAt = 0;
  let lastCandidateAt = 0;

  return {
    reset() {
      candidateGesture = 'NONE';
      candidateSince = 0;
      activeGesture = 'NONE';
      lastMatchedActiveAt = 0;
      lastCandidateAt = 0;
    },

    update(attackHand, nowMs) {
      const rawGesture = actions[attackHand] || 'NONE';
      if (!attackHand || (rawGesture !== 'NONE' && activeGesture !== rawGesture)) {
        activeGesture = 'NONE';
      }
      let holdProgress = 0;
      let chargeProgress = 0;

      if (rawGesture !== 'NONE') {
        if (candidateGesture !== rawGesture) {
          candidateGesture = rawGesture;
          candidateSince = nowMs;
        }

        lastCandidateAt = nowMs;
        const requiredHold = HOLD_TIMES_MS[rawGesture] ?? 45;
        const elapsed = Math.max(0, nowMs - candidateSince);
        holdProgress = Math.min(1, elapsed / requiredHold);

        if (elapsed >= requiredHold) {
          activeGesture = rawGesture;
          lastMatchedActiveAt = nowMs;
        } else if (activeGesture === rawGesture) {
          lastMatchedActiveAt = nowMs;
          holdProgress = 1;
        }

        if (rawGesture === 'DOUBLE_OPEN_PALM') {
          chargeProgress =
            activeGesture === 'DOUBLE_OPEN_PALM' ? 1 : holdProgress;
        }
      } else {
        if (!attackHand || nowMs-lastCandidateAt>85) {
          candidateGesture = 'NONE';
          candidateSince = nowMs;
        }

        if (
          activeGesture !== 'NONE' &&
          nowMs - lastMatchedActiveAt > RELEASE_GRACE_MS
        ) {
          activeGesture = 'NONE';
        }
        holdProgress = activeGesture !== 'NONE' ? 1 : 0;
        chargeProgress = activeGesture === 'DOUBLE_OPEN_PALM' ? 1 : 0;
      }

      return {
        rawGesture,
        activeGesture,
        candidateGesture,
        holdProgress,
        chargeProgress,
        handStates: attackHand ? [attackHand] : []
      };
    }
  };
}
