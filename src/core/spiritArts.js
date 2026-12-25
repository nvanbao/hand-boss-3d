import { playAegisNova, playClashBurst, playSlash, playThunderBarrage } from '../audio/skillSFX.js';

// The same clock drives the rig, HUD, launch effects and damage. No delayed
// callbacks survive a wave, a clash or a restart.
export function createSpiritArts({playerRig,vfx,hud,cameraFX,aiDirector,rageSystem,heal,deal}) {
  let cast=null, elapsed=0, index=0, launched=false;
  function reset(){
    if (cast) {
      vfx.spirits.hide();
      playerRig.group.visible=true;
      playerRig.setState('idle');
    }
    cast=null;
    elapsed=index=0;
    launched=false;
  }
  function update(dt,hero,tier,target){
    if (!target) { reset(); return; }
    if (tier && !cast) {
      cast=rageSystem.spend(hero.id,tier);
      if (!cast) {
        hud.showBanner('Cần '+tier+' nấc nộ','telegraph',850);
        return;
      }
      if (tier>=2) aiDirector?.breakShield();
      if (tier===3) heal(25);
      playerRig.setState('ultimate',cast.duration);
      hud.showBanner(cast.name+' · Nộ '+tier,'ultimate',900);
      playAegisNova();
      vfx.spirits.start(cast,playerRig.group);
    }
    if (!cast) return;
    elapsed+=dt;
    const fox=cast.hero==='fox';
    const hit=cast.hits[index];
    const final=index===cast.hits.length-1;
    const remaining=hit ? hit[0]-elapsed : Infinity;
    if (cast.tier===3) {
      playerRig.group.visible=elapsed<.17 || elapsed>cast.duration-.19;
      vfx.spirits.animate(cast,elapsed,playerRig.group,target);
    }
    if (hit && !launched && remaining<=.22) {
      launched=true;
      if (fox) playSlash();
      else if (index===0 || final) playThunderBarrage();
      if(cast.tier<3) playerRig.setState(fox ? 'slash' : 'attack',.38,index%3);
      const origin=cast.tier===3 ? vfx.spirits.origin() : playerRig.getAnchor(fox ? 'front' : 'muzzle');
      if (fox && cast.tier!==2) {
        vfx.spawnSlashArc(origin,target,index%2 ? -2.4 : .52);
        if(final && cast.tier===3) vfx.spawnSlashArc(origin,target,-2.42);
      } else {
        vfx.spiritVolley(origin,target,cast,index);
      }
    }
    if (hit && remaining<=0) {
      const burst=final && cast.tier>=2;
      vfx.spiritImpact(target,fox,burst);
      cameraFX.triggerShake(burst ? .36 : .12,burst ? .26 : .13);
      if (burst) playClashBurst();
      launched=false;
      index++;
      deal(hit[1]);
    }
    if (cast && elapsed>=cast.duration) reset();
  }
  return {
    reset,update,
    get active(){return !!cast;},
    get transformed(){return cast?.tier===3;},
    get status(){
      return cast && {name:cast.name,tier:cast.tier,hits:index,total:cast.hits.length,left:cast.duration-elapsed};
    }
  };
}
