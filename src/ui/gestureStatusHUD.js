const GESTURE_META = {
  NONE: {
    label: 'IDLE — ĐƯA 2 TAY VÀO KHUNG HÌNH',
    className: ''
  },
  DOUBLE_PINCH: {
    label: 'ATTACK — DOUBLE PINCH',
    className: 'gesture-attack'
  },
  DOUBLE_FIST: {
    label: 'GUARD — DOUBLE FIST',
    className: 'gesture-guard'
  },
  DOUBLE_OPEN_PALM: {
    label: 'ULTIMATE — DOUBLE OPEN PALM',
    className: 'gesture-ultimate'
  }
};

const HAND_LABELS = {
  PINCH: 'Chụm (Pinch)',
  FIST: 'Nắm (Fist)',
  OPEN_PALM: 'Xòe (Open)',
  NEUTRAL: 'Trung tính'
};

/**
 * Giao diện HUD kiểm thử cử chỉ cho Milestone 1.
 */
export function createGestureStatusHUD({
  cameraPanelEl,
  arenaPanelEl,
  onToggleCamera
}) {
  // Thanh trạng thái nhỏ trên góc khung Camera
  const camTopBar = document.createElement('div');
  camTopBar.className = 'camera-top-bar';
  camTopBar.innerHTML = `
    <span class="hud-pill"><span class="hud-dot" data-cam-dot></span><span data-cam-badge>OFFLINE</span></span>
    <span class="hud-pill" data-fps-pill>0 FPS</span>
  `;
  cameraPanelEl.appendChild(camTopBar);

  // Placeholder khi chưa bật Camera
  const placeholder = document.createElement('div');
  placeholder.className = 'camera-placeholder';
  placeholder.textContent = 'Nhấn "BẬT CAMERA" để khởi động nhận diện 2 bàn tay';
  cameraPanelEl.appendChild(placeholder);

  // Lớp HUD hiển thị trạng thái cử chỉ trên khung 3D
  const arenaHud = document.createElement('div');
  arenaHud.className = 'arena-hud';
  arenaHud.innerHTML = `
    <header class="hud-header">
      <span class="hud-kicker">Milestone 1 • Core &amp; Vision</span>
      <h1 class="hud-title">Cyber Hand-Gesture 3D</h1>
    </header>
    <section class="hud-footer">
      <div class="gesture-card" data-gesture-card>
        <div class="gesture-label">Cử chỉ đang nhận diện</div>
        <div class="gesture-active-text" data-gesture-text>${GESTURE_META.NONE.label}</div>
        <div class="progress-track">
          <div class="progress-fill" data-progress-fill></div>
        </div>
        <div class="hand-stats">
          <span class="hand-chip" data-hands-count>Tay: 0/2</span>
          <span class="hand-chip" data-hand-0>Tay 1: —</span>
          <span class="hand-chip" data-hand-1>Tay 2: —</span>
        </div>
      </div>
      <div class="gesture-legend">
        <span class="legend-item">👌 2 tay chụm: Attack</span>
        <span class="legend-item">✊ 2 nắm đấm gần nhau: Guard</span>
        <span class="legend-item">🖐 2 tay xòe (0.4s): Ultimate</span>
      </div>
      <div class="hud-actions">
        <button type="button" class="btn-primary" data-toggle-btn>Bật Camera</button>
        <span class="hud-status-text" data-status-text>Sẵn sàng</span>
      </div>
    </section>
  `;
  arenaPanelEl.appendChild(arenaHud);

  const camDot = camTopBar.querySelector('[data-cam-dot]');
  const camBadge = camTopBar.querySelector('[data-cam-badge]');
  const fpsPill = camTopBar.querySelector('[data-fps-pill]');
  const gestureCard = arenaHud.querySelector('[data-gesture-card]');
  const gestureText = arenaHud.querySelector('[data-gesture-text]');
  const progressFill = arenaHud.querySelector('[data-progress-fill]');
  const handsCount = arenaHud.querySelector('[data-hands-count]');
  const hand0Chip = arenaHud.querySelector('[data-hand-0]');
  const hand1Chip = arenaHud.querySelector('[data-hand-1]');
  const toggleBtn = arenaHud.querySelector('[data-toggle-btn]');
  const statusText = arenaHud.querySelector('[data-status-text]');

  toggleBtn.addEventListener('click', () => {
    if (typeof onToggleCamera === 'function') {
      onToggleCamera();
    }
  });

  let lastGestureClass = '';

  function setBorderClass(nextClass) {
    if (lastGestureClass) {
      cameraPanelEl.classList.remove(lastGestureClass);
      gestureCard.classList.remove(lastGestureClass);
    }
    if (nextClass) {
      cameraPanelEl.classList.add(nextClass);
      gestureCard.classList.add(nextClass);
    }
    lastGestureClass = nextClass;
  }

  return {
    setCameraState({ state, message, delegate }) {
      const isLive = state === 'live';
      const isLoading = state === 'loading';
      const isError = state === 'error';

      camDot.classList.toggle('live', isLive);
      camDot.classList.toggle('error', isError);
      placeholder.classList.toggle('hidden', isLive);

      if (isLoading) {
        camBadge.textContent = 'LOADING';
        toggleBtn.disabled = true;
        toggleBtn.textContent = 'Đang tải...';
        toggleBtn.classList.remove('active');
      } else if (isLive) {
        camBadge.textContent = delegate ? `LIVE • ${delegate}` : 'LIVE';
        toggleBtn.disabled = false;
        toggleBtn.textContent = 'Tắt Camera';
        toggleBtn.classList.add('active');
      } else {
        camBadge.textContent = isError ? 'ERROR' : 'OFFLINE';
        toggleBtn.disabled = false;
        toggleBtn.textContent = 'Bật Camera';
        toggleBtn.classList.remove('active');
      }

      statusText.classList.toggle('error', isError);
      statusText.textContent = message || (isLive ? 'Đang theo dõi 2 bàn tay' : 'Sẵn sàng');
    },

    update(visionState, fps) {
      const meta = GESTURE_META[visionState.activeGesture] || GESTURE_META.NONE;
      gestureText.textContent = meta.label;
      setBorderClass(meta.className);

      const pct = Math.round((visionState.holdProgress || 0) * 100);
      progressFill.style.width = `${pct}%`;

      handsCount.textContent = `Tay: ${visionState.handsDetected}/2`;
      hand0Chip.textContent = `Tay 1: ${
        visionState.handStates[0] ? HAND_LABELS[visionState.handStates[0]] : '—'
      }`;
      hand1Chip.textContent = `Tay 2: ${
        visionState.handStates[1] ? HAND_LABELS[visionState.handStates[1]] : '—'
      }`;

      fpsPill.textContent = `${fps} FPS`;
    }
  };
}
