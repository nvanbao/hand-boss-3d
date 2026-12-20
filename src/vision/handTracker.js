import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const GESTURE_COLORS = {
  NONE: { line: '#38bdf8', joint: '#eef6ff' },
  DOUBLE_PINCH: { line: '#22d3ee', joint: '#cffafe' },
  DOUBLE_FIST: { line: '#fbbf24', joint: '#fef3c7' },
  DOUBLE_OPEN_PALM: { line: '#e879f9', joint: '#fae8ff' }
};

let handLandmarker = null;
let activeDelegate = null;
let lastVideoTime = -1;
let lastLandmarks = [];

/**
 * Khởi tạo MediaPipe HandLandmarker (2 bàn tay, ưu tiên GPU delegate, fallback CPU).
 */
export async function initHandTracker() {
  if (handLandmarker) {
    return { delegate: activeDelegate };
  }

  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

  const createWithDelegate = async (delegate) => {
    return HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: HAND_MODEL_URL,
        delegate
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
  };

  try {
    handLandmarker = await createWithDelegate('GPU');
    activeDelegate = 'GPU';
  } catch (gpuError) {
    console.warn('GPU delegate unavailable, falling back to CPU:', gpuError);
    handLandmarker = await createWithDelegate('CPU');
    activeDelegate = 'CPU';
  }

  lastVideoTime = -1;
  lastLandmarks = [];
  return { delegate: activeDelegate };
}

/**
 * Nhận diện tối đa 2 bàn tay từ frame video hiện tại (bỏ qua frame trùng).
 */
export function detectHands(videoEl, timestampMs) {
  if (
    !handLandmarker ||
    !videoEl ||
    videoEl.readyState < 2 ||
    videoEl.videoWidth === 0 ||
    videoEl.videoHeight === 0
  ) {
    return lastLandmarks;
  }

  if (videoEl.currentTime === lastVideoTime) {
    return lastLandmarks;
  }

  lastVideoTime = videoEl.currentTime;
  const result = handLandmarker.detectForVideo(videoEl, timestampMs);
  lastLandmarks = result?.landmarks || [];
  return lastLandmarks;
}

export function clearHandOverlay(canvasEl) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  }
  lastLandmarks = [];
  lastVideoTime = -1;
}

/**
 * Vẽ khung xương phát sáng cho tối đa 2 bàn tay khớp 1:1 với video lật gương.
 */
export function drawHandSkeleton(canvasEl, videoEl, landmarksList, activeGesture) {
  if (!canvasEl || !videoEl || !videoEl.videoWidth || !videoEl.videoHeight) {
    return;
  }

  if (
    canvasEl.width !== videoEl.videoWidth ||
    canvasEl.height !== videoEl.videoHeight
  ) {
    canvasEl.width = videoEl.videoWidth;
    canvasEl.height = videoEl.videoHeight;
  }

  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;

  const w = canvasEl.width;
  const h = canvasEl.height;
  ctx.clearRect(0, 0, w, h);

  if (!Array.isArray(landmarksList) || landmarksList.length === 0) {
    return;
  }

  const palette = GESTURE_COLORS[activeGesture] || GESTURE_COLORS.NONE;
  const connections = HandLandmarker.HAND_CONNECTIONS;

  ctx.save();
  ctx.lineWidth = Math.max(2, Math.round(w * 0.0045));
  ctx.lineCap = 'round';
  ctx.strokeStyle = palette.line;
  ctx.shadowColor = palette.line;
  ctx.shadowBlur = Math.max(6, Math.round(w * 0.015));

  for (const landmarks of landmarksList) {
    ctx.beginPath();
    for (const conn of connections) {
      const start = landmarks[conn.start];
      const end = landmarks[conn.end];
      if (!start || !end) continue;
      ctx.moveTo(start.x * w, start.y * h);
      ctx.lineTo(end.x * w, end.y * h);
    }
    ctx.stroke();

    ctx.fillStyle = palette.joint;
    const radius = Math.max(3, Math.round(w * 0.0065));
    for (const pt of landmarks) {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
