import { startCamera, stopCamera, subscribeVideoFrames } from './cameraFeed.js';
import { initHandTracker, detectHands, closeHandTracker, drawHandSkeleton, clearHandOverlay } from './handTracker.js';
import { createHandControls } from './handControls.js';
import { drawHandEnergyAR } from './handEnergyAR.js';

export function createCameraSession({ videoEl, overlayCanvasEl, hud, intro, isClashing, preferCPU, onFailure, swapped, paused }) {
  const controls = createHandControls();
  let controller = null;
  let unsubscribe = null;
  let timeout = null;
  let lastFrame = 0;
  let active = false;
  let latency = 0;
  document.addEventListener('visibilitychange', () => {
    if (active) lastFrame = performance.now();
  });


  function stop(message = '') {
    clearTimeout(timeout);
    controller?.abort();
    controller = null;
    active = false;
    unsubscribe?.();
    unsubscribe = null;
    stopCamera(videoEl);
    clearHandOverlay(overlayCanvasEl);
    controls.reset();
    latency = 0;
    intro.setCameraReady(false);
    intro.setError(message);
    if (message) onFailure?.(message);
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
        if (paused()) {
          lastFrame = now;
          return;
        }
        try {
          const { landmarks, world, latencyMs } = detectHands(videoEl, now);
          const { vision,slash,spatial,seal } = controls.update(landmarks,now,swapped(),world);
          lastFrame = now;
          latency = latencyMs;
          drawHandSkeleton(overlayCanvasEl, videoEl, landmarks, vision.activeGesture, vision.attackIndex);
          drawHandEnergyAR(overlayCanvasEl, landmarks, vision, slash, now, isClashing(), spatial, seal);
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
    reset: () => controls.reset(true),
    recenter: () => controls.reset(false),
    get active() { return active; },
    get loading() { return Boolean(controller) && !active; },
    read(now) {
      if (active && now-lastFrame > 4000 && !document.hidden) {
        stop('Camera đã ngừng gửi hình. Hãy bật lại camera.');
      }
      return { ...controls.read(now), latencyMs:latency };
    }
  };
}
