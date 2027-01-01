import { createScoutHunt, reach, pickupRange } from './scoutHunt.js';
import { createHeroAttack } from './heroAttack.js';
import { playTelegraph, playUltimateBeam } from '../audio/skillSFX.js';

export function createHuntEncounter({scout,playerRig,vfx,hud,skills,show,hurt,beginBoss,collect,onHit,castUltimate}) {
  const patrol = createScoutHunt();
  const weapon=createHeroAttack({playerRig,vfx,skills});
  let stage,hero,active=false,ultCd;

  function hit(amount,spiritHit=false) {
    if (!active || patrol.drop) return;
    const pos = scout.anchor();
    show(pos,'-'+amount,'attack');
    if (!spiritHit) onHit?.(amount);
    const outcome = patrol.hit(amount);
    if (outcome === 'hit') return;
    vfx.spawnDash(pos);
    if (outcome === 'drop') {
      weapon.reset();
      vfx.danger.clear();
      vfx.sliceBossProjectiles();
      hud.showBanner('Hết quái · '+patrol.drop.name+' · '+patrol.drop.effect,'parry',1250);
    }
  }

  return {
    get active() { return active; },
    get enemy(){ return patrol.drop ? null : patrol.position; },
    get position() { return patrol.position; },
    hitDirect: hit,
    stop() {
      active = false;
      scout?.hide();
    },
    start(next,selected) {
      stage = next;
      hero = selected;
      weapon.reset();
      ultCd=0;
      active = !!stage.count;
      scout?.hide();
      if (active) {
        patrol.start(stage);
        scout.update(0,patrol,playerRig.group.position,false,stage.color);
        hud.showBanner('Đợt 1/'+stage.count+(hero.id==='hawk' ? ' · Giữ đánh để bắn nỏ' : ' · Giữ đánh để áp sát'),'parry',2200);
      }
    },
    update(dt,pose,gesture,slash,equipped,beast=null,onBeastStrike,casting=false) {
      const event = patrol.update(dt,pose);
      if (event?.item) {
        collect(event.item);
        show(playerRig.getAnchor('head'),event.item.effect,'attack');
        if (event.boss) {
          active = false;
          scout.hide();
          playerRig.setGuarding(false);
          playerRig.setState('idle');
          vfx.setShieldActive(false);
          beginBoss();
        } else {
          hud.showBanner('Đợt '+patrol.wave+'/'+stage.count+' · '+event.item.name+' '+event.item.effect,'parry',1400);
        }
      }
      const near = !patrol.drop && patrol.distance(pose)<=reach;
      const blocking = active && gesture === 'DOUBLE_FIST';
      playerRig.setGuarding(blocking);
      vfx.setShieldActive(blocking,playerRig.getAnchor('chest'));
      if (event?.warning) {
        playTelegraph();
        vfx.danger.warn(event.warning);
      } else if (event?.launch) {
        const from = scout.anchor().set(patrol.position.x,.94,patrol.position.z);
        vfx.danger.launch();
        for (const zone of event.launch.zones) vfx.spawnBossAttack(from,zone,event.launch.flight);
      } else if (event && !event.item) {
        vfx.danger.impact();
        if (event.hit) hurt(8,blocking);
      }
      ultCd = Math.max(0,ultCd-dt);
      const attackMaxCd = hero.shotCd;
      const ultMaxCd = equipped.ultimate.cooldown || 8;
      const targetBeforeHit = patrol.position;
      if (active && !patrol.drop) {
        // A kill or pickup can change the lock before this frame is rendered.
        scout.root.position.set(patrol.position.x,0,patrol.position.z);
        const target = scout.anchor();
        const from = playerRig.getAnchor('front');
        if (near && pose.started) skills.dash(target,hit,beast);
        if (targetBeforeHit === patrol.position && !patrol.drop) {
          weapon.update(dt,{
            hero,target:targetBeforeHit,anchor:()=>scout.anchor(),range:()=>patrol.distance(pose),
            reach,active:gesture,heavy:slash,equipped,beast,onBeastStrike,casting,
            valid:()=>active && !patrol.drop && patrol.position===targetBeforeHit,
            impact:amount=>hit(amount)
          });
          if (gesture === 'DOUBLE_OPEN_PALM' && !ultCd) {
            ultCd = ultMaxCd;
            playerRig.setState('ultimate',.65);
            playUltimateBeam();
            if(beast){
              castUltimate(3,'Tuyệt kỹ linh thú',350,amount=>{
                if(active && patrol.position===targetBeforeHit) hit(amount);
              });
            }else{
              vfx.spawnUltimateLaser(from,target);
              hit(260);
            }
          }
        }
      }
      const distance = patrol.distance(pose);
      const range = patrol.drop ? pickupRange : reach;
      if (active) scout.update(dt,patrol,pose,distance<=range,stage.color);
      const angle = Math.atan2(patrol.position.z-pose.z,patrol.position.x-pose.x);
      const direction = '→↘↓↙←↖↑↗'[(Math.round(4*angle/Math.PI)+8)%8];
      const label = patrol.drop ? 'Hút '+patrol.drop.name : patrol.position.name+' ×'+patrol.remaining;
      const hint = patrol.drop
        ? (patrol.wave===stage.count ? 'Sắp gặp Boss' : 'Sắp sang đợt mới')
        : (distance>range ? direction+(hero.id==='hawk' ? ' Bắn xa' : ' Áp sát') : 'Cận chiến');
      return {
        pickupSeconds:patrol.pickupSeconds, pickupProgress:patrol.pickupProgress,
        bossHp:event?.boss ? stage.hp : patrol.position.hp, bossMaxHp:event?.boss ? stage.hp : patrol.position.maxHp, attackCd:weapon.cooldown,attackMaxCd,ultCd,ultMaxCd,
        guarding:blocking,chargeProgress:0,equipped,dashCooldown:pose.cooldown,
        objective:active ? 'Đợt '+patrol.wave+'/'+stage.count+' · '+label+' · '+hint : stage.boss
      };
    }
  };
}
