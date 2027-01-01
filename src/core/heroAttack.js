import { playAttack, playSlash, playThunderBarrage } from '../audio/skillSFX.js';
import { BEAST_RELEASE, getBeastComboStep } from './beastMoveset.js';

export const bossReach=3.65;

// Closing distance is opt-in by holding attack. Steering and evasion take priority.
export function approachTarget(input,pose,target,reach) {
  const steering=Math.hypot(input?.move?.x || 0,input?.move?.z || 0)>.001;
  if (!target || steering || input?.dash || pose.dashing) return input;
  const x=target.x-pose.x, z=target.z-pose.z;
  if (Math.hypot(x,z)<=reach-.32) return input;
  return {...input,move:{x,z}};
}

// One timeline for both encounters. Resolve melee at blade contact and ranged
// damage on arrival. A replacement target never inherits a pending strike.
export function createHeroAttack({playerRig,vfx,skills}) {
  let pending, cooldown=0, chain=0, gap=0, generation=0;
  function reset() {
    pending=null;
    cooldown=chain=gap=0;
    generation++;
  }
  return {
    reset,
    get cooldown(){ return cooldown; },
    update(dt,{hero,target,anchor,range,reach,active,heavy,equipped,valid,impact,beast=null,onBeastStrike,casting=false}) {
      cooldown=Math.max(0,cooldown-dt);
      gap+=dt;
      if (gap>1.05) chain=0;
      const effectiveReach = hero.id==='flame' ? reach + .85 : reach;
      if (casting) { pending=null; return; }
      if (pending) {
        const hit=pending;
        if (hit.target!==target || hit.beast!==beast || !valid() || (!hit.beast && playerRig.state!==hit.state) ||
            active==='DOUBLE_FIST' || active==='DOUBLE_OPEN_PALM') {
          pending=null;
        } else if ((hit.remaining-=dt)<=0) {
          pending=null;
          const to=anchor();
          const spiritFrom=hit.beast ? vfx.spirits?.origin?.(hit.chain) : null;
          if (hit.beast && vfx.spawnSpiritBasicAttack) {
            const from=spiritFrom || playerRig.getAnchor(hit.beast==='hawk' ? 'muzzle' : 'front');
            const resolve=()=>{
              if (hit.generation===generation && valid()) impact(skills.shot(to,hit.amount,hit.beast,hit.finisher),hit.heavy);
            };
            if (hit.beast==='hawk') {
              playThunderBarrage();
              vfx.spawnSpiritBasicAttack(from,to,'hawk',hit.heavy || hit.finisher,hit.chain,resolve);
            } else {
              if(hit.beast==='flame') playAttack();
              else playSlash();
              vfx.spawnSpiritBasicAttack(from,to,hit.beast,hit.heavy || hit.finisher,hit.chain,resolve);
            }
          } else if (hit.state==='slash') {
            if (range()<=hit.reach) {
              vfx.spawnBladeContact(to,hit.heavy || hit.finisher,hero.id,hit.chain,playerRig.getAnchor?.('front'));
              impact(hit.amount,hit.heavy);
            }
          } else {
            const from=playerRig.getAnchor('muzzle');
            const resolve=()=>{
              if (hit.generation===generation && valid()) impact(skills.shot(to,hit.amount),hit.heavy);
            };
            vfx.spawnMuzzleFlash?.(from,to,hit.chain);
            if (hit.barrage) {
              playThunderBarrage();
              vfx.spawnThunderBarrage(from,to,resolve);
            } else {
              playAttack();
              vfx.spawnAttackBolt(from,to,resolve);
            }
          }
        }
      }
      if (active==='DOUBLE_FIST' || active==='DOUBLE_OPEN_PALM') return;
      if (pending || cooldown>0 || !valid() || (!heavy && active!=='DOUBLE_PINCH')) return;
      // Colossal Thiên Hồ attacks with ranged foxfire crescent waves & comet orbs,
      // so skip the short melee range gate whenever transformed (beast !== null)!
      const melee=(hero.id==='fox' || hero.id==='flame') && !beast;
      if (melee && range()>effectiveReach) return;
      const upgraded = equipped.attack.id === 'thunder_barrage';
      const beastStep = beast ? getBeastComboStep(beast, chain) : null;
      const finisher = (melee || Boolean(beast)) && chain === 2;
      const state = melee ? 'slash' : 'attack';
      const duration = melee ? (finisher ? 0.5 : 0.39) : 0.34;
      const baseDmg = (heavy ? hero.slashDmg : hero.shotDmg) *
        (beastStep ? beastStep.mult : finisher ? 1.43 : 1) *
        (upgraded ? 1.24 : 1);
      const amount = Math.round(beast ? baseDmg * 1.35 : baseDmg);
      playerRig.aimAt(anchor());
      if (beast) onBeastStrike?.(heavy || finisher ? 1.12 : 0.89, chain, beastStep?.mode, beastStep);
      else playerRig.setState(state, duration, chain);
      if (melee && !beast) playSlash();
      cooldown = (hero.shotCd + (finisher ? 0.08 : 0)) * (beast ? 0.82 : 1);
      pending = {
        state,
        target,
        generation,
        reach: effectiveReach,
        heavy,
        finisher,
        amount,
        beast,
        chain,
        barrage: upgraded || heavy,
        remaining: beast ? BEAST_RELEASE[beast] : duration * (melee ? .45 : .38)
      };
      chain=(chain+1)%3;
      gap=0;
    }
  };
}
