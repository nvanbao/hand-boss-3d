import './styles/base.css';
import './styles/layout.css';
import './styles/hud.css';

import { createGameLoop } from './core/gameLoop.js';
import { createArenaSetup } from './scene3d/arenaSetup.js';
import { startCamera, stopCamera, isCameraReady } from './vision/cameraFeed.js';
import {
  initHandTracker,
  detectHands,
  drawHandSkeleton,
  clearHandOverlay
} from './vision/handTracker.js';
import { createGestureClassifier } from './vision/gestureClassifier.js';
import { createGestureStatusHUD } from './ui/gestureStatusHUD.js';

function mountApp() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <main class="app-shell">
      <section class="camera-panel" aria-label="Camera nhận diện bàn tay">
        <video class="camera-video" playsinline muted autoplay></video>
        <canvas class="camera-overlay"></canvas>
      </section>
      <section class="arena-panel" aria-label="Khung Canvas 3D tạm"></section>
    </main>
  `;

  const cameraPanelEl = root.querySelector('.camera-panel');
  const videoEl = root.querySelector('.camera-video');
  const overlayCanvasEl = root.querySelector('.camera-overlay');
  const arenaPanelEl = root.querySelector('.arena-panel');

  const arena = createArenaSetup(arenaPanelEl);
  const classifier = createGestureClassifier();
  const loop = createGameLoop();

  let cameraActive = false;
  let isBusy = false;

  const hud = createGestureStatusHUD({
    cameraPanelEl,
    arenaPanelEl,
    onToggleCamera: handleToggleCamera
  });

  async function handleToggleCamera() {
    if (isBusy) return;

    if (cameraActive) {
      cameraActive = false;
      stopCamera(videoEl);
      clearHandOverlay(overlayCanvasEl);
      classifier.reset();
      hud.setCameraState({ state: 'idle', message: 'Đã tắt Camera' });
      return;
    }

    isBusy = true;
    hud.setCameraState({
      state: 'loading',
      message: 'Đang mở Camera & tải model MediaPipe...'
    });

    try {
      const size = await startCamera(videoEl);
      const { delegate } = await initHandTracker();
      cameraActive = true;
      hud.setCameraState({
        state: 'live',
        delegate,
        message: `Đang chạy (${size.width}x${size.height} • ${delegate})`
      });
    } catch (error) {
      cameraActive = false;
      stopCamera(videoEl);
      clearHandOverlay(overlayCanvasEl);
      hud.setCameraState({
        state: 'error',
        message: error?.message || 'Lỗi khởi tạo Camera / MediaPipe'
      });
    } finally {
      isBusy = false;
    }
  }

  let visionState = classifier.update([], 0);

  loop.onTick(({ dt, now, fps }) => {
    if (cameraActive && isCameraReady(videoEl)) {
      const landmarksList = detectHands(videoEl, now);
      visionState = classifier.update(landmarksList, now);
      drawHandSkeleton(
        overlayCanvasEl,
        videoEl,
        landmarksList,
        visionState.activeGesture
      );
    } else {
      visionState = classifier.update([], now);
    }

    arena.update(dt, visionState.activeGesture);
    hud.update(visionState, Math.round(fps));
  });

  loop.start();
}

mountApp();
