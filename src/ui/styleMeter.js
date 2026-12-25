import { playStyleRankUp } from '../audio/uiSFX.js';

/**
 * DMC / Zenless Zone Zero Style Rank Meter:
 * D (DOPE) -> C (COOL) -> B (BRUTAL) -> A (APEX) -> S (SAVAGE) -> SS (SUPREME) -> SSS (CYBER GOD)
 */
const TIERS = [
  { min: 2, grade: 'D', title: 'DOPE', key: 'd' },
  { min: 4, grade: 'C', title: 'COOL', key: 'c' },
  { min: 7, grade: 'B', title: 'BRUTAL', key: 'b' },
  { min: 11, grade: 'A', title: 'APEX', key: 'a' },
  { min: 16, grade: 'S', title: 'SAVAGE', key: 's' },
  { min: 22, grade: 'SS', title: 'SUPREME', key: 'ss' },
  { min: 30, grade: 'SSS', title: 'CYBER GOD', key: 'sss' }
];

export function resolveStyleTier(combo) {
  let picked = null;
  for (let i = 0; i < TIERS.length; i += 1) {
    if (combo >= TIERS[i].min) picked = { ...TIERS[i], index: i };
  }
  return picked;
}

export function createStyleMeter(parentEl) {
  if (typeof document === 'undefined' || !parentEl) {
    return {
      reset() {},
      setCombo() {},
      setDecay() {},
      pushCallout() {},
      getStats: () => ({ maxCombo: 0, maxStyle: 'D' })
    };
  }

  const root = document.createElement('aside');
  root.className = 'style-meter hidden';
  root.setAttribute('aria-live', 'polite');
  root.innerHTML = `
    <div class="style-rank-head">
      <span class="style-grade" data-style-grade>D</span>
      <div class="style-meta">
        <strong class="style-slogan" data-style-slogan>DOPE</strong>
        <span class="style-hits" data-style-hits>0 HITS</span>
      </div>
    </div>
    <div class="style-decay-track"><div class="style-decay-fill" data-style-decay></div></div>
    <div class="style-callout" data-style-callout></div>
  `;
  parentEl.appendChild(root);

  const gradeEl = root.querySelector('[data-style-grade]');
  const sloganEl = root.querySelector('[data-style-slogan]');
  const hitsEl = root.querySelector('[data-style-hits]');
  const decayEl = root.querySelector('[data-style-decay]');
  const calloutEl = root.querySelector('[data-style-callout]');

  let currentCombo = 0;
  let currentTierIdx = -1;
  let maxCombo = 0;
  let maxStyle = 'D';
  let maxTierIdx = -1;
  let calloutTimer = null;

  return {
    reset() {
      currentCombo = 0;
      currentTierIdx = -1;
      maxCombo = 0;
      maxStyle = 'D';
      maxTierIdx = -1;
      clearTimeout(calloutTimer);
      calloutEl.textContent = '';
      calloutEl.classList.remove('show');
      decayEl.style.width = '0%';
      root.className = 'style-meter hidden';
    },
    setCombo(count) {
      currentCombo = Math.max(0, count | 0);
      if (currentCombo > maxCombo) maxCombo = currentCombo;
      const tier = resolveStyleTier(currentCombo);
      if (!tier) {
        currentTierIdx = -1;
        root.classList.add('hidden');
        return;
      }
      if (tier.index > maxTierIdx) {
        maxTierIdx = tier.index;
        maxStyle = tier.grade;
      }
      const upgraded = tier.index > currentTierIdx && currentTierIdx >= 0;
      currentTierIdx = tier.index;

      gradeEl.textContent = tier.grade;
      sloganEl.textContent = tier.title;
      hitsEl.textContent = `${currentCombo} HIT${currentCombo > 1 ? 'S' : ''}`;
      root.dataset.tier = tier.key;
      root.classList.remove('hidden', 'pop', 'rank-up');
      void root.offsetWidth;
      root.classList.add('pop');
      if (upgraded) {
        root.classList.add('rank-up');
        playStyleRankUp(tier.index);
      }
    },
    setDecay(ratio) {
      const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
      decayEl.style.width = `${pct}%`;
    },
    pushCallout(label, accent = 'cyan') {
      if (!label) return;
      clearTimeout(calloutTimer);
      calloutEl.textContent = label;
      calloutEl.dataset.accent = accent;
      calloutEl.classList.remove('show');
      void calloutEl.offsetWidth;
      calloutEl.classList.add('show');
      calloutTimer = setTimeout(() => {
        calloutEl.classList.remove('show');
      }, 1050);
    },
    getStats() {
      return { maxCombo, maxStyle };
    }
  };
}
