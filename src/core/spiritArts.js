import { playAttack, playAegisNova, playClashBurst, playSlash, playThunderBarrage } from '../audio/skillSFX.js';
import { MAX_RAGE } from './rageSystem.js';
import { AWAKENING_SKILLS, getBeastArt } from './beastMoveset.js';

// The same clock drives the rig, HUD, launch effects and damage. No delayed
// callbacks survive a wave, a clash or a restart.
// Supports casting Exclusive Beast Arts (Ấn I / II / III) during free-combat Beast Form!
export function createSpiritArts({playerRig,vfx,hud,cameraFX,aiDirector,rageSystem,heal,deal}) {
  let cast=null, elapsed=0, index=0, launched=false;
  let subCast=null, bonus=null;

  function availableBonus(){
    return bonus && rageSystem.getValue()<MAX_RAGE ? bonus : null;
  }

  function reset(){
    if (cast) {
      vfx.spirits.hide();
      cameraFX.clearSpirit?.();
      playerRig.group.visible=true;
      playerRig.setState('idle');
    }
    cast=null;
    bonus=null;
    subCast=null;
    elapsed=index=0;
    launched=false;
  }

  function update(dt,hero,tier,target){
    const keepForm = cast?.tier===3 && index>=cast.hits.length;
    if (!target && !keepForm) { reset(); return; }

    // Cast Exclusive Beast Art while in free-combat Beast Form (tier 3 after awakening intro finishes)!
    if (tier && keepForm && !subCast && target) {
      const extra = tier===3 && availableBonus();
      const beastArt = extra || getBeastArt(cast.hero, tier);
      if (beastArt) {
        const spent = extra || rageSystem.spend(cast.hero, tier);
        if (!spent) {
          hud.showBanner('Cần ' + tier + ' nấc nộ', 'telegraph', 850);
        } else {
          if (extra) bonus=null;
          if (!extra && (tier >= 2 || beastArt.pierce)) aiDirector?.breakShield();
          if (beastArt.extendSec) cast.duration += beastArt.extendSec;
          cast.duration=Math.max(cast.duration,elapsed+beastArt.duration+.2);
          subCast = { ...beastArt, hero: cast.hero, elapsed: 0, index: 0, launched: false };
          hud.triggerSkillCutIn?.({ heroId: cast.hero, tier, skillName: beastArt.name });
          hud.pushStyleCallout?.(`✦ ${beastArt.name.toUpperCase()}!`, tier === 3 ? 'magenta' : tier === 2 ? 'gold' : 'cyan');
          hud.pulseBeastDock?.();
          if (tier >= 2) {
            hud.triggerFlash?.('ultimate');
            cameraFX.triggerShake?.(tier === 3 ? 0.48 : 0.3, tier === 3 ? 0.36 : 0.22);
          }
          hud.showBanner(
            extra ? beastArt.name+' · '+beastArt.fx : beastArt.extendSec
              ? `${beastArt.name} · +${beastArt.extendSec}s Linh Thú!`
              : `${beastArt.name} · Chiêu Linh Thú ${tier}`,
            'ultimate',
            1250
          );
          playAegisNova();
        }
      }
    }

    if (tier && !cast) {
      cast=rageSystem.spend(hero.id,tier);
      if (!cast) {
        hud.showBanner('Cần '+tier+' nấc nộ','telegraph',850);
        return;
      }
      if (tier>=2) aiDirector?.breakShield();
      if (tier===3) {
        bonus=AWAKENING_SKILLS[cast.hero];
        heal(25);
      }
      playerRig.setState('ultimate',Math.min(cast.duration, 1.8));
      hud.triggerSkillCutIn?.({ heroId: hero.id, tier, transform: tier === 3, skillName: cast.name });
      hud.pushStyleCallout?.(tier === 3 ? `✦ ${cast.name.toUpperCase()} THỨC TỈNH!` : `✦ ${cast.name.toUpperCase()}!`, tier === 3 ? 'magenta' : 'cyan');
      if (tier === 3) {
        hud.triggerFlash?.('ultimate');
        cameraFX.triggerShake?.(0.45, 0.36);
      }
      hud.showBanner(tier===3 ? cast.name+' · Biến hình '+cast.duration+'s!' : cast.name+' · Nộ '+tier,'ultimate',1150);
      playAegisNova();
      vfx.spirits.start(cast,playerRig.group);
    }
    if (!cast) return;
    elapsed+=dt;
    const fireForm=cast.hero==='flame' && cast.tier===3;
    const meleeHero=cast.hero==='fox' || (cast.hero==='flame' && !fireForm);
    const hit=cast.hits[index];
    const final=index===cast.hits.length-1;
    const remaining=hit ? hit[0]-elapsed : Infinity;
    if (cast.tier===3) {
      playerRig.group.visible=elapsed<.17 || elapsed>cast.duration-.19;
      const scale=cameraFX.frameSpirit?.(cast.hero,playerRig.group.position,target);
      vfx.spirits.animate(cast,elapsed,playerRig.group,target,dt,scale,subCast);
    }

    // Advance layered Exclusive Beast Art timeline during free-combat Beast Form!
    if (subCast) {
      if (!target) {
        subCast = null;
      } else {
        subCast.elapsed += dt;
        const subHit = subCast.hits[subCast.index];
        const subFinal = subCast.index === subCast.hits.length - 1;
        const subRem = subHit ? subHit[0] - subCast.elapsed : Infinity;
        const burning = subCast.index >= (subCast.burnFrom ?? Infinity);
        if (subHit && !burning && !subCast.launched && subRem <= 0.16) {
          subCast.launched = true;
          if (fireForm) playAttack();
          else if (meleeHero) playSlash();
          else playThunderBarrage();
          hud.pulseBeastDock?.();
          const origin = vfx.spirits.origin?.(subCast.index) || playerRig.getAnchor(meleeHero ? 'front' : 'muzzle');
          vfx.spawnBeastArtHit?.(origin, target, cast.hero, subCast.tier, subCast.index, subFinal, subCast.mode);
        }
        if (subHit && subRem <= 0) {
          const burst = subFinal && subCast.tier >= 2;
          if (burning) vfx.blackFireTick?.(target,subFinal);
          else vfx.spiritImpact?.(target, meleeHero, burst, subCast.mode);
          if (!burning || burst) cameraFX.triggerShake?.(burst ? 0.4 : 0.16, burst ? 0.28 : 0.14);
          if (burst) playClashBurst();
          subCast.launched = false;
          subCast.index += 1;
          if (subCast.drain) heal(subCast.drain);
          if (subFinal && subCast.refund) {
            rageSystem.add(subCast.refund);
            hud.pushStyleCallout?.('+'+subCast.refund+' NỘ','cyan');
          }
          (subCast.impact || deal)(subHit[1]);
        }
        if (subCast && subCast.elapsed >= subCast.duration) {
          subCast = null;
        }
      }
    }

    if (hit && target && !launched && remaining<=(fireForm ? .16 : .22)) {
      launched=true;
      if (fireForm) playAttack();
      else if (meleeHero) playSlash();
      else if (index===0 || final) playThunderBarrage();
      if(cast.tier<3) playerRig.setState(meleeHero ? 'slash' : 'attack',.38,index%3);
      const step=final ? 2 : index%3;
      const origin=cast.tier===3 ? vfx.spirits.origin(fireForm ? step : index) : playerRig.getAnchor(meleeHero ? 'front' : 'muzzle');
      if(fireForm){
        vfx.spawnBeastArtHit?.(origin,target,'flame',step+1,index,final);
      } else if (meleeHero && cast.tier!==2) {
        vfx.spawnSlashArc(origin,target,index%2 ? -2.4 : .52);
        if(final && cast.tier===3) vfx.spawnSlashArc(origin,target,-2.42);
      } else {
        vfx.spiritVolley(origin,target,cast,index);
      }
    }
    if (hit && target && remaining<=0) {
      const burst=final && cast.tier>=2;
      vfx.spiritImpact(target,meleeHero,burst);
      cameraFX.triggerShake(burst ? .36 : .12,burst ? .26 : .13);
      if (burst) playClashBurst();
      launched=false;
      index++;
      if(final && availableBonus()){
        hud.showBanner('Ấn III · '+bonus.name+' miễn phí','ultimate',1450);
      }
      deal(hit[1]);
    }
    if (cast && elapsed>=cast.duration) reset();
  }
  return {
    reset,update,
    ultimate(tier,name,amount,impact){
      // A transformed open-palm cast also has to draw before firing.
      if(!cast || cast.tier!==3 || subCast || index<cast.hits.length) return;
      cast.duration=Math.max(cast.duration,elapsed+.92);
      subCast={hero:cast.hero,tier,name,mode:'art'+tier,elapsed:0,index:0,
        hits:[[.46,amount]],duration:.72,impact};
    },
    strike(power=1,chain=0,mode=null,step=null){
      if(cast?.tier===3) {
        vfx.spirits.pulseAttack(power,chain,mode);
        hud.pulseBeastDock?.();
        if (step?.finisher) {
          hud.pushStyleCallout?.(step.short, step.tone || 'magenta');
        }
      }
    },
    get active(){return !!cast;},
    get castingArt(){return !!subCast;},
    get introActive(){return !!cast && index<cast.hits.length;},
    get transformed(){return cast?.tier===3;},
    get inFreeForm(){return cast?.tier===3 && index>=cast.hits.length && !subCast;},
    get beast(){return cast?.tier===3 ? cast.hero : null;},
    get activeSkillName(){return subCast?.name || cast?.name || null;},
    get origin(){return cast?.tier===3 ? vfx.spirits.origin() : null;},
    get status(){
      return cast && {
        name: subCast ? subCast.name : cast.name,
        tier: subCast ? subCast.tier : cast.tier,
        hits: subCast ? subCast.index : index,
        total: subCast ? subCast.hits.length : cast.hits.length,
        left: Math.max(0, cast.duration - elapsed),
        form: cast.tier === 3 && index >= cast.hits.length,
        bonus: this.inFreeForm ? availableBonus() : null,
        castingBeastArt: Boolean(subCast)
      };
    }
  };
}
