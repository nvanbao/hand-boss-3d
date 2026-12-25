/**
 * Hệ thống tiến trình (Cày Boss -> Cyber Cores -> Unlock & Trang bị Skill mới).
 * Lưu tự động bằng localStorage.
 */
const STORAGE_KEY = 'hand_boss_3d_progress_v1';

export const SKILL_CATALOG = [
  {
    id: 'plasma_bolt',
    slot: 'attack',
    icon: '✌',
    name: 'Plasma Bolt',
    desc: 'Liên kiếm của Bạch Hồ hoặc nỏ sét của Lôi Ưng.',
    cost: 0,
    unlockHint: 'Mặc định',
    cooldown: 0.5
  },
  {
    id: 'thunder_barrage',
    slot: 'attack',
    icon: '⚡',
    name: 'Thunder Barrage',
    desc: 'Tăng 24% sát thương vũ khí. Nỏ sét bắn thành chùm ba tia.',
    cost: 100,
    unlockHint: 'Hạ Boss 1 lần hoặc 100 Cores',
    cooldown: 0.55
  },
  {
    id: 'hex_parry',
    slot: 'guard',
    icon: '✊',
    name: 'Hex Parry',
    desc: 'Khiên lục giác vàng, Parry phản 130 DMG',
    cost: 0,
    unlockHint: 'Mặc định',
    cooldown: 0
  },
  {
    id: 'aegis_nova',
    slot: 'guard',
    icon: '🛡️',
    name: 'Aegis Nova',
    desc: 'Parry nổ Nova 200 DMG + hồi 15 HP',
    cost: 150,
    unlockHint: 'Đạt 3 lần Parry hoặc 150 Cores',
    cooldown: 0
  },
  {
    id: 'hyper_laser',
    slot: 'ultimate',
    icon: '🖐',
    name: 'Hyper Laser',
    desc: 'Laser 3 lõi khổng lồ (260 DMG • CD 8.0s)',
    cost: 0,
    unlockHint: 'Mặc định',
    cooldown: 8.0
  },
  {
    id: 'meteor_storm',
    slot: 'ultimate',
    icon: '☄️',
    name: 'Meteor Storm',
    desc: 'Gọi 5 thiên thạch Cyber (360 DMG • CD 8.5s)',
    cost: 250,
    unlockHint: 'Hạ Boss 2 lần hoặc 250 Cores',
    cooldown: 8.5
  }
];

const DEFAULT_DATA = {
  cores: 0,
  bossKills: 0,
  totalParries: 0,
  unlockedIds: ['plasma_bolt', 'hex_parry', 'hyper_laser'],
  equipped: {
    attack: 'plasma_bolt',
    guard: 'hex_parry',
    ultimate: 'hyper_laser'
  }
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      cores: Number(parsed.cores) || 0,
      bossKills: Number(parsed.bossKills) || 0,
      totalParries: Number(parsed.totalParries) || 0,
      unlockedIds: Array.isArray(parsed.unlockedIds)
        ? Array.from(new Set([...DEFAULT_DATA.unlockedIds, ...parsed.unlockedIds]))
        : [...DEFAULT_DATA.unlockedIds],
      equipped: {
        attack: parsed.equipped?.attack || DEFAULT_DATA.equipped.attack,
        guard: parsed.equipped?.guard || DEFAULT_DATA.equipped.guard,
        ultimate: parsed.equipped?.ultimate || DEFAULT_DATA.equipped.ultimate
      }
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

export function createProgressionSystem() {
  const data = loadProgress();
  const listeners = new Set();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
    for (const fn of listeners) fn(data);
  }

  function unlockIfNew(skillId, newlyUnlocked) {
    if (!data.unlockedIds.includes(skillId)) {
      data.unlockedIds.push(skillId);
      const item = SKILL_CATALOG.find((s) => s.id === skillId);
      if (item) {
        data.equipped[item.slot] = item.id;
        newlyUnlocked.push(item);
      }
    }
  }

  return {
    getProgress() {
      return {
        ...data,
        unlockedIds: [...data.unlockedIds],
        equipped: { ...data.equipped }
      };
    },
    getSkillCatalog() {
      return SKILL_CATALOG;
    },
    getEquippedSkills() {
      return {
        attack:
          SKILL_CATALOG.find((s) => s.id === data.equipped.attack) ||
          SKILL_CATALOG[0],
        guard:
          SKILL_CATALOG.find((s) => s.id === data.equipped.guard) ||
          SKILL_CATALOG[2],
        ultimate:
          SKILL_CATALOG.find((s) => s.id === data.equipped.ultimate) ||
          SKILL_CATALOG[4]
      };
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    unlockWithCores(skillId) {
      const skill = SKILL_CATALOG.find((s) => s.id === skillId);
      if (!skill || data.unlockedIds.includes(skillId)) return false;
      if (data.cores < skill.cost) return false;
      data.cores -= skill.cost;
      data.unlockedIds.push(skillId);
      data.equipped[skill.slot] = skill.id;
      save();
      return true;
    },
    equipSkill(slot, skillId) {
      if (!data.unlockedIds.includes(skillId)) return false;
      data.equipped[slot] = skillId;
      save();
      return true;
    },
    recordMatch({ won, parries = 0 }) {
      const coresEarned = (won ? 100 : 35) + parries * 15;
      data.cores += coresEarned;
      data.totalParries += parries;
      if (won) data.bossKills += 1;

      const newlyUnlocked = [];
      if (data.bossKills >= 1) unlockIfNew('thunder_barrage', newlyUnlocked);
      if (data.totalParries >= 3) unlockIfNew('aegis_nova', newlyUnlocked);
      if (data.bossKills >= 2) unlockIfNew('meteor_storm', newlyUnlocked);

      save();
      return { coresEarned, newlyUnlocked };
    }
  };
}
