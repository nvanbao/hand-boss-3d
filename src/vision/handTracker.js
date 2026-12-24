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
let lastWorld = [];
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
  lastWorld = [];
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
    return { landmarks: lastLandmarks, world:lastWorld, latencyMs };
  }

  if (videoEl.currentTime === lastVideoTime) {
    return { landmarks: lastLandmarks, world:lastWorld, latencyMs };
  }

  lastVideoTime = videoEl.currentTime;
  const t0 = performance.now();
  const result = handLandmarker.detectForVideo(videoEl, timestampMs);
  const elapsed = performance.now() - t0;
  latencyMs = latencyMs === 0 ? elapsed : latencyMs * 0.8 + elapsed * 0.2;
  lastLandmarks = result?.landmarks || [];
  lastWorld = result?.worldLandmarks || [];
  return { landmarks: lastLandmarks, world:lastWorld, latencyMs };
}

export function clearHandOverlay(canvasEl) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  }
  lastLandmarks = [];
  lastWorld = [];
  lastVideoTime = -1;
  latencyMs = 0;
}

/**
 * Vẽ khung xương phát sáng tốc độ cao (2-pass stroke, không dùng shadowBlur gây tụt FPS).
 */
export function drawHandSkeleton(canvasEl, videoEl, landmarksList, activeGesture, attackIndex) {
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

  const attack = GESTURE_COLORS[activeGesture] || GESTURE_COLORS.NONE;
  const coreWidth = Math.max(1.8, w * 0.0045);
  const radius = Math.max(2.6, w * 0.0068);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  landmarksList.forEach((hand,index) => {
    const palette = index===attackIndex ? attack : GESTURE_COLORS.NONE;
    ctx.strokeStyle = palette.line;
    ctx.globalAlpha = .88;
    ctx.lineWidth = coreWidth;
    ctx.beginPath();
    for (const conn of handConnections) {
      const a = hand[conn.start], b = hand[conn.end];
      if (!a || !b) continue;
      ctx.moveTo(a.x*w,a.y*h);
      ctx.lineTo(b.x*w,b.y*h);
    }
    ctx.stroke();
    ctx.fillStyle = palette.joint;
    ctx.beginPath();
    for (const pt of hand) {
      ctx.moveTo(pt.x*w+radius,pt.y*h);
      ctx.arc(pt.x*w,pt.y*h,radius,0,Math.PI*2);
    }
    ctx.fill();
  });
  ctx.restore();
}
