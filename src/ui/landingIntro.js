import { createFullscreenButton } from './fullscreenButton.js';
import { createCharacterShowcase } from './characterShowcase.js';

/**
 * Xem và xoay nhân vật trước khi bật camera. Khi đã nhận diện được tay,
 * chuyển sang sàn đấu và chờ người chơi giơ cả hai tay.
 */
export function createLandingIntro(containerEl, { onStartCamera, onQuickPlay, onOpenArmory, onSettings, progression, ...actors }) {
  const el = document.createElement('section');
  el.className = 'overlay-screen intro-screen';
  el.innerHTML = `
    <div class="model-stage" tabindex="0" role="group" aria-label="Kéo hoặc dùng phím trái, phải để xoay nhân vật">
      <span>Kéo để xoay 360°</span>
    </div>
    <div class="model-controls">
      <button type="button" data-cycle aria-label="Nhân vật trước">‹</button>
      <div class="model-label" aria-live="polite">
        <small data-number></small>
        <strong data-character></strong>
      </div>
      <button type="button" data-cycle aria-label="Nhân vật tiếp theo">›</button>
      <button type="button" data-preview></button>
    </div>
    <div class="intro-content">
      <span class="intro-badge">Hand Boss 3D // AI ARENA</span>
      <div class="profile-ribbon" data-profile-ribbon>
        <span class="profile-chip">💎 <b data-prof-cores>0</b> Cores</span>
        <span class="profile-chip">☠️ <b data-prof-kills>0</b> Hạ Boss</span>
        <span class="profile-chip rank-chip">🛡️ <b data-prof-parries>0</b> Parry</span>
      </div>
      <h1 class="intro-title">Cyber <em>Boss Battle</em></h1>
      <div class="hero-spec-card" data-hero-spec>
        <div class="hero-spec-head">
          <span class="hero-role-tag" data-hero-role>⚔️ CẬN CHIẾN · HỒ ẢNH</span>
          <span class="hero-spirit-tag" data-hero-spirit>✦ Linh Thú: Thiên Hồ</span>
        </div>
        <div class="hero-stat-bars">
          <div class="hero-stat-item">
            <span>HP <b data-stat-hp-val>200</b></span>
            <div class="hero-stat-track"><div class="hero-stat-fill" data-stat-hp></div></div>
          </div>
          <div class="hero-stat-item">
            <span>ATK <b data-stat-atk-val>84</b></span>
            <div class="hero-stat-track"><div class="hero-stat-fill" data-stat-atk></div></div>
          </div>
          <div class="hero-stat-item">
            <span>TẦM <b data-stat-rng-val>Gần</b></span>
            <div class="hero-stat-track"><div class="hero-stat-fill" data-stat-rng></div></div>
          </div>
        </div>
      </div>
      <p class="intro-sub" data-lore></p>
      <div class="stage-bar-wrap">
        <div class="stage-bar-top">
          <span class="stage-current-label" data-stage-label>Đấu trường: <em>Cồn Tro</em></span>
          <button type="button" class="btn-ghost" data-enemy>Đồ giám Boss</button>
        </div>
        <div class="stage-pills" data-stage-pills role="group" aria-label="Chọn màn săn Boss"></div>
        <select class="sr-only-select" aria-label="Chọn màn săn Boss" data-stage></select>
      </div>
      <div class="mode-select" role="group" aria-label="Chọn cách chơi">
        <button type="button" data-start-btn><span class="mode-rec-tag">AR · HOT</span><small>01 · CAMERA AI</small><strong>Hai tay kết ấn</strong><span data-roles></span></button>
        <button type="button" data-quick><small>02 · KHÔNG CAMERA</small><strong>Phím / cảm ứng</strong><span>Tùy chỉnh phím hoặc kéo cần ảo</span></button>
      </div>
      <div class="result-actions-row">
        <button type="button" class="btn-ghost" data-settings>⚙ Cài đặt</button>
        <button type="button" class="btn-ghost" data-intro-armory-btn>⚡ Kho Skill</button>
        <button type="button" class="btn-ghost" data-spirit-preview>✦ Linh thú</button>
      </div>
      <div class="app-actions"></div>
      <p class="intro-error" role="alert" data-intro-error></p>
    </div>
    <div class="intro-hand-prompt hidden" data-hand-prompt>
      <div class="intro-prompt-text" role="status"></div>
      <div class="progress-track">
        <div class="progress-fill" data-ready-fill></div>
      </div>
      <div class="result-actions-row">
        <button type="button" class="btn-ghost" data-quick>Chơi không camera</button>
        <button type="button" class="btn-ghost" data-cancel>Quay lại</button>
      </div>
    </div>
  `;
  containerEl.appendChild(el);
  createFullscreenButton(el.querySelector('.app-actions'));
  const showcase = createCharacterShowcase(el, actors);
  showcase.show();

  const startBtn = el.querySelector('[data-start-btn]');
  const armoryBtn = el.querySelector('[data-intro-armory-btn]');
  const handPrompt = el.querySelector('[data-hand-prompt]');
  const promptText = el.querySelector('.intro-prompt-text');
  const readyFill = el.querySelector('[data-ready-fill]');
  const errorText = el.querySelector('[data-intro-error]');
  const profCores = el.querySelector('[data-prof-cores]');
  const profKills = el.querySelector('[data-prof-kills]');
  const profParries = el.querySelector('[data-prof-parries]');

  function refreshProfile() {
    if (!progression) return;
    const p = progression.getProgress();
    profCores.textContent = String(p.cores);
    profKills.textContent = String(p.bossKills);
    profParries.textContent = String(p.totalParries);
    const canUnlock = progression
      .getSkillCatalog()
      .some((s) => !p.unlockedIds.includes(s.id) && p.cores >= s.cost);
    armoryBtn.classList.toggle('btn-has-badge', canUnlock);
  }
  refreshProfile();
  progression?.onChange?.(refreshProfile);

  el.querySelector('[data-settings]').onclick = onSettings;
  startBtn.addEventListener('click', () => onStartCamera?.());
  el.querySelector('[data-cancel]').addEventListener('click', onStartCamera);
  el.querySelectorAll('[data-quick]').forEach(btn => btn.addEventListener('click', onQuickPlay));
  armoryBtn.addEventListener('click', () => onOpenArmory?.());

  return {
    update: showcase.update,
    setRoles(swapped) {
      el.querySelector('[data-roles]').textContent = swapped ? 'Phải di chuyển · Trái đánh' : 'Trái di chuyển · Phải đánh';
    },
    show() {
      refreshProfile();
      el.inert = false;
      el.classList.remove('hidden');
      showcase.show();
    },
    hide() {
      showcase.hide();
      el.inert = true;
      el.classList.add('hidden');
    },
    setLoading(message) {
      if (el.classList.contains('hidden')) return;
      showcase.hide();
      handPrompt.classList.remove('hidden');
      readyFill.style.width = '0%';
      promptText.textContent = message;
    },
    setError(message) {
      errorText.textContent = message || '';
    },
    setCameraReady(ready) {
      if (ready) showcase.hide();
      else if (!el.classList.contains('hidden')) showcase.show();
      promptText.textContent = 'Giữ hai tay yên, mỗi bên một tay. Vòng xanh là tâm đã khóa.';
      handPrompt.classList.toggle('hidden', !ready);
    },
    setReadyProgress(ratio) {
      const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
      readyFill.style.width = `${pct}%`;
    }
  };
}
