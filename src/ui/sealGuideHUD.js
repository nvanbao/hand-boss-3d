/**
 * Huy hiệu minh họa thế tay Kết Ấn Naruto (HORSE / RAM / BIRD)
 * tự động bật sáng khi Thanh Nộ đạt Nấc 1 / Nấc 2 / Nấc 3 để người chơi nhìn là biết làm ngay!
 */
const SEAL_SVG = {
  1: {
    title: 'NẤC 1 • HORSE (Ngọ)',
    hint: '2 ngón trỏ chụm đỉnh ▲ • 160 DMG',
    color: '#22d3ee',
    svg: `<svg viewBox="0 0 80 56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 48 L24 30 L40 8 L56 30 L62 48" />
      <path d="M24 38 H56 M28 45 H52" opacity="0.65"/>
      <circle cx="40" cy="8" r="3" fill="currentColor"/>
    </svg>`
  },
  2: {
    title: 'NẤC 2 • RAM (Mùi)',
    hint: '1 tay dựng 2 ngón | 1 tay ôm • 310 DMG',
    color: '#fbbf24',
    svg: `<svg viewBox="0 0 80 56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M36 46 V10 M44 46 V10" />
      <rect x="24" y="30" width="32" height="18" rx="6" fill="rgba(251,191,36,0.2)"/>
      <circle cx="40" cy="9" r="3" fill="currentColor"/>
    </svg>`
  },
  3: {
    title: 'NẤC 3 • BIRD (Dậu MAX)',
    hint: '2 bàn tay duỗi chụm chóp • 520 DMG',
    color: '#e879f9',
    svg: `<svg viewBox="0 0 80 56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 46 L40 8 L68 46" />
      <path d="M22 46 L40 16 L58 46" opacity="0.78"/>
      <path d="M30 46 L40 26 L50 46" opacity="0.55"/>
      <circle cx="40" cy="8" r="3.5" fill="currentColor"/>
    </svg>`
  }
};

export function createSealGuideHUD(containerEl) {
  const el = document.createElement('div');
  el.className = 'seal-guide hidden';
  el.innerHTML = `
    <div class="seal-guide-icon" data-seal-icon></div>
    <div class="seal-guide-meta">
      <strong data-seal-title></strong>
      <small data-seal-hint></small>
    </div>
  `;
  containerEl.appendChild(el);

  const iconEl = el.querySelector('[data-seal-icon]');
  const titleEl = el.querySelector('[data-seal-title]');
  const hintEl = el.querySelector('[data-seal-hint]');
  let lastTier = 0;

  return {
    update(rage = 0) {
      const tier = Math.min(3, Math.floor(rage / 100));
      if (tier === lastTier) return;
      lastTier = tier;
      if (tier <= 0) {
        el.classList.add('hidden');
        return;
      }
      const meta = SEAL_SVG[tier];
      el.style.setProperty('--seal-color', meta.color);
      iconEl.innerHTML = meta.svg;
      titleEl.textContent = meta.title;
      hintEl.textContent = meta.hint;
      el.classList.remove('hidden');
    }
  };
}
