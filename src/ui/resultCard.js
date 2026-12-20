/**
 * Bảng tổng kết xếp hạng S / A / B thiết kế khung dọc dễ chụp màn hình / chia sẻ.
 */
export function createResultCard(containerEl, { onPlayAgain }) {
  const el = document.createElement('section');
  el.className = 'overlay-screen result-screen hidden';
  el.innerHTML = `
    <div class="result-card">
      <span class="intro-badge" data-result-badge>KẾT THÚC</span>
      <div class="result-rank" data-result-rank>S</div>
      <h2 class="result-heading" data-result-heading>Chiến thắng!</h2>
      <div class="result-stats">
        <div class="stat-box">
          <div class="stat-val" data-stat-time>0s</div>
          <div class="stat-lbl">Thời gian</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" data-stat-parry>0</div>
          <div class="stat-lbl">Parry chuẩn</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" data-stat-acc>100%</div>
          <div class="stat-lbl">Độ chính xác</div>
        </div>
      </div>
      <div class="result-actions">
        <button type="button" class="btn-primary" data-replay-btn>Chơi lại</button>
        <button type="button" class="btn-ghost" data-share-btn>Sao chép thành tích</button>
      </div>
      <div class="result-copy-note" data-copy-note></div>
    </div>
  `;
  containerEl.appendChild(el);

  const badgeEl = el.querySelector('[data-result-badge]');
  const rankEl = el.querySelector('[data-result-rank]');
  const headingEl = el.querySelector('[data-result-heading]');
  const timeEl = el.querySelector('[data-stat-time]');
  const parryEl = el.querySelector('[data-stat-parry]');
  const accEl = el.querySelector('[data-stat-acc]');
  const replayBtn = el.querySelector('[data-replay-btn]');
  const shareBtn = el.querySelector('[data-share-btn]');
  const copyNote = el.querySelector('[data-copy-note]');

  let latestShareText = '';

  replayBtn.addEventListener('click', () => {
    if (typeof onPlayAgain === 'function') onPlayAgain();
  });

  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(latestShareText);
      copyNote.textContent = 'Đã sao chép thành tích để khoe bạn bè!';
    } catch {
      copyNote.textContent = latestShareText;
    }
  });

  return {
    show(stats, { rank, accuracy }) {
      const won = stats.winner === 'PLAYER';
      badgeEl.textContent = won ? 'VICTORY' : 'DEFEATED';
      headingEl.textContent = won ? 'Bạn đã hạ gục Cyber Titan!' : 'Cyber Titan đã thắng';
      rankEl.textContent = rank;
      rankEl.className = `result-rank rank-${rank}`;

      timeEl.textContent = `${stats.battleDurationSec}s`;
      parryEl.textContent = `${stats.parryCount}`;
      accEl.textContent = `${accuracy}%`;
      copyNote.textContent = '';

      latestShareText = `Cyber Hand-Gesture 3D • Rank ${rank} | ${stats.battleDurationSec}s | ${stats.parryCount} Parry | ${accuracy}% chuẩn xác`;
      el.classList.remove('hidden');
    },
    hide() {
      el.classList.add('hidden');
    }
  };
}
