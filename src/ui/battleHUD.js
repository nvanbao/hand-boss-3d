/**
 * HUD chiến đấu: Thanh máu Player/Boss, Cooldown 3 skill, nút Mute,
 * viền Camera phản hồi màu theo Skill, và Floating Damage 3D.
 */
const GESTURE_CLASS_MAP = {
  NONE: '',
  DOUBLE_PINCH: 'gesture-attack',
  DOUBLE_FIST: 'gesture-guard',
  DOUBLE_OPEN_PALM: 'gesture-ultimate'
};

export function createBattleHUD({
  cameraPanelEl,
  arenaPanelEl,
  onToggleMute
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

  const damageLayer = document.createElement('div');
  damageLayer.className = 'damage-layer';
  arenaPanelEl.appendChild(damageLayer);

  const hudEl = document.createElement('div');
  hudEl.className = 'battle-hud hidden';
  hudEl.innerHTML = `
    <div class="battle-top-row">
      <div class="boss-hp-panel">
        <div class="hp-meta">
          <span class="boss-name" data-boss-name>Cyber Titan</span>
          <span data-boss-hp-text>1000 / 1000</span>
        </div>
        <div class="hp-track">
          <div class="hp-fill-boss" data-boss-hp-fill></div>
        </div>
      </div>
      <button type="button" class="btn-mute" data-mute-btn>🔊 Âm thanh</button>
    </div>

    <div class="event-banner" data-event-banner></div>

    <div class="battle-bottom-row">
      <div class="player-hp-panel">
        <div class="hp-meta">
          <span>Người chơi</span>
          <span data-player-hp-text>100 / 100</span>
        </div>
        <div class="hp-track">
          <div class="hp-fill-player" data-player-hp-fill></div>
        </div>
      </div>

      <div class="skill-bar">
        <div class="skill-pill ready attack" data-skill-attack>
          <strong>👌 Attack</strong>
          <span class="skill-cd" data-cd-attack>Sẵn sàng</span>
        </div>
        <div class="skill-pill ready guard" data-skill-guard>
          <strong>✊ Parry</strong>
          <span class="skill-cd" data-cd-guard>Sẵn sàng</span>
        </div>
        <div class="skill-pill ready ultimate" data-skill-ultimate>
          <strong>🖐 Ulti</strong>
          <span class="skill-cd" data-cd-ultimate>Sẵn sàng</span>
        </div>
      </div>
    </div>
  `;
  arenaPanelEl.appendChild(hudEl);

  const camDot = camTopBar.querySelector('[data-cam-dot]');
  const camBadge = camTopBar.querySelector('[data-cam-badge]');
  const latencyPill = camTopBar.querySelector('[data-latency-pill]');
  const fpsPill = camTopBar.querySelector('[data-fps-pill]');
  const bossName = hudEl.querySelector('[data-boss-name]');
  const bossHpText = hudEl.querySelector('[data-boss-hp-text]');
  const bossHpFill = hudEl.querySelector('[data-boss-hp-fill]');
  const playerHpText = hudEl.querySelector('[data-player-hp-text]');
  const playerHpFill = hudEl.querySelector('[data-player-hp-fill]');
  const muteBtn = hudEl.querySelector('[data-mute-btn]');
  const eventBanner = hudEl.querySelector('[data-event-banner]');

  const skillAttack = hudEl.querySelector('[data-skill-attack]');
  const cdAttack = hudEl.querySelector('[data-cd-attack]');
  const skillGuard = hudEl.querySelector('[data-skill-guard]');
  const cdGuard = hudEl.querySelector('[data-cd-guard]');
  const skillUlt = hudEl.querySelector('[data-skill-ultimate]');
  const cdUlt = hudEl.querySelector('[data-cd-ultimate]');

  let bannerTimer = null;
  let lastBorderClass = '';

  muteBtn.addEventListener('click', () => {
    if (typeof onToggleMute === 'function') {
      const muted = onToggleMute();
      muteBtn.textContent = muted ? '🔇 Đã tắt' : '🔊 Âm thanh';
    }
  });

  function updateSkillPill(pill, cdText, remainingSec) {
    const isReady = remainingSec <= 0.01;
    pill.classList.toggle('ready', isReady);
    pill.classList.toggle('cooldown', !isReady);
    cdText.textContent = isReady ? 'Sẵn sàng' : `${remainingSec.toFixed(1)}s`;
  }

  return {
    show() {
      hudEl.classList.remove('hidden');
    },
    hide() {
      hudEl.classList.add('hidden');
    },
    setCameraState(live, label) {
      camDot.classList.toggle('live', live);
      camBadge.textContent = label || (live ? 'LIVE' : 'OFFLINE');
    },
    setCameraGestureBorder(activeGesture) {
      const next = GESTURE_CLASS_MAP[activeGesture] || '';
      if (next === lastBorderClass) return;
      if (lastBorderClass) cameraPanelEl.classList.remove(lastBorderClass);
      if (next) cameraPanelEl.classList.add(next);
      lastBorderClass = next;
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
      setTimeout(() => el.remove(), 860);
    },
    update({
      stats,
      attackCd,
      ultCd,
      guarding,
      fps,
      visionLatencyMs = 0,
      chargeProgress = 0
    }) {
      const bossPct = Math.max(0, (stats.bossHp / stats.bossMaxHp) * 100);
      const playerPct = Math.max(0, (stats.playerHp / stats.playerMaxHp) * 100);
      const enraged = bossPct < 50;

      bossHpFill.style.width = `${bossPct}%`;
      bossHpText.textContent = `${Math.ceil(stats.bossHp)} / ${stats.bossMaxHp}`;
      bossName.textContent = enraged ? 'Cyber Titan • Cuồng Nộ' : 'Cyber Titan';
      bossName.classList.toggle('enraged', enraged);

      playerHpFill.style.width = `${playerPct}%`;
      playerHpText.textContent = `${Math.ceil(stats.playerHp)} / ${stats.playerMaxHp}`;

      updateSkillPill(skillAttack, cdAttack, attackCd);
      if (ultCd <= 0.01 && chargeProgress > 0 && chargeProgress < 1) {
        skillUlt.classList.add('ready');
        skillUlt.classList.remove('cooldown');
        cdUlt.textContent = `Tụ ${Math.round(chargeProgress * 100)}%`;
      } else {
        updateSkillPill(skillUlt, cdUlt, ultCd);
      }
      cdGuard.textContent = guarding ? 'Đang đỡ' : 'Sẵn sàng';
      latencyPill.textContent = `${Math.round(visionLatencyMs)} ms`;
      fpsPill.textContent = `${fps} FPS`;
    }
  };
}
