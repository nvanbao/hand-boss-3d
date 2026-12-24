/**
 * Hệ thống Thanh Nộ 3 Nấc (0 -> 300).
 * Đầy 1 / 2 / 3 nấc khi kết ấn sẽ tiêu hết số nấc đang có và tung chiêu mạnh tương ứng!
 */
export const MAX_RAGE = 300;
export const RAGE_PER_TIER = 100;

export const RAGE_TIERS = [
  null,
  { tier: 1, name: 'KẾT ẤN • NHẤT THỨC', damage: 150, heal: 0, breakShield: false, banner: 'parry' },
  { tier: 2, name: 'KẾT ẤN • NHỊ THỨC', damage: 290, heal: 0, breakShield: true, banner: 'ultimate' },
  { tier: 3, name: 'KẾT ẤN • TAM THỨC (MAX)', damage: 480, heal: 20, breakShield: true, banner: 'ultimate' }
];

export function createRageSystem() {
  let rage = 0;

  return {
    getValue: () => rage,
    getTier: () => Math.floor(rage / RAGE_PER_TIER),
    getMax: () => MAX_RAGE,
    reset() {
      rage = 0;
    },
    add(amount) {
      rage = Math.min(MAX_RAGE, Math.max(0, rage + amount));
      return rage;
    },
    consume() {
      const tier = Math.floor(rage / RAGE_PER_TIER);
      if (tier <= 0) return null;
      rage = 0;
      return RAGE_TIERS[tier];
    }
  };
}
