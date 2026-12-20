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

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function isFingerExtended(lm, tipIdx, pipIdx, mcpIdx, palmSize) {
  const wrist = lm[0];
  const tipToWrist = dist2D(lm[tipIdx], wrist);
  const pipToWrist = dist2D(lm[pipIdx], wrist);
  const tipToMcp = dist2D(lm[tipIdx], lm[mcpIdx]) / palmSize;
  return tipToWrist > pipToWrist * 1.15 && tipToMcp > 0.55;
}

function isFingerCurled(lm, tipIdx, pipIdx, palmSize) {
  const wrist = lm[0];
  const palmCenter = lm[9];
  const tipToWrist = dist2D(lm[tipIdx], wrist);
  const pipToWrist = dist2D(lm[pipIdx], wrist);
  const tipToPalm = dist2D(lm[tipIdx], palmCenter) / palmSize;
  return tipToWrist <= pipToWrist * 1.12 || tipToPalm < 0.95;
}

function classifySingleHand(lm) {
  if (!lm || lm.length < 21) return 'NEUTRAL';

  const palmSize = Math.max(dist2D(lm[0], lm[9]), 1e-5);
  const pinchDist = dist2D(lm[4], lm[8]) / palmSize;
  const thumbExtDist = dist2D(lm[4], lm[5]) / palmSize;

  const indexExt = isFingerExtended(lm, 8, 6, 5, palmSize);
  const middleExt = isFingerExtended(lm, 12, 10, 9, palmSize);
  const ringExt = isFingerExtended(lm, 16, 14, 13, palmSize);
  const pinkyExt = isFingerExtended(lm, 20, 18, 17, palmSize);

  const indexCurled = isFingerCurled(lm, 8, 6, palmSize);
  const middleCurled = isFingerCurled(lm, 12, 10, palmSize);
  const ringCurled = isFingerCurled(lm, 16, 14, palmSize);
  const pinkyCurled = isFingerCurled(lm, 20, 18, palmSize);

  const curledCount =
    (indexCurled ? 1 : 0) +
    (middleCurled ? 1 : 0) +
    (ringCurled ? 1 : 0) +
    (pinkyCurled ? 1 : 0);

  const otherCurledCount =
    (middleCurled ? 1 : 0) + (ringCurled ? 1 : 0) + (pinkyCurled ? 1 : 0);

  // Double Pinch: đầu ngón cái & trỏ chụm gần, phân biệt với nắm đấm
  if (pinchDist < 0.42 && otherCurledCount < 3) {
    return 'PINCH';
  }

  // Fist: tối thiểu 3/4 ngón gập và ngón trỏ gập
  if (indexCurled && curledCount >= 3) {
    return 'FIST';
  }

  // Open Palm: 4 ngón duỗi + ngón cái mở + không chụm
  if (
    indexExt &&
    middleExt &&
    ringExt &&
    pinkyExt &&
    thumbExtDist > 0.45 &&
    pinchDist >= 0.42
  ) {
    return 'OPEN_PALM';
  }

  return 'NEUTRAL';
}

function getRawTwoHandGesture(landmarksList, handStates) {
  if (landmarksList.length !== 2) return 'NONE';

  const [stateA, stateB] = handStates;
  if (stateA === 'PINCH' && stateB === 'PINCH') {
    return 'DOUBLE_PINCH';
  }

  if (stateA === 'FIST' && stateB === 'FIST') {
    const palmA = Math.max(dist2D(landmarksList[0][0], landmarksList[0][9]), 1e-5);
    const palmB = Math.max(dist2D(landmarksList[1][0], landmarksList[1][9]), 1e-5);
    const avgPalm = (palmA + palmB) * 0.5;
    const handsGap = dist2D(landmarksList[0][9], landmarksList[1][9]);

    if (handsGap <= avgPalm * 4.2) {
      return 'DOUBLE_FIST';
    }
  }

  if (stateA === 'OPEN_PALM' && stateB === 'OPEN_PALM') {
    return 'DOUBLE_OPEN_PALM';
  }

  return 'NONE';
}

export function createGestureClassifier() {
  let candidateGesture = 'NONE';
  let candidateSince = 0;
  let activeGesture = 'NONE';
  let lastMatchedActiveAt = 0;

  return {
    reset() {
      candidateGesture = 'NONE';
      candidateSince = 0;
      activeGesture = 'NONE';
      lastMatchedActiveAt = 0;
    },

    update(landmarksList, nowMs) {
      const safeList = Array.isArray(landmarksList) ? landmarksList : [];
      const handStates = safeList.map(classifySingleHand);
      const rawGesture = getRawTwoHandGesture(safeList, handStates);

      let holdProgress = 0;
      let chargeProgress = 0;

      if (rawGesture !== 'NONE') {
        if (candidateGesture !== rawGesture) {
          candidateGesture = rawGesture;
          candidateSince = nowMs;
        }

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
        candidateGesture = 'NONE';
        candidateSince = nowMs;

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
        handsDetected: safeList.length,
        handStates
      };
    }
  };
}
