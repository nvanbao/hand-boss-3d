/**
 * Boss AI chu kỳ rõ ràng:
 * idle -> telegraph (1.5s báo hiệu đỏ) -> attack (cửa sổ Parry 0.35s) -> recover (hoặc stunned nếu bị Parry).
 */
const TELEGRAPH_DURATION = 1.5;
const ATTACK_PARRY_WINDOW = 0.35;
const RECOVER_DURATION = 1.6;
const STUNNED_DURATION = 1.6;

export function createBossAI({
  onTelegraphStart,
  onTelegraphTick,
  onAttackStart,
  onAttackImpact,
  onParried,
  onStateChange
} = {}) {
  let state = 'idle';
  let timer = 1.8;
  let running = false;
  let parriedThisAttack = false;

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
      return running && state === 'attack' && !parriedThisAttack;
    },
    reset() {
      running = false;
      parriedThisAttack = false;
      timer = 1.8;
      setState('idle');
    },
    start() {
      running = true;
      parriedThisAttack = false;
      timer = 1.8;
      setState('idle');
    },
    stop() {
      running = false;
      setState('idle');
    },
    attemptParry() {
      if (running && state === 'attack' && !parriedThisAttack) {
        parriedThisAttack = true;
        timer = STUNNED_DURATION;
        setState('stunned');
        if (typeof onParried === 'function') {
          onParried(130);
        }
        return true;
      }
      return false;
    },
    update(dt) {
      if (!running) return;

      timer -= dt;

      if (state === 'telegraph' && typeof onTelegraphTick === 'function') {
        const progress = Math.min(
          1,
          Math.max(0, 1 - timer / TELEGRAPH_DURATION)
        );
        onTelegraphTick(progress);
      }

      if (timer > 0) return;

      if (state === 'idle' || state === 'recover' || state === 'stunned') {
        parriedThisAttack = false;
        timer = TELEGRAPH_DURATION;
        setState('telegraph');
        if (typeof onTelegraphStart === 'function') {
          onTelegraphStart(TELEGRAPH_DURATION);
        }
      } else if (state === 'telegraph') {
        timer = ATTACK_PARRY_WINDOW;
        setState('attack');
        if (typeof onAttackStart === 'function') {
          onAttackStart(ATTACK_PARRY_WINDOW);
        }
      } else if (state === 'attack') {
        if (!parriedThisAttack && typeof onAttackImpact === 'function') {
          onAttackImpact(20);
        }
        timer = RECOVER_DURATION;
        setState('recover');
      }
    }
  };
}
