/**
 * Landing Page tương tác: hiển thị nền sàn đấu 3D, nút "BẬT CAMERA & CHIẾN",
 * và yêu cầu giơ 2 bàn tay để tự động vào trận.
 */
export function createLandingIntro(containerEl, { onStartCamera }) {
  const el = document.createElement('section');
  el.className = 'overlay-screen intro-screen';
  el.innerHTML = `
    <span class="intro-badge">Real-time Hand Gesture 3D</span>
    <h1 class="intro-title">Cyber Boss Battle</h1>
    <p class="intro-sub">
      Điều khiển bằng 2 bàn tay trực tiếp qua Camera.<br />
      👌 Chụm bắn năng lượng • ✊ Nắm đỡ / Parry • 🖐 Xòe bắn Laser Ultimate
    </p>
    <button type="button" class="btn-primary" data-start-btn>Bật Camera &amp; Chiến</button>
    <div class="intro-hand-prompt hidden" data-hand-prompt>
      <div class="intro-prompt-text">✋ Giơ 2 bàn tay lên để vào trận!</div>
      <div class="progress-track">
        <div class="progress-fill" data-ready-fill></div>
      </div>
    </div>
    <p class="intro-error" data-intro-error></p>
  `;
  containerEl.appendChild(el);

  const startBtn = el.querySelector('[data-start-btn]');
  const handPrompt = el.querySelector('[data-hand-prompt]');
  const readyFill = el.querySelector('[data-ready-fill]');
  const errorText = el.querySelector('[data-intro-error]');

  startBtn.addEventListener('click', () => {
    if (typeof onStartCamera === 'function') {
      onStartCamera();
    }
  });

  return {
    show() {
      el.classList.remove('hidden');
    },
    hide() {
      el.classList.add('hidden');
    },
    setLoading(loading) {
      startBtn.disabled = loading;
      startBtn.textContent = loading ? 'Đang mở Camera...' : 'Bật Camera & Chiến';
    },
    setError(message) {
      errorText.textContent = message || '';
    },
    setCameraReady(ready) {
      startBtn.style.display = ready ? 'none' : '';
      handPrompt.classList.toggle('hidden', !ready);
    },
    setReadyProgress(ratio) {
      const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
      readyFill.style.width = `${pct}%`;
    }
  };
}
