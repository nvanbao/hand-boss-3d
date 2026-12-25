/**
 * Hướng dẫn nhanh 5 giây bằng 3 icon cử chỉ. Làm đúng thế nào icon sáng xanh -> vào trận.
 */
export function createMicroTutorial(containerEl, { onComplete }) {
  const el = document.createElement('section');
  el.className = 'overlay-screen tutorial-screen hidden';
  el.innerHTML = `
    <h2 class="tutorial-title" data-move-guide></h2>
    <p>✌ Giữ V rồi dịch tay theo 8 hướng · Nâng tiến, hạ lùi</p>
    <p>Hất nhanh từ tâm để lướt · Khép ngón để dừng</p>
    <p data-fight-guide></p>
    <p>Nộ · Hai tay cùng giơ trỏ (I), trỏ + út (II) hoặc trỏ + giữa + áp út (III). Giữ 0,26 giây.</p>
    <div class="tutorial-grid">
      <div class="tutorial-card" data-card="DOUBLE_PINCH">
        <span class="tutorial-emoji">✌</span>
        <span class="tutorial-name">Kéo</span>
        <span class="tutorial-desc">Giữ V để đánh</span>
      </div>
      <div class="tutorial-card" data-card="DOUBLE_FIST">
        <span class="tutorial-emoji">✊</span>
        <span class="tutorial-name">Búa</span>
        <span class="tutorial-desc">Nắm để đỡ</span>
      </div>
      <div class="tutorial-card" data-card="DOUBLE_OPEN_PALM">
        <span class="tutorial-emoji">🖐</span>
        <span class="tutorial-name">Bao</span>
        <span class="tutorial-desc">Giữ xòe để tung chiêu</span>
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
    show(swapped) {
      el.querySelector('[data-move-guide]').textContent = (swapped ? 'Tay phải' : 'Tay trái')+' · Di chuyển';
      el.querySelector('[data-fight-guide]').textContent = (swapped ? 'Tay trái' : 'Tay phải')+' · Vung chữ V để chém mạnh hoặc bắn loạt';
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
