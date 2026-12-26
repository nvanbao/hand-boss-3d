/**
 * Anime-style Finisher Impact Frame + Radial Speed Lines + Giant Skill Title (Genshin / Demon Slayer vibe),
 * plus lightweight rhythm-hit pulse cue ("NHỊP CHUẨN!").
 * Zero px units in CSS; safe in Node test environments without DOM.
 */
export function createFinisherFX(parent) {
  if (typeof document === 'undefined' || !parent) {
    return { trigger() {}, triggerBeat() {}, reset() {} };
  }

  const root = document.createElement('div');
  root.className = 'finisher-overlay';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="finisher-lines"></div>
    <div class="finisher-flash"></div>
    <div class="finisher-bar top"></div>
    <div class="finisher-bar bottom"></div>
    <div class="finisher-title">
      <small>KẾT LIỄU · ẤN NỘ III</small>
      <strong></strong>
    </div>
  `;
  parent.appendChild(root);

  const subtitleEl = root.querySelector('small');
  const titleEl = root.querySelector('strong');
  const beatEl = document.createElement('div');
  beatEl.className = 'rhythm-beat-cue';
  beatEl.textContent = 'NHỊP CHUẨN +20%';
  parent.appendChild(beatEl);

  let timer = 0;
  let beatTimer = 0;

  return {
    reset() {
      clearTimeout(timer);
      clearTimeout(beatTimer);
      root.classList.remove('active', 'hero-fox', 'hero-hawk', 'hero-flame');
      beatEl.classList.remove('active');
    },
    trigger(skillName = 'THIÊN HỒ', heroId = 'fox', durationMs = 2350, subtitle = 'KẾT LIỄU · LINH THÚ') {
      clearTimeout(timer);
      subtitleEl.textContent = subtitle.toUpperCase();
      titleEl.textContent = skillName.toUpperCase();
      root.style.setProperty('--finisher-ms', `${Math.max(1100, durationMs)}ms`);
      root.classList.remove('active', 'hero-fox', 'hero-hawk', 'hero-flame');
      void root.offsetWidth; // restart CSS keyframe burst cleanly
      root.classList.add('active', heroId === 'flame' ? 'hero-flame' : heroId === 'hawk' ? 'hero-hawk' : 'hero-fox');
      timer = setTimeout(() => {
        root.classList.remove('active');
      }, durationMs);
    },
    triggerBeat() {
      clearTimeout(beatTimer);
      beatEl.classList.remove('active');
      void beatEl.offsetWidth;
      beatEl.classList.add('active');
      beatTimer = setTimeout(() => {
        beatEl.classList.remove('active');
      }, 420);
    }
  };
}
