/**
 * Battle HUD (Milestone 2):
 * - Thanh máu Boss phía trên (width: 80%)
 * - Thanh máu Player + 3 vòng tròn hồi chiêu (Radial Cooldown) ở cạnh dưới
 * - Camera Top Bar (Live dot, Vision Latency ms, FPS) + viền đổi màu theo skill
 * - Màn hình VICTORY / GAME OVER tạm thời + nút Chơi lại (Restart)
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
  onToggleCamera,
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

  // Placeholder khi chưa bật Camera
  const placeholder = document.createElement('div');
  placeholder.className = 'camera-placeholder';
  placeholder.textContent = 'Nhấn "BẬT CAMERA" để chiến bằng 2 tay';
  cameraPanelEl.appendChild(placeholder);

  // Lớp Floating Damage
  const damageLayer = document.createElement('div');
  damageLayer.className = 'damage-layer';
  arenaPanelEl.appendChild(damageLayer);

  // Battle HUD
  const hudEl = document.createElement('div');
  hudEl.className = 'battle-hud';
  hudEl.innerHTML = `
    <div class="boss-hp-wrap">
      <div class="hp-meta">
        <span class="boss-label">Cyber Titan</span>
        <span data-boss-hp-text>1000 / 1000</span>
      </div>
      <div class="hp-track">
        <div class="hp-fill-boss" data-boss-hp-fill></div>
      </div>
    </div>

    <div class="event-banner" data-event-banner></div>

    <div class="battle-bottom-row">
      <div class="player-panel">
        <div class="cam-control-row">
          <button type="button" class="btn-cam-mini" data-cam-btn>Bật Camera</button>
          <span class="cam-status-mini" data-cam-status>Sẵn sàng</span>
        </div>
        <div class="player-hp-wrap">
          <div class="hp-meta">
            <span>Người chơi</span>
            <span data-player-hp-text>100 / 100</span>
          </div>
          <div class="hp-track">
            <div class="hp-fill-player" data-player-hp-fill></div>
          </div>
        </div>
      </div>

      <div class="radial-bar">
        <div class="radial-slot attack" data-slot-attack>
          <div class="radial-inner">
            <span class="radial-icon">👌</span>
            <span class="radial-text" data-cd-attack>RDY</span>
          </div>
        </div>
        <div class="radial-slot guard" data-slot-guard>
          <div class="radial-inner">
            <span class="radial-icon">✊</span>
            <span class="radial-text" data-cd-guard>RDY</span>
          </div>
        </div>
        <div class="radial-slot ultimate" data-slot-ult>
          <div class="radial-inner">
            <span class="radial-icon">🖐</span>
            <span class="radial-text" data-cd-ult>RDY</span>
          </div>
        </div>
      </div>
    </div>
  `;
  arenaPanelEl.appendChild(hudEl);

  // Result Overlay (Victory / Game Over)
  const resultEl = document.createElement('div');
  resultEl.className = 'result-overlay hidden';
  resultEl.innerHTML = `
    <h2 class="result-title" data-result-title>VICTORY</h2>
    <button type="button" class="btn-primary" data-restart-btn>Chơi lại</button>
  `;
  arenaPanelEl.appendChild(resultEl);

  const camDot = camTopBar.querySelector('[data-cam-dot]');
  const camBadge = camTopBar.querySelector('[data-cam-badge]');
  const latencyPill = camTopBar.querySelector('[data-latency-pill]');
  const fpsPill = camTopBar.querySelector('[data-fps-pill]');
  const camBtn = hudEl.querySelector('[data-cam-btn]');
  const camStatus = hudEl.querySelector('[data-cam-status]');

  const bossHpText = hudEl.querySelector('[data-boss-hp-text]');
  const bossHpFill = hudEl.querySelector('[data-boss-hp-fill]');
  const playerHpText = hudEl.querySelector('[data-player-hp-text]');
  const playerHpFill = hudEl.querySelector('[data-player-hp-fill]');
  const eventBanner = hudEl.querySelector('[data-event-banner]');

  const slotAttack = hudEl.querySelector('[data-slot-attack]');
  const cdAttackText = hudEl.querySelector('[data-cd-attack]');
  const slotGuard = hudEl.querySelector('[data-slot-guard]');
  const cdGuardText = hudEl.querySelector('[data-cd-guard]');
  const slotUlt = hudEl.querySelector('[data-slot-ult]');
  const cdUltText = hudEl.querySelector('[data-cd-ult]');

  const resultTitle = resultEl.querySelector('[data-result-title]');
  const restartBtn = resultEl.querySelector('[data-restart-btn]');

  let bannerTimer = null;
  let lastBorderClass = '';

  camBtn.addEventListener('click', () => {
    if (typeof onToggleCamera === 'function') onToggleCamera();
  });

  restartBtn.addEventListener('click', () => {
    if (typeof onRestart === 'function') onRestart();
  });

  return {
    setCameraState({ state, delegate, message }) {
      const isLive = state === 'live';
      const isLoading = state === 'loading';
      const isError = state === 'error';

      camDot.classList.toggle('live', isLive);
      camDot.classList.toggle('error', isError);
      placeholder.classList.toggle('hidden', isLive);
      camBtn.classList.toggle('live', isLive);
      camBtn.disabled = isLoading;

      if (isLoading) {
        camBadge.textContent = 'LOAD';
        camBtn.textContent = 'Đang tải...';
      } else if (isLive) {
        camBadge.textContent = delegate ? `LIVE • ${delegate}` : 'LIVE';
        camBtn.textContent = 'Tắt Camera';
      } else {
        camBadge.textContent = isError ? 'ERR' : 'OFFLINE';
        camBtn.textContent = 'Bật Camera';
      }

      camStatus.classList.toggle('error', isError);
      camStatus.textContent = message || (isLive ? 'Đang theo dõi 2 tay' : 'Sẵn sàng');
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
      setTimeout(() => el.remove(), 840);
    },
    showResult(type) {
      const isWin = type === 'VICTORY';
      resultTitle.textContent = isWin ? 'VICTORY' : 'GAME OVER';
      resultTitle.classList.toggle('lose', !isWin);
      resultEl.classList.remove('hidden');
    },
    hideResult() {
      resultEl.classList.add('hidden');
    },
    update({ combat, fps, visionLatencyMs = 0 }) {
      const bossPct = Math.max(0, (combat.bossHp / combat.bossMaxHp) * 100);
      const playerPct = Math.max(0, (combat.playerHp / combat.playerMaxHp) * 100);

      bossHpFill.style.width = `${bossPct}%`;
      bossHpText.textContent = `${Math.ceil(combat.bossHp)} / ${combat.bossMaxHp}`;

      playerHpFill.style.width = `${playerPct}%`;
      playerHpText.textContent = `${Math.ceil(combat.playerHp)} / ${combat.playerMaxHp}`;

      // Radial Cooldown: Attack
      const atkReadyPct = Math.max(
        0,
        Math.min(100, (1 - combat.attackCd / combat.attackMaxCd) * 100)
      );
      slotAttack.style.setProperty('--cd-pct', `${atkReadyPct}%`);
      cdAttackText.textContent =
        combat.attackCd <= 0.02 ? 'RDY' : `${combat.attackCd.toFixed(1)}s`;

      // Radial Cooldown: Guard / Parry
      slotGuard.style.setProperty('--cd-pct', '100%');
      cdGuardText.textContent = combat.guarding ? 'ON' : 'RDY';

      // Radial Cooldown: Ultimate (kết hợp chargeProgress 0..1 tức thì)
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
