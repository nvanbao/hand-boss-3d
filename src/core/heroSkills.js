export function createHeroSkills({playerRig,vfx,heal,show}) {
  let shots = 0;
  let hero;
  return {
    reset(selected) { hero = selected; shots = 0; },
    dash(target,damage) {
      if (hero?.id !== 'fox') return;
      vfx.spawnSlashArc(playerRig.getAnchor('front'),target,.68);
      show(target,hero.skill,'attack');
      damage(44);
    },
    shot(target,amount) {
      if (hero?.id !== 'hawk' || ++shots % 3) return amount;
      const sky = target.clone();
      sky.y += 5;
      vfx.spawnThunderBarrage(sky,target);
      heal(6);
      show(playerRig.getAnchor('head'),hero.skill+' +6 HP','ultimate');
      return amount+54;
    }
  };
}
