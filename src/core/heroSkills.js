export function createHeroSkills({playerRig,vfx,heal,show}) {
  let shots = 0;
  let hero;
  return {
    reset(selected) { hero = selected; shots = 0; },
    dash(target,damage) {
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
    shot(target,amount) {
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
