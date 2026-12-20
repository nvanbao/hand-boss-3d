/**
 * Hướng dẫn nhanh 5 giây bằng 3 icon cử chỉ. Làm đúng thế nào icon sáng xanh -> vào trận.
 */
export function createMicroTutorial(containerEl, { onComplete }) {
  const el = document.createElement('section');
  el.className = 'overlay-screen tutorial-screen hidden';
  el.innerHTML = `
    <h2 class="tutorial-title">Thử nhanh 3 thế tay</h2>
    <div class="tutorial-grid">
      <div class="tutorial-card" data-card="DOUBLE_PINCH">
        <span class="tutorial-emoji">👌</span>
        <span class="tutorial-name">Attack</span>
        <span class="tutorial-desc">2 tay chụm</span>
      </div>
      <div class="tutorial-card" data-card="DOUBLE_FIST">
        <span class="tutorial-emoji">✊</span>
        <span class="tutorial-name">Guard / Parry</span>
        <span class="tutorial-desc">2 nắm gần nhau</span>
      </div>
      <div class="tutorial-card" data-card="DOUBLE_OPEN_PALM">
        <span class="tutorial-emoji">🖐</span>
        <span class="tutorial-name">Ultimate</span>
        <span class="tutorial-desc">2 tay xòe</span>
      </div>
    </div>
    <button type="button" class="btn-ghost" data-skip-btn>Vào trận ngay</button>
  `;
  containerEl.appendChild(el);

  const cards = {
    DOUBLE_PINCH: el.querySelector('[data-card="DOUBLE_PINCH"]'),
    DOUBLE_FIST: el.querySelector('[data-card="DOUBLE_FIST"]'),
    DOUBLE_OPEN_PALM: el.querySelector('[data-card="DOUBLE_OPEN_PALM"]')
  };
  const skipBtn = el.querySelector('[data-skip-btn]');
  const doneSet = new Set();
  let autoTimer = null;

  skipBtn.addEventListener('click', () => {
    if (autoTimer) clearTimeout(autoTimer);
    onComplete?.();
  });

  return {
    show() {
      doneSet.clear();
      Object.values(cards).forEach((card) => card.classList.remove('done'));
      el.classList.remove('hidden');
    },
    hide() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
      el.classList.add('hidden');
    },
    recordGesture(activeGesture) {
      if (!cards[activeGesture] || doneSet.has(activeGesture)) return;
      doneSet.add(activeGesture);
      cards[activeGesture].classList.add('done');

      if (doneSet.size === 3 && !autoTimer) {
        autoTimer = setTimeout(() => {
          autoTimer = null;
          onComplete?.();
        }, 500);
      }
    }
  };
}
