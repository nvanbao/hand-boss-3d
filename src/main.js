import './styles/base.css';
import './styles/layout.css';
import './styles/hud.css';
import './styles/battle.css';
import './styles/overlays.css';
import './pwa/register.js';

import { createGameLoop } from './core/gameLoop.js';
import { monitorPerformance } from './core/performanceMonitor.js';
import { enableBattleWakeLock } from './core/wakeLock.js';
import { createStateManager } from './core/stateManager.js';
import { createCombatSystem } from './core/combatSystem.js';
import { createProgressionSystem } from './core/progressionSystem.js';
import { createAIDirector } from './core/aiDirector.js';
import { ensureAudioContext, toggleAudioMute } from './audio/audioEngine.js';
import { startAmbient, stopAmbient } from './audio/ambientSound.js';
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
import { createSlashDetector } from './vision/slashDetector.js';
import { createSpatialTracker } from './vision/spatialTracker.js';
import { drawHandEnergyAR } from './vision/handEnergyAR.js';
import { createLandingIntro } from './ui/landingIntro.js';
import { createMicroTutorial } from './ui/microTutorial.js';
import { createBattleHUD } from './ui/battleHUD.js';
import { createARReticleHUD } from './ui/arReticleHUD.js';
import { createSkillLoadoutPanel } from './ui/skillLoadoutPanel.js';

const INTRO_HOLD_READY_SEC = 0.5;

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
  const stateManager = createStateManager('INTRO');
  const progression = createProgressionSystem();
  const arena = createArenaSetup(arenaPanelEl);
  monitorPerformance(loop, arena.reduceQuality);
  enableBattleWakeLock(stateManager);
  const playerRig = createPlayerRig(arena.scene);
  const bossRig = createBossRig(arena.scene);
  const vfx = createVFXSystem(arena.scene);
  const classifier = createGestureClassifier();
  const slashDetector = createSlashDetector();
  const spatialTracker = createSpatialTracker();

  let cameraActive = false;
  let cameraLoading = false;
  let unsubscribeFrames = null;
  let visionLatencyMs = 0;
  let introTwoHandsTimer = 0;
  let visionState = classifier.update([], 0);
  let slashState = slashDetector.update([], 0);
  let spatialState = { x: 0, y: 0 };
  let bossAI = null;
  let combat = null;

  const armoryPanel = createSkillLoadoutPanel(arenaPanelEl, progression);
  const arReticle = createARReticleHUD(arenaPanelEl);
  const aiDirector = createAIDirector({
    onMessage: (text, variant) => arReticle.showMessage(text, variant),
    onShieldChange: (active) => bossRig.setAdaptiveShield(active)
  });

  const hud = createBattleHUD({
    cameraPanelEl,
    arenaPanelEl,
    onToggleCamera: handleToggleCamera,
    onToggleMute: () => toggleAudioMute(),
    onOpenArmory: () => armoryPanel.open(),
    onRestart: () => stateManager.setState('BATTLE')
  });

  const landingIntro = createLandingIntro(arenaPanelEl, {
    playerRig, bossRig, cameraFX: arena.cameraFX,
    onStartCamera: handleToggleCamera,
    onOpenArmory: () => armoryPanel.open()
  });

  const microTutorial = createMicroTutorial(arenaPanelEl, {
    onComplete: () => stateManager.setState('BATTLE')
  });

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
    hud,
    aiDirector,
    arReticle,
    onMatchEnd: () => {
      stopAmbient();
      stateManager.setState('RESULT');
    }
  });
  Object.assign(combatHandlersRef, combat.handlers);

  // Điều phối trạng thái: Boss CHỈ được đánh khi vào BATTLE
  stateManager.onChange((next) => {
    landingIntro.hide();
    microTutorial.hide();
    hud.hide();

    if (next === 'INTRO') {
      bossAI.stop();
      arena.cameraFX.setMode('INTRO');
      landingIntro.show();
    } else if (next === 'TUTORIAL') {
      bossAI.stop();
      arena.cameraFX.setMode('BATTLE');
      microTutorial.show();
    } else if (next === 'BATTLE') {
      hud.show();
      startAmbient();
      combat.start();
    } else if (next === 'RESULT') {
      bossAI.stop();
      arena.cameraFX.setMode('RESULT');
    }
  });

  async function handleToggleCamera() {
    if (cameraLoading) return;
    ensureAudioContext();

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
      slashDetector.reset();
      spatialTracker.reset();
      spatialState = { x: 0, y: 0 };
      landingIntro.setCameraReady(false);
      hud.setCameraState({ state: 'idle', message: 'Đã tắt Camera' });
      return;
    }

    cameraLoading = true;
    landingIntro.setLoading(true);
    landingIntro.setError('');
    hud.setCameraState({ state: 'loading', message: 'Đang mở Camera...' });
    startAmbient();

    try {
      const size = await startCamera(videoEl);
      const { delegate } = await initHandTracker();
      cameraActive = true;
      unsubscribeFrames = subscribeVideoFrames(videoEl, (frameNow) => {
        if (!cameraActive) return;
        const { landmarks, latencyMs } = detectHands(videoEl, frameNow);
        visionLatencyMs = latencyMs;
        visionState = classifier.update(landmarks, frameNow);
        slashState = slashDetector.update(landmarks, frameNow);
        spatialState = spatialTracker.update(landmarks, 0.033);
        drawHandSkeleton(
          overlayCanvasEl,
          videoEl,
          landmarks,
          visionState.activeGesture
        );
        drawHandEnergyAR(
          overlayCanvasEl,
          landmarks,
          visionState,
          slashState,
          frameNow,
          combat?.isClashing()
        );
      });
      landingIntro.setCameraReady(true);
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
      const msg = error?.message || 'Lỗi Camera / MediaPipe';
      landingIntro.setLoading(false);
      landingIntro.setError(msg);
      hud.setCameraState({ state: 'error', message: msg });
    } finally {
      cameraLoading = false;
    }
  }

  // Cho xem nhân vật trước khi mở camera. AI chỉ chạy trong trận.
  bossAI.stop();
  arena.cameraFX.setMode('INTRO');

  loop.onTick(({ dt, now, fps }) => {
    if (!cameraActive) {
      visionState = classifier.update([], now);
    }

    hud.setCameraGestureBorder(visionState.activeGesture);
    const appState = stateManager.getState();

    if (appState === 'INTRO' && cameraActive) {
      if (visionState.handsDetected >= 2) {
        introTwoHandsTimer = Math.min(
          INTRO_HOLD_READY_SEC,
          introTwoHandsTimer + dt
        );
      } else {
        introTwoHandsTimer = Math.max(0, introTwoHandsTimer - dt * 1.5);
      }
      landingIntro.setReadyProgress(introTwoHandsTimer / INTRO_HOLD_READY_SEC);
      if (introTwoHandsTimer >= INTRO_HOLD_READY_SEC) {
        introTwoHandsTimer = 0;
        stateManager.setState('TUTORIAL');
      }
    } else if (appState === 'TUTORIAL') {
      microTutorial.recordGesture(visionState.activeGesture);
    }

    const combatHudState = combat.update(dt, visionState, slashState, spatialState);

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
