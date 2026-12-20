import './styles/base.css';
import './styles/layout.css';
import './styles/hud.css';
import './styles/overlays.css';

import * as THREE from 'three';
import { createGameLoop } from './core/gameLoop.js';
import { createStateManager } from './core/stateManager.js';
import { ensureAudioContext, toggleAudioMute } from './audio/audioEngine.js';
import { startAmbient, stopAmbient } from './audio/ambientSound.js';
import {
  playAttack,
  playGuard,
  playParry,
  playUltimateCharge,
  playUltimateBeam,
  playTelegraph,
  playHit,
  playVictory,
  playDefeat
} from './audio/skillSFX.js';
import { createArenaSetup } from './scene3d/arenaSetup.js';
import { createStickmanRig } from './scene3d/stickmanRig.js';
import { createBossAI } from './scene3d/bossAI.js';
import { createCombatVFX } from './scene3d/combatVFX.js';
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
import { createLandingIntro } from './ui/landingIntro.js';
import { createMicroTutorial } from './ui/microTutorial.js';
import { createBattleHUD } from './ui/battleHUD.js';
import { createResultCard } from './ui/resultCard.js';

const ATTACK_COOLDOWN_SEC = 0.5;
const ULTIMATE_COOLDOWN_SEC = 8.5;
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

  // Core
  const loop = createGameLoop();
  const stateManager = createStateManager();
  const classifier = createGestureClassifier();

  // 3D Arena & Entities
  const arena = createArenaSetup(arenaPanelEl);
  const vfx = createCombatVFX(arena.scene);

  const playerRig = createStickmanRig(arena.scene, {
    color: 0x22d3ee,
    accentColor: 0xe0f2fe,
    scale: 1.0,
    position: new THREE.Vector3(-1.35, 0, 2.2),
    facingY: 2.65
  });

  const bossRig = createStickmanRig(arena.scene, {
    color: 0xe879f9,
    accentColor: 0xf43f5e,
    scale: 1.95,
    position: new THREE.Vector3(0.55, 0, -4.4),
    facingY: -0.25
  });

  // Combat timers
  let cameraActive = false;
  let cameraLoading = false;
  let unsubscribeFrames = null;
  let visionLatencyMs = 0;
  let attackCd = 0;
  let ultCd = 0;
  let guarding = false;
  let wasGuarding = false;
  let slowMoTimer = 0;
  let introTwoHandsTimer = 0;
  let ultCameraTimer = 0;
  let prevRawGesture = 'NONE';
  let lastBossPhase2 = false;

  // UI
  const battleHUD = createBattleHUD({
    cameraPanelEl,
    arenaPanelEl,
    onToggleMute: () => toggleAudioMute()
  });

  const landingIntro = createLandingIntro(arenaPanelEl, {
    onStartCamera: handleStartCamera
  });

  const microTutorial = createMicroTutorial(arenaPanelEl, {
    onComplete: () => stateManager.setState('BATTLE')
  });

  const resultCard = createResultCard(arenaPanelEl, {
    onPlayAgain: () => stateManager.setState('BATTLE')
  });

  function spawnWorldDamage(worldPos, text, variant) {
    const projected = arena.projectToScreen(worldPos);
    if (!projected.visible) return;
    battleHUD.spawnFloatingDamage(
      projected.xPct + (Math.random() - 0.5) * 4,
      projected.yPct - 4,
      text,
      variant
    );
  }

  function applyDamageToBoss(amount, variant = 'attack') {
    if (stateManager.getState() !== 'BATTLE') return;
    const stats = stateManager.getStats();
    const newHp = stateManager.damageBoss(amount);
    bossRig.flashHit();
    bossRig.setPose('hit', 0.2);

    const headAnchor = bossRig.getAnchor('head');
    spawnWorldDamage(headAnchor, `-${amount}`, variant);

    if (!lastBossPhase2 && newHp / stats.bossMaxHp < 0.5) {
      lastBossPhase2 = true;
      bossRig.setEmissiveColor(0xf43f5e);
      battleHUD.showBanner('BOSS CUỒNG NỘ!', 'telegraph', 1300);
    }

    if (newHp <= 0) {
      bossRig.setPose('defeat', 0);
      bossAI.stop();
      stopAmbient();
      playVictory();
      stateManager.finishBattle('PLAYER');
    }
  }

  function applyDamageToPlayer(rawAmount) {
    if (stateManager.getState() !== 'BATTLE') return;
    const blocked = guarding;
    const finalDamage = blocked ? Math.round(rawAmount * 0.3) : rawAmount;

    const newHp = stateManager.damagePlayer(finalDamage);
    playerRig.flashHit();
    if (!blocked) {
      playerRig.setPose('hit', 0.25);
      arena.triggerShake(0.38, 0.26);
    } else {
      arena.triggerShake(0.16, 0.14);
    }
    playHit();

    const anchor = playerRig.getAnchor('head');
    spawnWorldDamage(
      anchor,
      blocked ? `-${finalDamage} (ĐỠ)` : `-${finalDamage}`,
      'player-hit'
    );

    if (newHp <= 0) {
      playerRig.setPose('defeat', 0);
      bossAI.stop();
      stopAmbient();
      playDefeat();
      stateManager.finishBattle('BOSS');
    }
  }

  // Boss AI
  const bossAI = createBossAI({
    onTelegraphStart({ phase2 }) {
      bossRig.setPose('telegraph', phase2 ? 1.0 : 1.3);
      vfx.spawnBossTelegraph(bossRig.getAnchor('chest'));
      playTelegraph();
      battleHUD.showBanner('CẢNH BÁO! NẮM 2 TAY ĐỂ PARRY', 'telegraph', 950);
    },
    onStrikeStart() {
      bossRig.setPose('attack', 0.42);
      vfx.spawnBossStrike(bossRig.getAnchor('chest'), playerRig.getAnchor('chest'));
      if (guarding) {
        bossAI.attemptParry();
      }
    },
    onStrikeImpact(damage) {
      applyDamageToPlayer(damage);
    },
    onParried(reflectDamage) {
      const stats = stateManager.getStats();
      stats.parryCount += 1;
      stateManager.recordGesture(true);

      playParry();
      slowMoTimer = 0.26;
      arena.triggerHitStop(60);
      arena.triggerShake(0.45, 0.3);
      bossRig.setPose('stunned', 1.65);

      const shieldAnchor = playerRig.getAnchor('front');
      const bossChest = bossRig.getAnchor('chest');
      vfx.spawnParryBurst(shieldAnchor, bossChest);
      battleHUD.showBanner('⚡ PARRY CHUẨN!', 'parry', 1100);
      applyDamageToBoss(reflectDamage, 'parry');
    }
  });

  // State transitions
  stateManager.onChange((next) => {
    landingIntro.hide();
    microTutorial.hide();
    battleHUD.hide();
    resultCard.hide();

    if (next === 'INTRO') {
      arena.setCameraMode('INTRO');
      bossAI.stop();
      landingIntro.show();
    } else if (next === 'TUTORIAL') {
      arena.setCameraMode('BATTLE');
      bossAI.stop();
      microTutorial.show();
    } else if (next === 'BATTLE') {
      arena.setCameraMode('BATTLE');
      stateManager.resetBattle();
      attackCd = 0;
      ultCd = 0;
      guarding = false;
      wasGuarding = false;
      slowMoTimer = 0;
      ultCameraTimer = 0;
      lastBossPhase2 = false;
      playerRig.setPose('idle', 0);
      bossRig.setPose('idle', 0);
      bossRig.setEmissiveColor(0xe879f9);
      bossAI.start();
      battleHUD.show();
      startAmbient();
    } else if (next === 'RESULT') {
      arena.setCameraMode('RESULT');
      vfx.setShieldActive(false);
      bossAI.stop();
      resultCard.show(stateManager.getStats(), stateManager.computeRank());
    }
  });

  async function handleStartCamera() {
    if (cameraLoading || cameraActive) return;
    cameraLoading = true;
    ensureAudioContext();
    startAmbient();
    landingIntro.setLoading(true);
    landingIntro.setError('');

    try {
      const size = await startCamera(videoEl);
      const { delegate } = await initHandTracker();
      cameraActive = true;
      if (unsubscribeFrames) unsubscribeFrames();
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
      landingIntro.setCameraReady(true);
      battleHUD.setCameraState(true, `${size.width}x${size.height} • ${delegate}`);
    } catch (error) {
      if (unsubscribeFrames) {
        unsubscribeFrames();
        unsubscribeFrames = null;
      }
      visionLatencyMs = 0;
      stopCamera(videoEl);
      clearHandOverlay(overlayCanvasEl);
      landingIntro.setLoading(false);
      landingIntro.setError(error?.message || 'Không thể bật Camera');
    } finally {
      cameraLoading = false;
    }
  }

  function handleBattleGestures(visionState) {
    const active = visionState.activeGesture;
    const stats = stateManager.getStats();

    if (visionState.rawGesture !== prevRawGesture) {
      if (visionState.rawGesture !== 'NONE') {
        stateManager.recordGesture(true);
      } else if (prevRawGesture !== 'NONE' && active === 'NONE') {
        stateManager.recordGesture(false);
      }
      prevRawGesture = visionState.rawGesture;
    }

    // Skill 2: Guard / Parry
    guarding = active === 'DOUBLE_FIST';
    vfx.setShieldActive(guarding, playerRig.getAnchor('front'));
    if (guarding && !wasGuarding) {
      playGuard();
      playerRig.setPose('guard', 0.25);
      if (bossAI.isInParryWindow()) {
        bossAI.attemptParry();
      }
    }
    wasGuarding = guarding;

    // Skill 1: Attack (Double Pinch)
    if (active === 'DOUBLE_PINCH' && attackCd <= 0) {
      attackCd = ATTACK_COOLDOWN_SEC;
      stats.attackCount += 1;
      playAttack();
      playerRig.setPose('attack', 0.28);

      const from = playerRig.getAnchor('front');
      const to = bossRig.getAnchor('chest');
      vfx.spawnAttackBolt(from, to, () => {
        arena.triggerHitStop(40);
        arena.triggerShake(0.18, 0.14);
        playHit();
        applyDamageToBoss(45, 'attack');
      });
    }

    // Skill 3: Ultimate Laser (Double Open Palm)
    if (active === 'DOUBLE_OPEN_PALM' && ultCd <= 0) {
      ultCd = ULTIMATE_COOLDOWN_SEC;
      stats.ultimateCount += 1;
      ultCameraTimer = 0.9;
      arena.setCameraMode('ULTIMATE');
      playUltimateCharge();
      playUltimateBeam();
      playerRig.setPose('ultimate', 0.72);
      battleHUD.showBanner('ULTIMATE LASER!', 'ultimate', 1000);

      vfx.spawnUltimateLaser(
        playerRig.getAnchor('front'),
        bossRig.getAnchor('chest')
      );
      arena.triggerHitStop(58);
      arena.triggerShake(0.58, 0.42);
      applyDamageToBoss(260, 'ultimate');
    }
  }

  let visionState = classifier.update([], 0);

  loop.onTick(({ dt, now, fps }) => {
    // 1. Vision chạy tách riêng trong subscribeVideoFrames; vòng lặp 60 FPS chỉ đọc trạng thái mới nhất
    if (!cameraActive) {
      visionState = classifier.update([], now);
    }

    battleHUD.setCameraGestureBorder(visionState.activeGesture);

    const appState = stateManager.getState();

    // 2. Xử lý logic theo trạng thái game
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
    } else if (appState === 'BATTLE') {
      attackCd = Math.max(0, attackCd - dt);
      ultCd = Math.max(0, ultCd - dt);
      if (ultCameraTimer > 0) {
        ultCameraTimer = Math.max(0, ultCameraTimer - dt);
        if (ultCameraTimer === 0) arena.setCameraMode('BATTLE');
      }
      handleBattleGestures(visionState);
    }

    // 3. Time scale (Slow-mo khi Parry + Hit-stop khi trúng đòn)
    let simDt = dt;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - dt);
      simDt = dt * 0.25;
    }

    const hitStopped = arena.consumeHitStop(dt);
    if (!hitStopped) {
      if (appState === 'BATTLE') {
        const stats = stateManager.getStats();
        bossAI.update(simDt, stats.bossHp / stats.bossMaxHp);
      }
      playerRig.update(simDt);
      bossRig.update(simDt);
      vfx.update(simDt);
    }

    arena.update(dt);
    battleHUD.update({
      stats: stateManager.getStats(),
      attackCd,
      ultCd,
      guarding,
      fps: Math.round(fps),
      visionLatencyMs,
      chargeProgress: visionState.chargeProgress
    });
  });

  loop.start();
}

mountApp();
