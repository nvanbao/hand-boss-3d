/**
 * Quản lý trạng thái toàn cục (INTRO, TUTORIAL, BATTLE, RESULT) và thông số trận đấu.
 */
const PLAYER_MAX_HP = 100;
const BOSS_MAX_HP = 1000;

export function createStateManager() {
  let state = 'INTRO';
  const listeners = new Set();

  const stats = {
    playerHp: PLAYER_MAX_HP,
    playerMaxHp: PLAYER_MAX_HP,
    bossHp: BOSS_MAX_HP,
    bossMaxHp: BOSS_MAX_HP,
    battleStartMs: 0,
    battleDurationSec: 0,
    parryCount: 0,
    attackCount: 0,
    ultimateCount: 0,
    gestureSuccess: 0,
    gestureTotal: 0,
    winner: null
  };

  function emit(prev) {
    for (const listener of listeners) {
      listener(state, prev, stats);
    }
  }

  return {
    getState() {
      return state;
    },
    getStats() {
      return stats;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setState(next) {
      if (next === state) return;
      const prev = state;
      state = next;
      emit(prev);
    },
    resetBattle(nowMs = performance.now()) {
      stats.playerHp = PLAYER_MAX_HP;
      stats.bossHp = BOSS_MAX_HP;
      stats.battleStartMs = nowMs;
      stats.battleDurationSec = 0;
      stats.parryCount = 0;
      stats.attackCount = 0;
      stats.ultimateCount = 0;
      stats.gestureSuccess = 0;
      stats.gestureTotal = 0;
      stats.winner = null;
    },
    finishBattle(winner, nowMs = performance.now()) {
      stats.winner = winner;
      stats.battleDurationSec = Math.max(
        1,
        Math.round(((nowMs - stats.battleStartMs) / 1000) * 10) / 10
      );
      this.setState('RESULT');
    },
    damageBoss(amount) {
      stats.bossHp = Math.max(0, stats.bossHp - amount);
      return stats.bossHp;
    },
    damagePlayer(amount) {
      stats.playerHp = Math.max(0, stats.playerHp - amount);
      return stats.playerHp;
    },
    recordGesture(success) {
      stats.gestureTotal += 1;
      if (success) stats.gestureSuccess += 1;
    },
    computeRank() {
      const accuracy =
        stats.gestureTotal > 0
          ? Math.round((stats.gestureSuccess / stats.gestureTotal) * 100)
          : 100;

      if (stats.winner !== 'PLAYER') {
        return { rank: 'B', accuracy };
      }

      let score = 0;
      if (stats.battleDurationSec <= 25) score += 3;
      else if (stats.battleDurationSec <= 45) score += 2;
      else score += 1;

      if (stats.parryCount >= 2) score += 3;
      else if (stats.parryCount >= 1) score += 2;

      if (accuracy >= 80) score += 2;
      else if (accuracy >= 60) score += 1;

      const rank = score >= 6 ? 'S' : score >= 4 ? 'A' : 'B';
      return { rank, accuracy };
    }
  };
}
