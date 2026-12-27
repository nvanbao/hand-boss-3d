import { playTransformAwaken } from '../audio/uiSFX.js';
import { heraldry,sealIcon } from './bossHeraldry.js';
import '../styles/mobileBattle.css';
/**
 * Battle HUD Gen-Z AAA:
 * - Thanh máu Boss & Player kèm Trailing Ghost Damage Bar + Low-HP / Spirit Vignette
 * - DMC/ZZZ Style Rank Meter (D->SSS), Anime Boss Intro Splash, Achievement Toasts
 * - Visual Rhythm Pulse (0.62s sweet spot), 3D Holographic Tilt Result Card + 1-Click Poster Flex PNG
 */
import { DASH_COOLDOWN } from '../core/playerMovement.js';
import { createSealGuideHUD } from './sealGuideHUD.js';
import { createStyleMeter } from './styleMeter.js';
import { createBossIntroCard } from './bossIntroCard.js';
import { createAchievementToasts } from './achievementToasts.js';
import { createAwakeningArt } from './awakeningArt.js';
import { createSkillCutInFX } from './skillCutInFX.js';
import { exportFlexPoster } from './shareCardGenerator.js';

const GESTURE_CLASS_MAP = {
  NONE: '',
  DOUBLE_PINCH: 'gesture-attack',
  DOUBLE_FIST: 'gesture-guard',
  DOUBLE_OPEN_PALM: 'gesture-ultimate'
};

export function createBattleHUD({
  cameraPanelEl,
  arenaPanelEl,
  onSettings,
  onExit,
  bindings,
  campaign,
  progression,
  onToggleMute,
  onOpenArmory,
  onRecenter,
  onRestart
}) {
  // Badge trên khung Camera
  const camTopBar = document.createElement('div');
  camTopBar.className = 'camera-top-bar';
  camTopBar.innerHTML = `
    <span class="hud-pill"><span class="hud-dot" data-cam-dot></span><span data-cam-badge>OFFLINE</span></span>
    <span class="hud-pill" data-latency-pill>0 ms</span>
    <span class="hud-pill" data-fps-pill>0 FPS</span>
  `;
  cameraPanelEl.appendChild(camTopBar);

  const placeholder = document.createElement('div');
  placeholder.className = 'camera-placeholder';
  placeholder.textContent = 'Đang mở camera…';
  cameraPanelEl.appendChild(placeholder);
  const roles = document.createElement('div');
  roles.className = 'hand-roles';
  roles.innerHTML = '<span data-move-role>Di chuyển</span><span data-hit-role>Chiến đấu</span>';
  cameraPanelEl.appendChild(roles);
  const moveRole = roles.querySelector('[data-move-role]');
  const hitRole = roles.querySelector('[data-hit-role]');

  const flashEl = document.createElement('div');
  flashEl.className = 'screen-flash';
  arenaPanelEl.appendChild(flashEl);

  const styleMeter = createStyleMeter(arenaPanelEl);
  const bossIntro = createBossIntroCard(arenaPanelEl);
  const toasts = createAchievementToasts(arenaPanelEl);
  const cutInFX = createSkillCutInFX(arenaPanelEl);
  const awakening = createAwakeningArt(arenaPanelEl);

  const clashHud = document.createElement('div');
  clashHud.className = 'clash-hud hidden';
  clashHud.innerHTML = `
    <div class="clash-title"></div>
    <div class="clash-track">
      <div class="clash-fill-player" data-clash-fill></div>
    </div>
  `;
  arenaPanelEl.appendChild(clashHud);
  const clashFill = clashHud.querySelector('[data-clash-fill]');

  const damageLayer = document.createElement('div');
  damageLayer.className = 'damage-layer';
  arenaPanelEl.appendChild(damageLayer);

  const hudEl = document.createElement('div');
  hudEl.className = 'battle-hud hidden';
  hudEl.innerHTML = `
    <div class="boss-hp-wrap">
      <span class="realm-seal"></span>
      <div class="hp-meta">
        <span class="boss-label">Dạ Xoa</span>
        <span data-boss-hp-text>1000 / 1000</span>
      </div>
      <div class="hp-track">
        <div class="hp-trail-boss" data-boss-hp-trail></div>
        <div class="hp-fill-boss" data-boss-hp-fill></div>
      </div>
    </div>

    <div class="event-banner" data-event-banner></div>

    <div class="battle-bottom-row">
      <div class="move-pad" data-stick aria-label="Kéo để di chuyển"><span></span></div>
      <div class="player-panel">
        <div class="cam-control-row">
          <button type="button" class="btn-cam-mini" data-settings aria-label="Cài đặt">⚙<span> Cài đặt</span></button>
          <button type="button" class="btn-cam-mini" data-recenter-btn aria-label="Khóa lại tâm tay di chuyển" title="Khóa lại tâm tay di chuyển" hidden>🎯<span> Tâm</span></button>
          <button type="button" class="btn-cam-mini" data-mute-btn aria-label="Bật tắt âm thanh">🔊</button>
          <button type="button" class="btn-cam-mini" data-armory-btn aria-label="Kho kỹ năng">⚡<span> Kho Skill</span></button>
          <span class="rhythm-pill" data-rhythm-pill><span class="rhythm-dot"></span>♪ NHỊP</span>
          <span class="cam-status-mini" data-cam-status>Sẵn sàng</span>
        </div>
        <span class="loot-stats" hidden></span>
        <div class="player-hp-wrap">
          <div class="hp-meta">
            <span class="player-label">Bạch Hồ</span>
            <span data-player-hp-text>100 / 100</span>
          </div>
          <div class="hp-track">
            <div class="hp-trail-player" data-player-hp-trail></div>
            <div class="hp-fill-player" data-player-hp-fill></div>
          </div>
          <div class="hp-meta">
            <span data-rage-label>Nộ 0/3</span>
            <span data-rage-text>0%</span>
          </div>
          <div class="rage-track" data-rage-track>
            <div class="rage-seg"><div class="rage-seg-fill"></div></div>
            <div class="rage-seg"><div class="rage-seg-fill"></div></div>
            <div class="rage-seg"><div class="rage-seg-fill"></div></div>
          </div>
        </div>
      </div>

      <div class="gesture-strip">
        <span data-live-gesture>Hai tay</span>
        <span data-hand-dash>✌ Lướt</span>
        <span data-hand-ult>🖐 Ult</span>
      </div>
      <div class="radial-bar">
        <button type="button" class="radial-slot dash" data-action="DASH" aria-label="Lướt né (Shift)">
          <span class="radial-inner"><span class="radial-icon">➤</span><span class="radial-text" data-dash-time>Shift</span></span>
          <span class="action-name">Lướt</span>
        </button>
        <button type="button" class="radial-slot attack" data-slot-attack data-action="DOUBLE_PINCH" aria-label="Bắn (J)">
          <div class="radial-inner">
            <span class="radial-icon" data-icon-attack>✌</span>
            <span class="radial-text" data-cd-attack>RDY</span>
          </div>
          <span class="action-name">Bắn · J</span>
        </button>
        <button type="button" class="radial-slot guard" data-slot-guard data-action="DOUBLE_FIST" aria-label="Giữ để đỡ (K)">
          <div class="radial-inner">
            <span class="radial-icon" data-icon-guard>✊</span>
            <span class="radial-text" data-cd-guard>RDY</span>
          </div>
          <span class="action-name">Đỡ · K</span>
        </button>
        <button type="button" class="radial-slot ultimate" data-slot-ult data-action="DOUBLE_OPEN_PALM" aria-label="Tuyệt chiêu (L)">
          <div class="radial-inner">
            <span class="radial-icon" data-icon-ult>🖐</span>
            <span class="radial-text" data-cd-ult>RDY</span>
          </div>
          <span class="action-name">Ult · L</span>
        </button>
        <button type="button" class="radial-slot" data-action="SLASH" aria-label="Chém (phím cách)">
          <span class="radial-inner">⚔</span>
          <span class="action-name">Chém · ␣</span>
        </button>
      </div>
    </div>
  `;
  arenaPanelEl.appendChild(hudEl);
  const sealGuide = createSealGuideHUD(hudEl,campaign,bindings);

  const resultEl = document.createElement('div');
  resultEl.className = 'result-overlay hidden';
  resultEl.innerHTML = `
    <div class="result-card-holo" data-holo-card>
      <span class="hud-pill" data-result-badge>VICTORY</span>
      <div class="result-rank-badge" data-result-rank>S</div>
      <span class="result-style-pill" data-result-style>MAX STYLE · S</span>
      <div class="result-matchup" data-result-matchup></div>
      <div class="result-stats-row grid-4">
        <div class="result-stat-box">
          <div class="result-stat-val" data-res-time>0s</div>
          <div class="result-stat-lbl">Thời gian</div>
        </div>
        <div class="result-stat-box">
          <div class="result-stat-val" data-res-combo>x0</div>
          <div class="result-stat-lbl">Max Combo</div>
        </div>
        <div class="result-stat-box">
          <div class="result-stat-val" data-res-parry>0</div>
          <div class="result-stat-lbl">Parry</div>
        </div>
        <div class="result-stat-box">
          <div class="result-stat-val" data-res-rhythm>0</div>
          <div class="result-stat-lbl">Nhịp chuẩn</div>
        </div>
      </div>
      <div class="result-reward-text" data-res-cores>+0 💎 Cores</div>
      <div class="result-unlock-toast" data-unlock-toast></div>
      <div class="result-actions-row">
        <button type="button" class="btn-primary" data-next hidden>Màn tiếp theo</button>
        <button type="button" class="btn-primary" data-restart-btn>Chơi lại</button>
        <button type="button" class="btn-flex-poster" data-poster-btn>📸 Poster Flex</button>
        <button type="button" class="btn-cam-mini" data-res-armory-btn>⚡ Kho Skill</button>
        <button type="button" class="btn-ghost" data-share-btn>Sao chép</button>
        <button type="button" class="btn-ghost" data-exit>Đổi chế độ</button>
      </div>
      <div class="copy-toast" data-copy-toast></div>
    </div>
  `;
  arenaPanelEl.appendChild(resultEl);

  const holoCard = resultEl.querySelector('[data-holo-card]');
  holoCard.addEventListener('pointermove', (e) => {
    const rect = holoCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    holoCard.style.setProperty('--mx', `${Math.round(nx * 100)}%`);
    holoCard.style.setProperty('--my', `${Math.round(ny * 100)}%`);
    holoCard.style.setProperty('--tilt-x', `${((0.5 - ny) * 10).toFixed(2)}deg`);
    holoCard.style.setProperty('--tilt-y', `${((nx - 0.5) * 12).toFixed(2)}deg`);
  });
  holoCard.addEventListener('pointerleave', () => {
    holoCard.style.setProperty('--tilt-x', '0deg');
    holoCard.style.setProperty('--tilt-y', '0deg');
    holoCard.style.setProperty('--mx', '50%');
    holoCard.style.setProperty('--my', '50%');
  });

  const camDot = camTopBar.querySelector('[data-cam-dot]');
  const camBadge = camTopBar.querySelector('[data-cam-badge]');
  const latencyPill = camTopBar.querySelector('[data-latency-pill]');
  const fpsPill = camTopBar.querySelector('[data-fps-pill]');
  const live = hudEl.querySelector('[data-live-gesture]');
  const handDash = hudEl.querySelector('[data-hand-dash]');
  const handUlt = hudEl.querySelector('[data-hand-ult]');
  let handMode = false;
  const muteBtn = hudEl.querySelector('[data-mute-btn]');
  const armoryBtn = hudEl.querySelector('[data-armory-btn]');
  const rhythmPill = hudEl.querySelector('[data-rhythm-pill]');
  const camStatus = hudEl.querySelector('[data-cam-status]');

  const lootStats = hudEl.querySelector('.loot-stats');
  const objective = hudEl.querySelector('.boss-label');
  const bossBar = hudEl.querySelector('.boss-hp-wrap');
  const emblem = bossBar.querySelector('.realm-seal');
  let displayedRealm;
  function updateRealm(stage,combat) {
    if (displayedRealm!==stage.id) {
      displayedRealm=stage.id;
      bossBar.style.setProperty('--realm',heraldry[stage.id].tint);
      emblem.innerHTML=sealIcon(stage.id);
    }
    const fighting=combat.objective===stage.boss && combat.bossHp>0 && !combat.finishing;
    const rage=fighting && combat.bossHp<=stage.hp*.35;
    if (fighting) bossBar.dataset.phase=rage ? 'rage' : 'normal';
    else delete bossBar.dataset.phase;
    objective.textContent=rage ? stage.boss+' · Cuồng nộ' : combat.objective || stage.boss;
  }
  const hero = hudEl.querySelector('.player-label');
  const advanceBtn = resultEl.querySelector('[data-next]');
  advanceBtn.onclick = () => onRestart(true);
  const bossHpText = hudEl.querySelector('[data-boss-hp-text]');
  const bossHpFill = hudEl.querySelector('[data-boss-hp-fill]');
  const bossHpTrail = hudEl.querySelector('[data-boss-hp-trail]');
  const playerHpText = hudEl.querySelector('[data-player-hp-text]');
  const playerHpFill = hudEl.querySelector('[data-player-hp-fill]');
  const playerHpTrail = hudEl.querySelector('[data-player-hp-trail]');
  const rageLabel = hudEl.querySelector('[data-rage-label]');
  const rageText = hudEl.querySelector('[data-rage-text]');
  const rageSegs = [...hudEl.querySelectorAll('.rage-seg')];
  const eventBanner = hudEl.querySelector('[data-event-banner]');

  const dash = hudEl.querySelector('[data-action="DASH"]');
  const dashTime = hudEl.querySelector('[data-dash-time]');
  const slotAttack = hudEl.querySelector('[data-slot-attack]');
  const iconAttack = hudEl.querySelector('[data-icon-attack]');
  const cdAttackText = hudEl.querySelector('[data-cd-attack]');
  const iconGuard = hudEl.querySelector('[data-icon-guard]');
  const cdGuardText = hudEl.querySelector('[data-cd-guard]');
  const slotUlt = hudEl.querySelector('[data-slot-ult]');
  const iconUlt = hudEl.querySelector('[data-icon-ult]');
  const cdUltText = hudEl.querySelector('[data-cd-ult]');

  const resultBadge = resultEl.querySelector('[data-result-badge]');
  const resultRank = resultEl.querySelector('[data-result-rank]');
  const resultStyle = resultEl.querySelector('[data-result-style]');
  const resultMatchup = resultEl.querySelector('[data-result-matchup]');
  const resTime = resultEl.querySelector('[data-res-time]');
  const resCombo = resultEl.querySelector('[data-res-combo]');
  const resParry = resultEl.querySelector('[data-res-parry]');
  const resRhythm = resultEl.querySelector('[data-res-rhythm]');
  const resCores = resultEl.querySelector('[data-res-cores]');
  const unlockToast = resultEl.querySelector('[data-unlock-toast]');
  const restartBtn = resultEl.querySelector('[data-restart-btn]');
  const posterBtn = resultEl.querySelector('[data-poster-btn]');
  const resArmoryBtn = resultEl.querySelector('[data-res-armory-btn]');
  const shareBtn = resultEl.querySelector('[data-share-btn]');
  const copyToast = resultEl.querySelector('[data-copy-toast]');

  let bannerTimer = null;
  let lastBorderClass = '';
  let shareSummary = '';
  let lastResultPayload = null;

  function refreshArmoryBadge() {
    if (!progression) return;
    const p = progression.getProgress();
    const canBuy = progression
      .getSkillCatalog()
      .some((s) => !p.unlockedIds.includes(s.id) && p.cores >= s.cost);
    armoryBtn.classList.toggle('btn-has-badge', canBuy);
    resArmoryBtn.classList.toggle('btn-has-badge', canBuy);
  }
  refreshArmoryBadge();
  progression?.onChange?.(refreshArmoryBadge);

  const recenterBtn = hudEl.querySelector('[data-recenter-btn]');
  hudEl.querySelector('[data-settings]').onclick = onSettings;
  recenterBtn.onclick = () => {
    onRecenter?.();
    recenterBtn.blur();
  };
  resultEl.querySelector('[data-exit]').onclick = onExit;
  muteBtn.addEventListener('click', () => {
    const muted = onToggleMute?.();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });
  armoryBtn.addEventListener('click', () => onOpenArmory?.());
  resArmoryBtn.addEventListener('click', () => onOpenArmory?.());
  restartBtn.addEventListener('click', () => onRestart?.());
  posterBtn.addEventListener('click', async () => {
    if (!lastResultPayload) return;
    posterBtn.disabled = true;
    copyToast.textContent = 'Đang tạo Poster Hologram…';
    const status = await exportFlexPoster(lastResultPayload);
    posterBtn.disabled = false;
    copyToast.textContent =
      status === 'shared'
        ? 'Đã mở chia sẻ Poster Flex!'
        : status === 'downloaded'
        ? 'Đã lưu ảnh Poster PNG để flex!'
        : status === 'cancelled'
        ? ''
        : 'Không thể xuất ảnh trên trình duyệt này.';
  });
  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareSummary);
      copyToast.textContent = 'Đã sao chép thành tích!';
    } catch {
      copyToast.textContent = shareSummary;
    }
  });

  return {
    readRage:sealGuide.read,
    showBossIntro(stage) {
      bossIntro.show(stage);
    },
    awakening,
    triggerSkillCutIn(opts) {
      if(opts?.transform && opts.tier===3 && awakening.play(opts.heroId,opts.preview)){
        playTransformAwaken();
        return;
      }
      cutInFX.triggerCutIn(opts);
    },
    pulseBeastDock() {
      cutInFX.pulseStrike();
    },
    pushStyleCallout(label, accent) {
      styleMeter.pushCallout(label, accent);
    },
    pushToast(opts) {
      toasts.push(opts);
    },
    setBeatHudVisible(visible) {
      rhythmPill.hidden = !visible;
    },
    resetMatchFX() {
      styleMeter.reset();
      bossIntro.hide();
      toasts.reset();
      awakening.reset();
      cutInFX.reset();
      delete arenaPanelEl.dataset.lowHp;
      delete arenaPanelEl.dataset.spirit;
    },
    setLoot(label) {
      lootStats.hidden = !label;
      lootStats.textContent = label;
    },
    configure(hands) {
      handMode = hands;
      hudEl.classList.toggle('hand-mode',hands);
      roles.classList.toggle('swapped',bindings.swapped);
      clashHud.querySelector('.clash-title').textContent = hands
        ? 'ĐỌ CHƯỞNG · Xòe tay chiến đấu' : 'ĐỌ CHƯỞNG · Giữ Ult hoặc '+bindings.name('DOUBLE_OPEN_PALM');
      const fox=campaign.hero.id==='fox';
      const flame=campaign.hero.id==='flame';
      const actions = {DOUBLE_PINCH:flame ? 'Vung kích' : fox ? 'Liên kiếm' : 'Bắn nỏ',DOUBLE_FIST:'Đỡ',DOUBLE_OPEN_PALM:'Ult',SLASH:flame ? 'Bổ kích' : fox ? 'Trọng kiếm' : 'Bắn loạt',DASH:'Lướt'};
      for (const button of hudEl.querySelectorAll('[data-action]')) {
        const id = button.dataset.action;
        const label = actions[id]+' · '+bindings.name(id);
        button.setAttribute('aria-label',label);
        button.dataset.short = id==='DOUBLE_PINCH' ? (flame ? 'Kích' : fox ? 'Chém' : 'Bắn') : id==='SLASH' ? 'Mạnh' : actions[id];
        button.querySelector('.action-name').textContent = id === 'DASH' ? 'Lướt' : label;
      }
      camStatus.textContent = hands ? '✌ Đi · Hất để lướt' :
        ['UP','LEFT','DOWN','RIGHT'].map(action => bindings.name(action)).join(' ')+' · Di chuyển';
    },
    showCameraFeed() {
      placeholder.classList.add('hidden');
    },
    show() {
      hero.textContent = campaign.hero.name+' · '+campaign.hero.skill;
      objective.textContent = campaign.stage.boss;
      hudEl.inert = false;
      hudEl.classList.remove('hidden');
    },
    hide() {
      sealGuide.reset();
      bossIntro.hide();
      awakening.reset();
      cutInFX.reset();
      delete arenaPanelEl.dataset.lowHp;
      delete arenaPanelEl.dataset.spirit;
      hudEl.inert = true;
      hudEl.classList.add('hidden');
    },
    setCameraState({ state, delegate, message }) {
      const isLive = state === 'live';
      const isLoading = state === 'loading';
      const isError = state === 'error';
      cameraPanelEl.parentElement.classList.toggle('manual-mode', !isLive && !isLoading);

      camDot.classList.toggle('live', isLive);
      camDot.classList.toggle('error', isError);
      placeholder.classList.toggle('hidden', isLive);
      camBadge.textContent = isLive ? 'LIVE · '+delegate : isLoading ? 'LOAD' : isError ? 'ERR' : 'OFF';
      camStatus.textContent = message;
    },
    setCameraGestureBorder(activeGesture) {
      const next = GESTURE_CLASS_MAP[activeGesture] || '';
      if (next === lastBorderClass) return;
      if (lastBorderClass) cameraPanelEl.classList.remove(lastBorderClass);
      if (next) cameraPanelEl.classList.add(next);
      lastBorderClass = next;
    },
    setCombo(count) {
      styleMeter.setCombo(count);
    },
    triggerFlash(variant = 'parry') {
      flashEl.className = 'screen-flash';
      void flashEl.offsetWidth;
      flashEl.classList.add(variant);
    },
    setClashState(active, balance = 0.5) {
      clashHud.classList.toggle('hidden', !active);
      if (active) {
        clashFill.style.width = `${Math.round(Math.min(1, Math.max(0, balance)) * 100)}%`;
      }
    },
    showBanner(text, variant = 'telegraph', durationMs = 1000) {
      if (bannerTimer) clearTimeout(bannerTimer);
      eventBanner.className = `event-banner visible ${variant}`;
      eventBanner.textContent = text;
      bannerTimer = setTimeout(() => {
        eventBanner.classList.remove('visible');
      }, durationMs);
    },
    spawnFloatingDamage(xPct, yPct, text, variant = 'attack') {
      const el = document.createElement('span');
      el.className = `float-dmg ${variant}`;
      el.style.left = `${Math.min(88, Math.max(12, xPct))}%`;
      el.style.top = `${Math.min(82, Math.max(16, yPct))}%`;
      el.textContent = text;
      damageLayer.appendChild(el);
      setTimeout(() => el.remove(), 840);
    },
    showResult({
      type,
      rank,
      durationSec,
      parries,
      coresEarned,
      newlyUnlocked,
      advance,
      finale,
      maxCombo = 0,
      rhythmHits = 0,
      heroName,
      bossName,
      areaName,
      stageId
    }) {
      advanceBtn.hidden = !advance;
      delete arenaPanelEl.dataset.lowHp;
      delete arenaPanelEl.dataset.spirit;
      const styleStats = styleMeter.getStats();
      const bestCombo = Math.max(maxCombo, styleStats.maxCombo);
      const bestStyle = styleStats.maxStyle || 'D';
      const isWin = type === 'VICTORY';
      const hName = heroName || campaign?.hero?.name || 'Bạch Hồ';
      const bName = bossName || campaign?.stage?.boss || 'Boss';
      const aName = areaName || campaign?.stage?.area || 'Đấu trường';

      resultBadge.textContent = finale ? '✦ ĐÃ PHÁ ĐẢO ✦' : isWin ? '✦ VICTORY ✦' : 'GAME OVER';
      resultRank.textContent = rank;
      resultStyle.textContent = `MAX STYLE · ${bestStyle}`;
      resultMatchup.textContent = `${hName} vs ${bName} · ${aName}`;
      resTime.textContent = `${durationSec}s`;
      resCombo.textContent = `x${bestCombo}`;
      resParry.textContent = `${parries}`;
      resRhythm.textContent = `${rhythmHits}`;
      resCores.textContent = `+${coresEarned} 💎 CYBER CORES`;
      unlockToast.textContent =
        newlyUnlocked && newlyUnlocked.length > 0
          ? `🎉 Đã mở khóa: ${newlyUnlocked.map((s) => s.name).join(', ')}!`
          : '';
      copyToast.textContent = '';
      lastResultPayload = {
        type,
        rank,
        maxStyle: bestStyle,
        maxCombo: bestCombo,
        rhythmHits,
        durationSec,
        parries,
        coresEarned,
        heroName: hName,
        bossName: bName,
        areaName: aName,
        stageId: stageId || campaign?.stage?.id || 'frost'
      };
      shareSummary = `Hand Boss 3D • ${hName} vs ${bName} | Rank ${rank} · Style ${bestStyle} | ${durationSec}s · Max x${bestCombo} · ${parries} Parry · +${coresEarned} Cores`;
      refreshArmoryBadge();
      resultEl.classList.remove('hidden');
    },
    hideResult() {
      resultEl.classList.add('hidden');
    },
    update({ combat, fps, vision, visionLatencyMs = 0 }) {
      updateRealm(campaign.stage,combat);
      const pickup = combat.pickupSeconds>0;
      const sign = ({DOUBLE_PINCH:'✌ Kéo',DOUBLE_FIST:'✊ Búa',DOUBLE_OPEN_PALM:'🖐 Bao'})[vision.rawGesture];
      moveRole.textContent = !vision.moveState ? 'Đưa tay vào đây' :
        !vision.centerReady ? 'Giữ yên để khóa tâm' :
        vision.moveState==='FIST' ? '✊ Phanh · Giữ 0.5s khóa lại tâm' :
        vision.moveState==='VICTORY' ? '✌ Điều hướng' : 'Đã khóa tâm';
      const attackLabel=campaign.hero.id==='flame' ? 'Vung kích' : campaign.hero.id==='fox' ? 'Chém' : 'Bắn nỏ';
      hitRole.textContent = sign || (vision.attackIndex<0 ? 'Đưa tay vào đây' : '✌ '+attackLabel+' · ✊ Đỡ');
      if (recenterBtn) recenterBtn.hidden = !handMode;
      if (handMode) {
        live.textContent = pickup ? 'Đang thu vật phẩm' : !vision.handsDetected ? 'Mỗi bên một tay' :
          vision.attackIndex<0 ? 'Thiếu tay chiến đấu' :
          ({DOUBLE_PINCH:'✌ Kéo · '+attackLabel,DOUBLE_FIST:'✊ Búa · Đỡ',DOUBLE_OPEN_PALM:'🖐 Bao · Ult'})[vision.activeGesture] || (vision.chargeProgress ? 'Tụ lực '+Math.round(vision.chargeProgress*100)+'%' : 'Chờ cử chỉ');
        handDash.textContent = '✌ '+(combat.dashCooldown > 0 ? combat.dashCooldown.toFixed(1)+'s' : 'Hất né');
        handUlt.textContent = '🖐 '+(combat.ultCd > 0 ? combat.ultCd.toFixed(1)+'s' : 'Ult');
      }
      const remaining = combat.dashCooldown;
      dash.style.setProperty('--cd-pct', (100-100*remaining/DASH_COOLDOWN)+'%');
      dashTime.textContent = remaining > 0 ? Math.max(.1,remaining).toFixed(1) : bindings.name('DASH');
      const visibleBossHp = combat.finishing ? 0 : combat.bossHp;
      const bossPct = Math.max(0, (visibleBossHp / combat.bossMaxHp) * 100);
      const playerPct = Math.max(0, (combat.playerHp / combat.playerMaxHp) * 100);

      const bossDisplayPct = pickup ? combat.pickupProgress*100 : bossPct;
      bossHpFill.style.width = bossDisplayPct+'%';
      bossHpTrail.style.width = bossDisplayPct+'%';
      bossHpFill.style.background = pickup ? '#ffd573' : '';
      bossHpText.textContent = pickup ? combat.pickupSeconds.toFixed(1)+' s' :
        Math.ceil(visibleBossHp)+' / '+combat.bossMaxHp;
      playerHpFill.style.width = `${playerPct}%`;
      playerHpTrail.style.width = `${playerPct}%`;
      playerHpText.textContent = `${Math.ceil(combat.playerHp)} / ${combat.playerMaxHp}`;

      const lowHp = combat.playerHp > 0 && playerPct <= 30;
      arenaPanelEl.dataset.lowHp = lowHp ? 'true' : 'false';
      arenaPanelEl.dataset.spirit = combat.spiritActive ? 'true' : 'false';
      cutInFX.updateBeastDock({
        active: Boolean(combat.spiritActive && combat.channel),
        heroId: campaign?.hero?.id || 'fox',
        left: combat.channel?.left || 0,
        duration: 120
      });
      styleMeter.setDecay(combat.comboRatio || 0);
      if (!rhythmPill.hidden) {
        rhythmPill.dataset.onBeat = combat.beatOn ? 'true' : 'false';
      }

      const rageVal = combat.rage || 0;
      const rageTier = Math.floor(rageVal / 100);
      sealGuide.update(combat,handMode);
      rageLabel.textContent = 'Nộ '+rageTier+'/3';
      rageText.textContent = `${Math.round(rageVal / 3)}%`;
      rageSegs.forEach((seg, idx) => {
        const fill = Math.max(0, Math.min(100, rageVal - idx * 100));
        seg.classList.toggle('full', fill >= 100);
        seg.firstElementChild.style.width = `${fill}%`;
      });

      if (combat.equipped) {
        iconAttack.textContent = combat.equipped.attack.icon;
        iconGuard.textContent = combat.equipped.guard.icon;
        iconUlt.textContent = combat.equipped.ultimate.icon;
      }

      const atkReadyPct = Math.max(
        0,
        Math.min(100, (1 - combat.attackCd / combat.attackMaxCd) * 100)
      );
      slotAttack.style.setProperty('--cd-pct', `${atkReadyPct}%`);
      cdAttackText.textContent =
        combat.attackCd <= 0.02 ? 'RDY' : `${combat.attackCd.toFixed(1)}s`;

      cdGuardText.textContent = combat.guarding ? 'ON' : 'RDY';

      if (combat.ultCd <= 0.02 && combat.chargeProgress > 0) {
        const pct = Math.round(combat.chargeProgress * 100);
        slotUlt.style.setProperty('--cd-pct', `${pct}%`);
        cdUltText.textContent = `${pct}%`;
      } else {
        const ultReadyPct = Math.max(
          0,
          Math.min(100, (1 - combat.ultCd / combat.ultMaxCd) * 100)
        );
        slotUlt.style.setProperty('--cd-pct', `${ultReadyPct}%`);
        cdUltText.textContent =
          combat.ultCd <= 0.02 ? 'RDY' : `${combat.ultCd.toFixed(1)}s`;
      }

      latencyPill.textContent = `${Math.round(visionLatencyMs)} ms`;
      fpsPill.textContent = `${fps} FPS`;
    }
  };
}
