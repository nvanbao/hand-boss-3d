import { playAchievementPing } from '../audio/uiSFX.js';

/**
 * Live slide-in micro-achievement & milestone toasts during combat.
 * Deduplicates per match via `id` so streaks feel rewarding without spamming.
 */
export function createAchievementToasts(parentEl) {
  if (typeof document === 'undefined' || !parentEl) {
    return { push() {}, reset() {} };
  }

  const stack = document.createElement('div');
  stack.className = 'achieve-stack';
  stack.setAttribute('aria-live', 'polite');
  parentEl.appendChild(stack);

  const earned = new Set();

  return {
    reset() {
      earned.clear();
      stack.replaceChildren();
    },
    push({ id, icon = '⚡', title, subtitle = '', tone = 'cyan' } = {}) {
      if (!title) return;
      if (id) {
        if (earned.has(id)) return;
        earned.add(id);
      }

      while (stack.children.length >= 2) {
        stack.firstElementChild?.remove();
      }

      const toast = document.createElement('div');
      toast.className = `achieve-toast tone-${tone}`;
      toast.innerHTML = `
        <span class="achieve-icon" aria-hidden="true">${icon}</span>
        <div class="achieve-copy">
          <strong></strong>
          <small></small>
        </div>
      `;
      toast.querySelector('strong').textContent = title;
      toast.querySelector('small').textContent = subtitle;
      stack.appendChild(toast);
      playAchievementPing();

      setTimeout(() => {
        toast.classList.add('leaving');
        setTimeout(() => toast.remove(), 260);
      }, 2350);
    }
  };
}
