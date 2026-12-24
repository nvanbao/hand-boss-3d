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
let handConnections = [];
let activeDelegate = null;
let lastVideoTime = -1;
let lastLandmarks = [];
let latencyMs = 0;

/**
 * Dùng CPU khi cần dành GPU cho đồ họa. Chỉ tải model khi mở camera.
 */
export async function initHandTracker(signal, preferCPU = false) {
  if (handLandmarker) {
    return { delegate: activeDelegate };
  }

  const [{ FilesetResolver, HandLandmarker }, model] = await Promise.all([
    import('@mediapipe/tasks-vision'),
    fetch(HAND_MODEL_URL, { signal, cache: 'force-cache' }).then(response => {
      if (!response.ok) throw new Error('Không tải được mô hình bàn tay.');
      return response.arrayBuffer();
    })
  ]);
  if (signal.aborted) throw signal.reason;
  handConnections = HandLandmarker.HAND_CONNECTIONS ?? [];
  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

  const createWithDelegate = async (delegate) => {
    return HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetBuffer: new Uint8Array(model),
        delegate
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.45
    });
  };

  const delegates = preferCPU ? ['CPU'] : ['GPU', 'CPU'];
  for (const delegate of delegates) {
    if (signal.aborted) throw signal.reason;
    try {
      const tracker = await createWithDelegate(delegate);
      if (signal.aborted) {
        tracker.close();
        throw signal.reason;
      }
      handLandmarker = tracker;
      activeDelegate = delegate;
      break;
    } catch (error) {
      if (signal.aborted || delegate === 'CPU') throw error;
      console.warn('Chuyển nhận diện tay sang CPU', error);
    }
  }

  lastVideoTime = -1;
  lastLandmarks = [];
  latencyMs = 0;
  return { delegate: activeDelegate };
}

export function closeHandTracker() {
  const tracker = handLandmarker;
  handLandmarker = null;
  activeDelegate = null;
  tracker?.close();
}

/**
 * Nhận diện tối đa 2 bàn tay từ frame video mới và đo thời gian chạy detectForVideo (ms).
 */
export function detectHands(videoEl, timestampMs) {
  if (
    !handLandmarker ||
    !videoEl ||
    videoEl.readyState < 2 ||
    videoEl.videoWidth === 0 ||
    videoEl.videoHeight === 0
  ) {
    return { landmarks: lastLandmarks, latencyMs };
  }

  if (videoEl.currentTime === lastVideoTime) {
    return { landmarks: lastLandmarks, latencyMs };
  }

  lastVideoTime = videoEl.currentTime;
  const t0 = performance.now();
  const result = handLandmarker.detectForVideo(videoEl, timestampMs);
  const elapsed = performance.now() - t0;
  latencyMs = latencyMs === 0 ? elapsed : latencyMs * 0.8 + elapsed * 0.2;
  lastLandmarks = result?.landmarks || [];
  return { landmarks: lastLandmarks, latencyMs };
}

export function clearHandOverlay(canvasEl) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  }
  lastLandmarks = [];
  lastVideoTime = -1;
  latencyMs = 0;
}

/**
 * Vẽ khung xương phát sáng tốc độ cao (2-pass stroke, không dùng shadowBlur gây tụt FPS).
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
  const coreWidth = Math.max(1.8, w * 0.0045);
  const radius = Math.max(2.6, w * 0.0068);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: hào quang mờ (rẻ hơn shadowBlur rất nhiều trên GPU/CPU)
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = coreWidth * 2.6;
  ctx.strokeStyle = palette.line;
  ctx.beginPath();
  for (const landmarks of landmarksList) {
    for (const conn of handConnections) {
      const start = landmarks[conn.start];
      const end = landmarks[conn.end];
      if (!start || !end) continue;
      ctx.moveTo(start.x * w, start.y * h);
      ctx.lineTo(end.x * w, end.y * h);
    }
  }
  ctx.stroke();

  // Pass 2: đường xương sắc nét
  ctx.globalAlpha = 1;
  ctx.lineWidth = coreWidth;
  ctx.stroke();

  // Vẽ các khớp tay
  ctx.fillStyle = palette.joint;
  ctx.beginPath();
  for (const landmarks of landmarksList) {
    for (const pt of landmarks) {
      const x = pt.x * w;
      const y = pt.y * h;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
  }
  ctx.fill();

  ctx.restore();
}
