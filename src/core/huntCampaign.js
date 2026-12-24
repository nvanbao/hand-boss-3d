export const stages = [
  { id:'sand', area:'Cồn Tro', boss:'Thạch Vương', hp:1200, count:3, color:0xffbf58 },
  { id:'frost', area:'Cầu Băng', boss:'Băng Xà', hp:1600, count:4, color:0x64faff },
  { id:'oni', area:'Thành Đỏ', boss:'Dạ Xoa', hp:2200, count:5, color:0xff3958 },
  { id:'storm', area:'Lôi Đài', boss:'Lôi Thần', hp:2800, count:5, color:0x9d7dff },
  { id:'void', area:'Hư Không', boss:'Hư Vô Đế', hp:3600, count:6, color:0xffd166 }
];
export const quick = { ...stages[2], area:'Đấu nhanh', hp:1600, count:0 };
export const heroes = [
  { id:'fox', name:'Bạch Hồ', skill:'Hồ Ảnh', maxHp:140, shotDmg:38, shotCd:0.55, slashDmg:92, hint:'Cận chiến máu trâu (140 HP) · Lướt chém cực đau.' },
  { id:'hawk', name:'Lôi Ưng', skill:'Lôi Kích', maxHp:85, shotDmg:58, shotCd:0.42, slashDmg:58, hint:'Xạ thủ sấm sét (85 HP) · Bắn xa nhanh & mạnh.' }
];

const saveKey = 'handboss.hunt.v1';
export function createHuntCampaign(storage) {
  let unlocked = 0, selected = 0, hero = 0;
  try {
    storage ??= globalThis.localStorage;
    const saved = Number(storage.getItem(saveKey));
    if (Number.isInteger(saved) && stages[saved]) selected = unlocked = saved;
  } catch { /* Keep campaign progress in memory. */ }

  return {
    get stage() { return stages[selected] || quick; },
    get index() { return selected; },
    get unlocked() { return unlocked; },
    get hero() { return heroes[hero]; },
    pickHero(index) {
      if (heroes[index]) hero = index;
    },
    select(index) {
      if (index === -1 || (stages[index] && index <= unlocked)) selected = index;
    },
    complete() {
      if (selected < 0 || selected === stages.length-1) return false;
      unlocked = Math.max(unlocked,selected+1);
      try { storage.setItem(saveKey,String(unlocked)); } catch { /* Session only. */ }
      return true;
    }
  };
}
