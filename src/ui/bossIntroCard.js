import { heraldry, sealIcon } from './bossHeraldry.js';
import { playBossSplash } from '../audio/uiSFX.js';

const THREAT_STARS = {
  sand: '★★☆☆☆',
  frost: '★★★☆☆',
  oni: '★★★★☆',
  storm: '★★★★☆',
  void: '★★★★★',
  abyss: '★★★★★+'
};

/**
 * Keep the title outside the centre of the entrance choreography.
 * Clear it before the first telegraph.
 */
export function createBossIntroCard(parentEl) {
  if (typeof document === 'undefined' || !parentEl) {
    return { show() {}, hide() {} };
  }

  const root = document.createElement('div');
  root.className = 'boss-intro-splash';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="boss-splash-slash"></div>
    <div class="boss-splash-inner">
      <div class="boss-splash-crest" data-splash-crest></div>
      <div class="boss-splash-copy">
        <span class="boss-splash-kicker" data-splash-kicker>THỦ LĨNH</span>
        <strong class="boss-splash-name" data-splash-name></strong>
        <div class="boss-splash-sub">
          <span data-splash-title></span>
          <em data-splash-stars></em>
        </div>
      </div>
    </div>
  `;
  parentEl.appendChild(root);

  const crestEl = root.querySelector('[data-splash-crest]');
  const kickerEl = root.querySelector('[data-splash-kicker]');
  const nameEl = root.querySelector('[data-splash-name]');
  const titleEl = root.querySelector('[data-splash-title]');
  const starsEl = root.querySelector('[data-splash-stars]');
  let hideTimer = null;

  return {
    show(stage) {
      if (!stage) return;
      clearTimeout(hideTimer);
      const crest = heraldry[stage.id] || heraldry.oni;
      root.style.setProperty('--realm', crest.tint);
      crestEl.innerHTML = sealIcon(stage.id);
      kickerEl.textContent = `${stage.area.toUpperCase()} · ${stage.hp} HP`;
      nameEl.textContent = stage.boss.toUpperCase();
      titleEl.textContent = crest.title;
      starsEl.textContent = THREAT_STARS[stage.id] || '★★★☆☆';

      root.classList.remove('active');
      void root.offsetWidth;
      root.classList.add('active');
      playBossSplash();

      hideTimer = setTimeout(() => {
        root.classList.remove('active');
      }, 1560);
    },
    hide() {
      clearTimeout(hideTimer);
      root.classList.remove('active');
    }
  };
}
