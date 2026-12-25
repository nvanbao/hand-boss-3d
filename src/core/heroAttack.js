import { playAttack, playSlash, playThunderBarrage } from '../audio/skillSFX.js';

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
    update(dt,{hero,target,anchor,range,reach,active,heavy,equipped,valid,impact}) {
      cooldown=Math.max(0,cooldown-dt);
      gap+=dt;
      if (gap>1.05) chain=0;
      if (pending) {
        const hit=pending;
        if (hit.target!==target || !valid() || playerRig.state!==hit.state ||
            active==='DOUBLE_FIST' || active==='DOUBLE_OPEN_PALM') {
          pending=null;
        } else if ((hit.remaining-=dt)<=0) {
          pending=null;
          const to=anchor();
          if (hit.state==='slash') {
            if (range()<=hit.reach) {
              vfx.spawnBladeContact(to,hit.heavy || hit.finisher);
              impact(hit.amount,hit.heavy);
            }
          } else {
            const from=playerRig.getAnchor('muzzle');
            const resolve=()=>{
              if (hit.generation===generation && valid()) impact(skills.shot(to,hit.amount),hit.heavy);
            };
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
      const melee=hero.id==='fox';
      if (melee && range()>reach) return;
      const upgraded=equipped.attack.id==='thunder_barrage';
      const finisher=melee && chain===2;
      const state=melee ? 'slash' : 'attack';
      const duration=melee ? (finisher ? .5 : .39) : .34;
      const amount=Math.round((heavy ? hero.slashDmg : hero.shotDmg)*
        (finisher ? 1.43 : 1)*(upgraded ? 1.24 : 1));
      playerRig.aimAt(anchor());
      playerRig.setState(state,duration,chain);
      if (melee) playSlash();
      cooldown=hero.shotCd+(finisher ? .08 : 0);
      pending={state,target,generation,reach,heavy,finisher,amount,barrage:upgraded || heavy,
        remaining:duration*(melee ? .45 : .31)};
      chain=(chain+1)%3;
      gap=0;
    }
  };
}
