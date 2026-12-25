import { planAttack } from '../core/bossPatterns.js';

export function createBossAI(handlers = {}) {
  let state = 'idle';
  let timer = 0;
  let running = false;
  let attack = null;
  let index = 0;
  let phaseTwo = false;

  function enter(next, duration) {
    timer = duration;
    if (state !== next) {
      state = next;
      handlers.onStateChange?.(next);
    }
  }

  function reset() {
    running = false;
    index = 0;
    phaseTwo = false;
    attack = null;
    enter('idle',1.8);
  }

  function isInParryWindow() {
    return running && state === 'attack' && !!attack.parry;
  }

  return {
    getState: () => state,
    isInParryWindow,
    reset,
    stop: reset,
    start() {
      reset();
      running = true;
    },
    attemptParry() {
      if (!isInParryWindow()) return false;
      enter('stunned',1.6);
      handlers.onParried?.();
      return true;
    },
    sliceBolt() {
      if (!isInParryWindow()) return false;
      enter('recover',attack.recovery);
      return true;
    },
    update(dt, enraged, target, boss) {
      if (!running) return;
      // React quickly to awakening, without cancelling a marked hit or a stun.
      if (enraged && !phaseTwo && (state === 'idle' || state === 'recover')) {
        timer = Math.min(timer,.14);
      }
      timer -= dt;
      if (state === 'telegraph') {
        handlers.onTelegraphTick?.(Math.min(1,1-timer/attack.windup));
      }
      if (timer > 0) return;

      if (state === 'telegraph') {
        enter('attack',attack.flight);
        handlers.onAttackStart?.(attack);
      } else if (state === 'attack') {
        enter('recover',attack.recovery);
        handlers.onAttackImpact?.(attack);
      } else {
        // Finish the marked attack before switching patterns.
        if (phaseTwo !== enraged) {
          phaseTwo = enraged;
          index = 0;
        }
        attack = planAttack(index++,phaseTwo,target,boss);
        enter('telegraph',attack.windup);
        handlers.onTelegraphStart?.(attack);
      }
    }
  };
}
