import { labels, allowed } from '../core/keyBindings.js';
import { setSealSensitivity } from '../vision/handSealDetector.js';
import { isUISfxEnabled, setUISfxEnabled } from '../audio/uiSFX.js';
import '../styles/settings.css';

const SEAL_MODE_KEY = 'hand_boss_3d_seal_mode_v1';
const BEAT_HUD_KEY = 'hand_boss_3d_beat_hud_v1';

export function createControlSettings(panel, bindings, onChange, onExit, onRecenter, onPrefsChange) {
  let sealMode = 'easy';
  let beatHud = true;
  try {
    const savedSeal = globalThis.localStorage?.getItem(SEAL_MODE_KEY);
    if (savedSeal === 'normal' || savedSeal === 'easy') sealMode = savedSeal;
    const savedBeat = globalThis.localStorage?.getItem(BEAT_HUD_KEY);
    if (savedBeat === '0') beatHud = false;
  } catch { /* ignore */ }
  setSealSensitivity(sealMode);

  const dialog = document.createElement('dialog');
  dialog.className = 'control-settings';
  dialog.setAttribute('aria-labelledby','settings-title');
  dialog.innerHTML = `
    <form method="dialog">
      <div class="settings-top"><h2 id="settings-title">Điều khiển & Trải nghiệm</h2>
        <button aria-label="Đóng cài đặt">×</button></div>
      <div data-hand-help>
        <button type="button" data-swap></button>
        <button type="button" data-center>Đặt lại tâm</button>
        <p>Giữ tay yên đến khi vòng xanh xuất hiện. Giơ ✌ để di chuyển, khép ngón để dừng. Chấm nhỏ bám theo lòng bàn tay.</p>
        <p>Nâng tiến, hạ lùi. Từ tâm, hất nhanh để lướt.</p>
        <p>✌ Kéo để đánh · ✊ Búa để đỡ · 🖐 Bao tung chiêu. Vung nhanh chữ V để chém mạnh hoặc bắn loạt.</p>
      </div>
      <div class="settings-ux-section">
        <div class="settings-ux-row">
          <span>Độ nhạy Kết Ấn 2 tay</span>
          <div class="settings-seg">
            <button type="button" data-seal-mode="easy">Dễ (Gợi ý)</button>
            <button type="button" data-seal-mode="normal">Chuẩn</button>
          </div>
        </div>
        <div class="settings-ux-row">
          <span>Nhịp điệu HUD (♪ +20%)</span>
          <div class="settings-seg">
            <button type="button" data-beat-hud="1">Bật</button>
            <button type="button" data-beat-hud="0">Tắt</button>
          </div>
        </div>
        <div class="settings-ux-row">
          <span>Âm thanh UI phản hồi</span>
          <div class="settings-seg">
            <button type="button" data-ui-sfx="1">Bật</button>
            <button type="button" data-ui-sfx="0">Tắt</button>
          </div>
        </div>
      </div>
      <div class="settings-presets">
        <button type="button" data-right>Thuận phải · Mặc định</button>
        <button type="button" data-left>Thuận trái</button>
      </div>
      <div class="key-grid">${Object.entries(labels).map(([action,name]) =>
        '<button type="button" data-key="'+action+'">'+name+'<kbd></kbd></button>').join('')}</div>
      <p role="status"></p>
      <div class="settings-top"><button type="button" data-exit>Rời trận và đổi chế độ</button><button>Xong</button></div>
    </form>`;
  panel.appendChild(dialog);
  const status = dialog.querySelector('[role=status]');
  const exit = dialog.querySelector('[data-exit]');
  const list = dialog.querySelectorAll('[data-key]');
  const swap = dialog.querySelector('[data-swap]');
  const center = dialog.querySelector('[data-center]');
  const sealBtns = dialog.querySelectorAll('[data-seal-mode]');
  const beatBtns = dialog.querySelectorAll('[data-beat-hud]');
  const sfxBtns = dialog.querySelectorAll('[data-ui-sfx]');
  center.onclick = () => { onRecenter(); dialog.close(); };
  let capture = null;
  let handMode = false;

  function syncPrefsUI() {
    sealBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sealMode === sealMode)));
    beatBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.beatHud === '1') === beatHud)));
    sfxBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.uiSfx === '1') === isUISfxEnabled())));
  }
  sealBtns.forEach((b) => {
    b.onclick = () => {
      sealMode = b.dataset.sealMode;
      setSealSensitivity(sealMode);
      try { globalThis.localStorage?.setItem(SEAL_MODE_KEY, sealMode); } catch { /* ignore */ }
      syncPrefsUI();
    };
  });
  beatBtns.forEach((b) => {
    b.onclick = () => {
      beatHud = b.dataset.beatHud === '1';
      try { globalThis.localStorage?.setItem(BEAT_HUD_KEY, beatHud ? '1' : '0'); } catch { /* ignore */ }
      syncPrefsUI();
      onPrefsChange?.({ beatHud });
    };
  });
  sfxBtns.forEach((b) => {
    b.onclick = () => {
      setUISfxEnabled(b.dataset.uiSfx === '1');
      syncPrefsUI();
    };
  });
  syncPrefsUI();
  onPrefsChange?.({ beatHud });

  function refresh(saved = true) {
    for (const button of list) {
      const action = button.dataset.key;
      button.setAttribute('aria-pressed',String(action === capture));
      button.querySelector('kbd').textContent = action === capture ? '…' : bindings.name(action);
    }
    swap.textContent = bindings.swapped ? 'Phải di chuyển · Trái chiến đấu ⇄' : 'Trái di chuyển · Phải chiến đấu ⇄';
    status.textContent = handMode && saved ? 'Nhấn ⇄ để đổi vai hai tay.' :
      capture ? 'Nhấn chữ, số, phím mũi tên, Shift hoặc Space. Esc để hủy.' :
      saved ? 'Chọn thao tác rồi nhấn phím mới. Phím trùng sẽ hoán đổi.' : 'Chỉ lưu được trong phiên chơi này.';
  }

  function changed(saved) {
    capture = null;
    refresh(saved);
    onChange();
  }
  for (const button of list) button.onclick = () => {
    capture = button.dataset.key;
    refresh();
  };
  dialog.querySelector('[data-left]').onclick = () => changed(bindings.preset(true));
  dialog.querySelector('[data-right]').onclick = () => changed(bindings.preset(false));
  swap.onclick = () => changed(bindings.swapHands());
  dialog.addEventListener('close',onChange);
  exit.onclick = () => { dialog.close(); onExit(); };
  dialog.addEventListener('keydown', event => {
    if (!capture || event.altKey || event.metaKey || event.ctrlKey || event.code === 'Tab') return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (event.code === 'Escape') {
      capture = null;
      refresh();
    } else if (allowed(event.code)) changed(bindings.bind(capture,event.code));
  });
  return {
    get open() { return dialog.open; },
    show(inBattle, hands) {
      capture = null;
      exit.hidden = !inBattle;
      handMode = inBattle && hands;
      center.hidden = !handMode;
      dialog.querySelector('[data-hand-help]').hidden = inBattle && !hands;
      dialog.querySelector('.key-grid').hidden = handMode;
      dialog.querySelector('.settings-presets').hidden = handMode;
      syncPrefsUI();
      refresh();
      dialog.showModal();
    }
  };
}
