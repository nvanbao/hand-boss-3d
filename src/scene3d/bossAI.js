/**
 * Logic Boss & chu kỳ Telegraph 3D (có cửa sổ Parry & Phase 2 khi HP < 50%).
 */
export function createBossAI({
  onTelegraphStart,
  onStrikeStart,
  onStrikeImpact,
  onParried,
  onStateChange
} = {}) {
  let state = 'IDLE';
  let timer = 2.0;
  let running = false;
  let parriedThisStrike = false;

  function setState(next) {
    if (state === next) return;
    state = next;
    if (typeof onStateChange === 'function') {
      onStateChange(state);
    }
  }

  return {
    getState() {
      return state;
    },
    isInParryWindow() {
      return state === 'STRIKE' && !parriedThisStrike;
    },
    reset() {
      running = false;
      parriedThisStrike = false;
      timer = 1.9;
      setState('IDLE');
    },
    start() {
      running = true;
      parriedThisStrike = false;
      timer = 1.8;
      setState('IDLE');
    },
    stop() {
      running = false;
      setState('IDLE');
    },
    attemptParry() {
      if (running && state === 'STRIKE' && !parriedThisStrike) {
        parriedThisStrike = true;
        timer = 1.65;
        setState('STUNNED');
        if (typeof onParried === 'function') {
          onParried(120);
        }
        return true;
      }
      return false;
    },
    update(dt, bossHpRatio = 1) {
      if (!running) return;

      const phase2 = bossHpRatio < 0.5;
      timer -= dt;
      if (timer > 0) return;

      if (state === 'IDLE' || state === 'RECOVER' || state === 'STUNNED') {
        parriedThisStrike = false;
        const telegraphDur = phase2 ? 1.0 : 1.3;
        timer = telegraphDur;
        setState('TELEGRAPH');
        if (typeof onTelegraphStart === 'function') {
          onTelegraphStart({ phase2, duration: telegraphDur });
        }
      } else if (state === 'TELEGRAPH') {
        timer = 0.42;
        setState('STRIKE');
        if (typeof onStrikeStart === 'function') {
          onStrikeStart({ phase2, duration: 0.42 });
        }
      } else if (state === 'STRIKE') {
        if (!parriedThisStrike && typeof onStrikeImpact === 'function') {
          onStrikeImpact(phase2 ? 22 : 16);
        }
        timer = phase2 ? 1.45 : 2.1;
        setState('RECOVER');
      }
    }
  };
}
