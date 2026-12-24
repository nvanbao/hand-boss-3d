import { startCamera, stopCamera, subscribeVideoFrames } from './cameraFeed.js';
import { initHandTracker, detectHands, closeHandTracker, drawHandSkeleton, clearHandOverlay } from './handTracker.js';
import { createGestureClassifier } from './gestureClassifier.js';
import { createSlashDetector } from './slashDetector.js';
import { createSpatialTracker } from './spatialTracker.js';
import { drawHandEnergyAR } from './handEnergyAR.js';

export function createCameraSession({ videoEl, overlayCanvasEl, hud, intro, isClashing, preferCPU }) {
  const gestures = createGestureClassifier();
  const slashes = createSlashDetector();
  const spatialTracker = createSpatialTracker();
  let controller = null;
  let unsubscribe = null;
  let timeout = null;
  let lastFrame = 0;
  let active = false;
  let sample;
  document.addEventListener('visibilitychange', () => {
    if (active) lastFrame = performance.now();
  });

  function reset() {
    gestures.reset();
    slashes.reset();
    spatialTracker.reset();
    sample = {
      vision: gestures.update([], 0),
      slash: slashes.update([], 0),
      spatial: { x: 0, y: 0 },
      latencyMs: 0
    };
  }
  reset();

  function stop(message = '') {
    clearTimeout(timeout);
    controller?.abort();
    controller = null;
    active = false;
    unsubscribe?.();
    unsubscribe = null;
    stopCamera(videoEl);
    clearHandOverlay(overlayCanvasEl);
    reset();
    intro.setCameraReady(false);
    intro.setError(message);
    hud.setCameraState({ state: message ? 'error' : 'idle', message: message || 'Camera tắt' });
    try {
      closeHandTracker();
    } catch (error) {
      console.warn('Không thể giải phóng bộ nhận diện', error);
    }
  }

  function waitFor(ms, message) {
    clearTimeout(timeout);
    timeout = setTimeout(() => stop(message), ms);
  }

  async function toggle() {
    if (controller) return stop();
    controller = new AbortController();
    const { signal } = controller;
    let stage = 'camera';
    function status(message) {
      intro.setLoading(message);
      hud.setCameraState({ state: 'loading', message });
    }
    intro.setError('');
    status('Đang chờ quyền camera…');
    waitFor(20000, 'Chưa mở được camera. Kiểm tra quyền truy cập rồi thử lại.');
    try {
      const size = await startCamera(videoEl, signal);
      if (signal.aborted) return;
      stage = 'vision';
      status('Đang tải nhận diện tay…');
      hud.showCameraFeed();
      waitFor(30000, 'Tải nhận diện tay quá lâu. Kiểm tra mạng hoặc chơi không camera.');
      const { delegate } = await initHandTracker(signal, preferCPU());
      if (signal.aborted) return;
      status('Đang kiểm tra hình ảnh…');
      waitFor(8000, 'Camera chưa gửi được hình. Hãy thử lại.');
      lastFrame = performance.now();
      unsubscribe = subscribeVideoFrames(videoEl, now => {
        if (signal.aborted) return;
        try {
          const { landmarks, latencyMs } = detectHands(videoEl, now);
          const vision = gestures.update(landmarks, now);
          const slash = slashes.update(landmarks, now);
          const spatial = spatialTracker.update(landmarks, Math.min(.1, (now-lastFrame)/1000));
          lastFrame = now;
          sample = { vision, slash, spatial, latencyMs };
          drawHandSkeleton(overlayCanvasEl, videoEl, landmarks, vision.activeGesture);
          drawHandEnergyAR(overlayCanvasEl, landmarks, vision, slash, now, isClashing());
          if (!active) {
            clearTimeout(timeout);
            active = true;
            intro.setCameraReady(true);
            hud.setCameraState({ state:'live', delegate, message: `${size.width}×${size.height} • ${delegate}` });
          }
        } catch (error) {
          console.warn('Nhận diện tay bị gián đoạn', error);
          stop('Nhận diện tay bị gián đoạn. Thử lại hoặc chơi không camera.');
        }
      });
    } catch (error) {
      if (signal.aborted) return;
      console.warn('Không khởi động được camera', error);
      stop(stage === 'camera' ? error.message : 'Không tải được nhận diện tay. Kiểm tra mạng hoặc chơi không camera.');
    }
  }

  return {
    toggle, stop,
    get active() { return active; },
    get loading() { return Boolean(controller) && !active; },
    read(now) {
      if (active && now-lastFrame > 4000 && !document.hidden) {
        stop('Camera đã ngừng gửi hình. Hãy bật lại camera.');
      }
      return sample;
    }
  };
}
