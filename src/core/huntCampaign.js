export const stages = [
  { id:'sand', area:'Cồn Tro', boss:'Thạch Vương', hp:1650, count:3, color:0xffbf58 },
  { id:'frost', area:'Cầu Băng', boss:'Băng Long', hp:2100, count:4, color:0x64faff },
  { id:'oni', area:'Thành Đỏ', boss:'Dạ Xoa', hp:2900, count:5, color:0xff3958 },
  { id:'storm', area:'Lôi Đài', boss:'Lôi Thần', hp:3600, count:5, color:0x9d7dff },
  { id:'void', area:'Hư Không', boss:'Hư Vô Đế', hp:4500, count:6, color:0xffd166 },
  { id:'abyss', area:'Huyết Ngục', boss:'Huyết Đế', hp:5200, count:6, color:0xff2846 }
];
export const quick = { ...stages[2], area:'Đấu nhanh', hp:2000, count:0 };
export const heroes = [
  { id:'fox', name:'Bạch Hồ', skill:'Hồ Ảnh', maxHp:200, shotDmg:84, shotCd:.46, slashDmg:116, hint:'200 HP · Giữ đánh để áp sát và liên hoàn kiếm.' },
  { id:'hawk', name:'Lôi Ưng', skill:'Lôi Kích', maxHp:125, shotDmg:58, shotCd:.42, slashDmg:68, hint:'125 HP · Nỏ sét tầm xa, phát thứ ba gọi sét và hồi máu.' },
  { id:'flame', name:'Viêm Hoàng', skill:'Hỏa Đế', maxHp:170, shotDmg:96, shotCd:.5, slashDmg:138, hint:'170 HP · Long Kích Hỏa Diễm tầm trung, hóa thân Pháp Thân Chiến Thần Viêm Thần.' }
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
