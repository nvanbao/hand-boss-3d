export function createHeroSkills({playerRig,vfx,heal,show,gainRage}) {
  let shots = 0;
  let hero;
  return {
    reset(selected) { hero = selected; shots = 0; },
    dash(target,damage,beast) {
      if(beast){
        const from=vfx.spirits.origin();
        if(from) vfx.spawnBeastParryCounter(from,target,beast);
        damage(beast==='hawk' ? 38 : 52);
        return;
      }
      if (hero?.id === 'fox') {
        vfx.spawnSlashArc(playerRig.getAnchor('front'),target,.68);
        show(target,hero.skill,'attack');
        damage(44);
      } else if (hero?.id === 'flame') {
        vfx.spawnSlashArc(playerRig.getAnchor('front'),target,-.55);
        show(target,hero.skill,'ultimate');
        damage(52);
      }
    },
    shot(target,amount,beast,finisher) {
      if(beast){
        if(!finisher) return amount;
        if(beast==='fox') {
          heal(5);
          show(target,'Hồ trảo · Hút máu','parry');
        } else if(beast==='hawk'){
          gainRage(12);
          show(target,'Lôi vũ · +12 nộ','ultimate');
        } else {
          show(target,'Xuyên phá · +48','ultimate');
          return amount+48;
        }
        return amount;
      }
      if (hero?.id === 'hawk' && ++shots % 3 === 0) {
        const sky = target.clone();
        sky.y += 5;
        vfx.spawnThunderBarrage(sky,target);
        heal(6);
        show(playerRig.getAnchor('head'),hero.skill+' +6 HP','ultimate');
        return amount+54;
      }
      if (hero?.id === 'flame' && ++shots % 3 === 0) {
        vfx.spawnSlashArc(playerRig.getAnchor('front'),target,.42);
        show(target,hero.skill+' +48','ultimate');
        return amount+48;
      }
      return amount;
    }
  };
}
