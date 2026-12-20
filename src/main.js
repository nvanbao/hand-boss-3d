import './styles/base.css';
import './styles/layout.css';
import './styles/hud.css';
import './styles/battle.css';

import { createGameLoop } from './core/gameLoop.js';
import { createCombatSystem } from './core/combatSystem.js';
import { createProgressionSystem } from './core/progressionSystem.js';
import { createArenaSetup } from './scene3d/arenaSetup.js';
import { createPlayerRig } from './scene3d/playerRig.js';
import { createBossRig } from './scene3d/bossRig.js';
import { createBossAI } from './scene3d/bossAI.js';
import { createVFXSystem } from './scene3d/vfxSystem.js';
import {
  startCamera,
  stopCamera,
  subscribeVideoFrames
} from './vision/cameraFeed.js';
import {
  initHandTracker,
  detectHands,
  drawHandSkeleton,
  clearHandOverlay
} from './vision/handTracker.js';
import { createGestureClassifier } from './vision/gestureClassifier.js';
import { createBattleHUD } from './ui/battleHUD.js';
import { createSkillLoadoutPanel } from './ui/skillLoadoutPanel.js';

function mountApp() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <main class="app-shell">
      <section class="camera-panel" aria-label="Camera nhận diện bàn tay">
        <video class="camera-video" playsinline muted autoplay></video>
        <canvas class="camera-overlay"></canvas>
      </section>
      <section class="arena-panel" aria-label="Sàn đấu Boss 3D"></section>
    </main>
  `;

  const cameraPanelEl = root.querySelector('.camera-panel');
  const videoEl = root.querySelector('.camera-video');
  const overlayCanvasEl = root.querySelector('.camera-overlay');
  const arenaPanelEl = root.querySelector('.arena-panel');

  const loop = createGameLoop();
  const progression = createProgressionSystem();
  const arena = createArenaSetup(arenaPanelEl);
  const playerRig = createPlayerRig(arena.scene);
  const bossRig = createBossRig(arena.scene);
  const vfx = createVFXSystem(arena.scene);
  const classifier = createGestureClassifier();

  let cameraActive = false;
  let cameraLoading = false;
  let unsubscribeFrames = null;
  let visionLatencyMs = 0;
  let visionState = classifier.update([], 0);
  let bossAI = null;
  let combat = null;

  const armoryPanel = createSkillLoadoutPanel(arenaPanelEl, progression);

  const hud = createBattleHUD({
    cameraPanelEl,
    arenaPanelEl,
    onToggleCamera: handleToggleCamera,
    onOpenArmory: () => armoryPanel.open(),
    onRestart: () => combat?.restart()
  });

  // Tạo combat & bossAI sau khi có hud
  const combatHandlersRef = {};
  bossAI = createBossAI({
    onTelegraphStart: (d) => combatHandlersRef.onTelegraphStart?.(d),
    onTelegraphTick: (p) => combatHandlersRef.onTelegraphTick?.(p),
    onAttackStart: (d) => combatHandlersRef.onAttackStart?.(d),
    onAttackImpact: (dmg) => combatHandlersRef.onAttackImpact?.(dmg),
    onParried: (dmg) => combatHandlersRef.onParried?.(dmg)
  });

  combat = createCombatSystem({
    playerRig,
    bossRig,
    bossAI,
    vfx,
    cameraFX: arena.cameraFX,
    environment: arena.environment,
    progression,
    hud
  });
  Object.assign(combatHandlersRef, combat.handlers);

  async function handleToggleCamera() {
    if (cameraLoading) return;

    if (cameraActive) {
      cameraActive = false;
      if (unsubscribeFrames) {
        unsubscribeFrames();
        unsubscribeFrames = null;
      }
      visionLatencyMs = 0;
      stopCamera(videoEl);
      clearHandOverlay(overlayCanvasEl);
      classifier.reset();
      hud.setCameraState({ state: 'idle', message: 'Đã tắt Camera' });
      return;
    }

    cameraLoading = true;
    hud.setCameraState({
      state: 'loading',
      message: 'Đang mở Camera...'
    });

    try {
      const size = await startCamera(videoEl);
      const { delegate } = await initHandTracker();
      cameraActive = true;
      unsubscribeFrames = subscribeVideoFrames(videoEl, (frameNow) => {
        if (!cameraActive) return;
        const { landmarks, latencyMs } = detectHands(videoEl, frameNow);
        visionLatencyMs = latencyMs;
        visionState = classifier.update(landmarks, frameNow);
        drawHandSkeleton(
          overlayCanvasEl,
          videoEl,
          landmarks,
          visionState.activeGesture
        );
      });
      hud.setCameraState({
        state: 'live',
        delegate,
        message: `${size.width}x${size.height} • ${delegate}`
      });
    } catch (error) {
      if (unsubscribeFrames) {
        unsubscribeFrames();
        unsubscribeFrames = null;
      }
      visionLatencyMs = 0;
      stopCamera(videoEl);
      clearHandOverlay(overlayCanvasEl);
      hud.setCameraState({
        state: 'error',
        message: error?.message || 'Lỗi Camera / MediaPipe'
      });
    } finally {
      cameraLoading = false;
    }
  }

  combat.start();

  loop.onTick(({ dt, now, fps }) => {
    if (!cameraActive) {
      visionState = classifier.update([], now);
    }

    hud.setCameraGestureBorder(visionState.activeGesture);
    const combatHudState = combat.update(dt, visionState);

    arena.update(dt);
    arena.render();

    hud.update({
      combat: combatHudState,
      fps: Math.round(fps),
      visionLatencyMs
    });
  });

  loop.start();
}

mountApp();
