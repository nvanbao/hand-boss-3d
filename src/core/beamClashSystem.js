/**
 * Màn "Đọ Chưởng" điện ảnh (Kamehameha Beam Clash) khi Boss xuống <= 25% máu.
 * Người chơi xòe 2 tay (hoặc vung tay chém) để đẩy ngược điểm giao nhau về phía Boss!
 */
export function createBeamClashSystem() {
  let active = false;
  let triggeredOnce = false;
  let balance = 0.45; // 0 = Boss thắng, 1 = Player thắng

  return {
    isActive() {
      return active;
    },
    hasTriggered() {
      return triggeredOnce;
    },
    getBalance() {
      return balance;
    },
    shouldTrigger(bossHp, bossMaxHp) {
      return (
        !active &&
        !triggeredOnce &&
        bossHp > 0 &&
        bossHp / Math.max(bossMaxHp, 1) <= 0.25
      );
    },
    start() {
      active = true;
      triggeredOnce = true;
      balance = 0.45;
    },
    reset() {
      active = false;
      triggeredOnce = false;
      balance = 0.45;
    },
    update(dt, { isPushing = false, slashed = false } = {}) {
      if (!active) {
        return { active: false, balance, outcome: 'NONE' };
      }

      // Boss đẩy về phía người chơi, người chơi đẩy ngược lại
      balance -= 0.24 * dt;
      if (isPushing) {
        balance += 0.56 * dt;
      }
      if (slashed) {
        balance += 0.14;
      }

      balance = Math.min(1, Math.max(0, balance));

      if (balance >= 1) {
        active = false;
        return { active: false, balance: 1, outcome: 'PLAYER_WIN' };
      }
      if (balance <= 0) {
        active = false;
        return { active: false, balance: 0, outcome: 'BOSS_WIN' };
      }
      return { active: true, balance, outcome: 'NONE' };
    }
  };
}
