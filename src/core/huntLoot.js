const fang = { name:'Nanh chiến', effect:'+12% công', color:0xffbb45 };
const ward = { name:'Khiên ngọc', effect:'+18 giáp Boss', color:0x55dfff };
const heart = { name:'Sinh khí', effect:'+25 HP', color:0x57ffa0 };
export const drops = [fang,ward,heart,fang,ward,heart];

export function createHuntLoot() {
  let power = 0, armor = 0;
  return {
    get label() { return power || armor ? 'Công +'+power+'% · Giáp '+armor : ''; },
    reset() { power = armor = 0; },
    collect(item, hp, maxHp = 100) {
      if (item === fang) power += 12;
      if (item === ward) armor += 18;
      if (item === heart) {
        // Convert unused healing to protection for the boss fight.
        armor += Math.max(0, hp + 25 - maxHp);
        return Math.min(maxHp, hp + 25);
      }
      return Math.min(maxHp, hp);
    },
    boost(amount) { return Math.round(amount*(1+power/100)); },
    absorb(amount) {
      const blocked = Math.min(armor,amount);
      armor -= blocked;
      return amount-blocked;
    }
  };
}
