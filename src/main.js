import './styles/base.css';
import './styles/layout.css';
import './styles/hud.css';
import './styles/battle.css';
import './styles/overlays.css';
import './styles/controls.css';
import './styles/finisher.css';
import './styles/genzUI.css';
import './styles/skillCutIn.css';
import './styles/awakening.css';
import './pwa/register.js';

import { createGameLoop } from './core/gameLoop.js';
import { mountGraphicsSettings } from './ui/graphicsSettings.js';
import { enableBattleWakeLock } from './core/wakeLock.js';
import { createStateManager } from './core/stateManager.js';
import { createCombatSystem } from './core/combatSystem.js';
import { createHuntCampaign } from './core/huntCampaign.js';
import { createScoutRig } from './scene3d/scoutRig.js';
import { createProgressionSystem } from './core/progressionSystem.js';
import { createAIDirector } from './core/aiDirector.js';
import { ensureAudioContext, toggleAudioMute } from './audio/audioEngine.js';
import { startAmbient, stopAmbient } from './audio/ambientSound.js';
import { attachGlobalUISfx } from './audio/uiSFX.js';
import { createArenaSetup } from './scene3d/arenaSetup.js';
import { createPlayerRig } from './scene3d/playerRig.js';
import { createBossRig } from './scene3d/bossRig.js';
import { createBossAI } from './scene3d/bossAI.js';
import { createVFXSystem } from './scene3d/vfxSystem.js';
import { createCameraSession } from './vision/cameraSession.js';
import { createManualControls } from './ui/manualControls.js';
import { createKeyBindings } from './core/keyBindings.js';
import { createControlSettings } from './ui/controlSettings.js';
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
  enableBattleWakeLock(stateManager);
  const playerRig = createPlayerRig(arena.scene);
  const bossRig = createBossRig(arena.scene);
  const vfx = createVFXSystem(arena.scene,arena.environment.lighting);
  const campaign = createHuntCampaign();
  const scout = createScoutRig(arena.scene);
  let introTwoHandsTimer = 0;
  let lastPreview = 0;
  let lastHud = 0;
  let bossAI = null;
  let combat = null;

  const armoryPanel = createSkillLoadoutPanel(arenaPanelEl, progression);
  const arReticle = createARReticleHUD(arenaPanelEl);
  const aiDirector = createAIDirector({
    onMessage: (text, variant) => arReticle.showMessage(text, variant),
    onShieldChange: (active) => bossRig.setAdaptiveShield(active)
  });

  const bindings = createKeyBindings();
  const hud = createBattleHUD({
    cameraPanelEl,
    arenaPanelEl,
    bindings, campaign, progression, onSettings: showSettings, onExit: exitBattle,
    onToggleMute: () => toggleAudioMute(),
    onOpenArmory: () => armoryPanel.open(),
    onRecenter: () => camera.recenter(),
    onRestart(advance) {
      if (advance) campaign.select(campaign.index + 1);
      if (stateManager.getState() === 'BATTLE') {
        hud.show();
        startAmbient();
        combat.start();
      } else {
        stateManager.setState('BATTLE');
      }
    }
  });
  const settings = createControlSettings(arenaPanelEl,bindings,refreshControls,exitBattle,
    () => camera.recenter(), ({ beatHud }) => hud.setBeatHudVisible(beatHud));
  const graphics=mountGraphicsSettings(arenaPanelEl,loop,arena,vfx);
  attachGlobalUISfx(root);

  const landingIntro = createLandingIntro(arenaPanelEl, {
    playerRig, bossRig, campaign, progression, hud, graphics, spirits:vfx.spirits, environment:arena.environment, cameraFX: arena.cameraFX,
    onSettings: showSettings,
    onStartCamera: handleToggleCamera,
    onQuickPlay() {
      camera.stop();
      stateManager.setState('BATTLE');
      if (!campaign.stage.count) hud.showBanner('Kéo cần hoặc dùng phím · '+bindings.name('DASH')+' lướt né', 'parry', 1800);
    },
    onOpenArmory: () => armoryPanel.open()
  });

  const microTutorial = createMicroTutorial(arenaPanelEl, {
    onComplete: () => stateManager.setState('BATTLE')
  });
  const manual = createManualControls(arenaPanelEl,stateManager,bindings,
    () => !camera.active && !settings.open);
  const camera = createCameraSession({
    videoEl, overlayCanvasEl, hud, intro: landingIntro,
    isClashing: () => combat?.isClashing(),
    preferCPU: () => graphics.reduced,
    swapped: () => bindings.swapped,
    paused: () => settings.open,
    onFailure(message) {
      if (stateManager.getState() === 'TUTORIAL') stateManager.setState('INTRO');
      if (stateManager.getState() === 'BATTLE') {
        refreshControls();
        hud.showBanner(message+' · Dùng phím hoặc cảm ứng','telegraph',3700);
      }
    }
  });

  function showSettings() {
    manual.reset();
    settings.show(stateManager.getState() === 'BATTLE',camera.active);
  }
  function refreshControls() {
    landingIntro.setRoles(bindings.swapped);
    hud.configure(camera.active);
    camera.reset();
  }
  function exitBattle() {
    stopAmbient();
    camera.stop();
    combat.leave();
    stateManager.setState('INTRO');
  }
  refreshControls();

  const combatHandlersRef = {};
  bossAI = createBossAI({
    onTelegraphStart: attack => combatHandlersRef.onTelegraphStart(attack),
    onTelegraphTick: progress => combatHandlersRef.onTelegraphTick(progress),
    onAttackStart: attack => combatHandlersRef.onAttackStart(attack),
    onAttackImpact: attack => combatHandlersRef.onAttackImpact(attack),
    onParried: () => combatHandlersRef.onParried()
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
    arReticle, campaign, scout,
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
      microTutorial.show(bindings.swapped);
    } else if (next === 'BATTLE') {
      refreshControls();
      hud.show();
      startAmbient();
      combat.start();
    } else if (next === 'RESULT') {
      bossAI.stop();
      arena.cameraFX.setMode('RESULT');
    }
  });

  function handleToggleCamera() {
    introTwoHandsTimer = 0;
    camera.toggle();
    ensureAudioContext();
  }

  // Cho xem nhân vật trước khi mở camera. AI chỉ chạy trong trận.
  bossAI.stop();
  arena.cameraFX.setMode('INTRO');

  loop.onTick(({ dt, now, fps }) => {
    if (settings.open) return;
    const appState = stateManager.getState();
    if (appState === 'INTRO' && !camera.active) {
      // Save GPU time for model loading. Only animate the visible preview.
      if (lastPreview && now-lastPreview < (camera.loading ? 95 : 32)) return;
      const elapsed = lastPreview ? Math.min(.1, (now-lastPreview)/1000) : dt;
      lastPreview = now;
      landingIntro.update(elapsed);
      if (playerRig.group.visible) playerRig.update(elapsed);
      if (bossRig.group.visible) bossRig.update(elapsed);
      arena.update(elapsed);
      arena.render();
      return;
    }
    const { vision, slash, spatial, seal, latencyMs } = manual.read(camera.read(now));
    hud.setCameraGestureBorder(vision.activeGesture);
    if (appState === 'INTRO' && camera.active) {
      if (vision.handsDetected >= 2 && vision.centerReady) {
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
      microTutorial.recordGesture(vision.activeGesture);
    }

    // Drain camera/manual events above, but freeze the entire battle clock
    // (AI, projectiles, cooldowns and form duration) while Susanoo covers it.
    if (hud.awakening.paused) return;
    const combatHudState = combat.update(dt, vision, slash, spatial, seal);

    arena.update(dt);
    arena.render();

    if (now - lastHud >= 50) {
      lastHud = now;
      hud.update({ combat: combatHudState, vision, fps: Math.round(fps), visionLatencyMs: latencyMs });
    }
  });

  loop.start();
}

mountApp();
