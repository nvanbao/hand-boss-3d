/**
 * Hệ thống Thanh Nộ 3 Nấc (0 -> 300) gắn với 3 Ấn Naruto người dùng chọn:
 *  - Nấc 1 (100+): HORSE (Ngọ 午)  -> 160 DMG
 *  - Nấc 2 (200+): BOAR  (Hợi 亥)  -> 310 DMG + phá giáp AI
 *  - Nấc 3 (300):  BIRD  (Dậu 酉)  -> 520 DMG + phá giáp AI + hồi 25 HP + slow-mo
 * Dùng xong reset Nộ về 0 để tích lại từ đầu!
 */
export const MAX_RAGE = 300;
export const RAGE_PER_TIER = 100;

export const SEAL_DEFS = {
  HORSE: {
    id: 'HORSE',
    tier: 1,
    cost: 100,
    name: 'ẤN NGỌ • HORSE',
    damage: 160,
    heal: 0,
    breakShield: false,
    banner: 'parry',
    color: '#22d3ee'
  },
  BOAR: {
    id: 'BOAR',
    tier: 2,
    cost: 200,
    name: 'ẤN HỢI • BOAR',
    damage: 310,
    heal: 0,
    breakShield: true,
    banner: 'ultimate',
    color: '#fbbf24'
  },
  BIRD: {
    id: 'BIRD',
    tier: 3,
    cost: 300,
    name: 'ẤN DẬU • BIRD MAX',
    damage: 520,
    heal: 25,
    breakShield: true,
    banner: 'ultimate',
    color: '#e879f9'
  }
};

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
    consumeForSeal(sealId) {
      const def = SEAL_DEFS[sealId];
      if (!def || rage < def.cost) return null;
      rage = 0; // Dùng xong phải tích lại từ đầu
      return def;
    }
  };
}
