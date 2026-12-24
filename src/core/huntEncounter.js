import { createScoutHunt, reach } from './scoutHunt.js';
import { playAttack, playSlash, playTelegraph, playUltimateBeam } from '../audio/skillSFX.js';

export function createHuntEncounter({scout,playerRig,vfx,hud,skills,show,hurt,beginBoss}) {
  const patrol = createScoutHunt();
  let stage, active = false, attackCd, ultCd, slashCd;

  function hit(amount) {
    if (!active || patrol.distance(playerRig.group.position)>reach) return;
    const pos = scout.anchor();
    show(pos,'-'+amount,'attack');
    const outcome = patrol.hit(amount);
    if (outcome === 'hit') return;
    vfx.spawnDash(pos);
    vfx.danger.clear();
    if (outcome === 'boss') {
      active = scout.root.visible = false;
      playerRig.setGuarding(false);
      playerRig.setState('idle');
      vfx.setShieldActive(false);
      beginBoss();
    }
  }

  return {
    get active() { return active; },
    get position() { return patrol.position; },
    stop() {
      active = false;
      if (scout) scout.root.visible = false;
    },
    start(next) {
      stage = next;
      attackCd = ultCd = slashCd = 0;
      active = !!stage.count;
      if (scout) scout.root.visible = active;
      if (active) {
        patrol.start(stage);
        scout.update(0,patrol.position,playerRig.group.position,false,stage.color);
        hud.showBanner('Vào vòng xanh và hạ lính gác','parry',2200);
      }
    },
    update(dt,pose,gesture,slash,equipped) {
      const event = patrol.update(dt,pose);
      const distance = patrol.distance(pose);
      const near = distance<=reach;
      scout.update(dt,patrol.position,pose,near,stage.color);
      const blocking = gesture === 'DOUBLE_FIST';
      playerRig.setGuarding(blocking);
      vfx.setShieldActive(blocking,playerRig.getAnchor('chest'));
      if (event?.warning) {
        playTelegraph();
        vfx.danger.warn(event.warning);
      } else if (event) {
        vfx.danger.clear();
        if (event.hit) hurt(8,blocking);
      }
      attackCd = Math.max(0,attackCd-dt);
      ultCd = Math.max(0,ultCd-dt);
      slashCd = Math.max(0,slashCd-dt);
      const attackMaxCd = equipped.attack.cooldown || .5;
      const ultMaxCd = equipped.ultimate.cooldown || 8;
      const count = patrol.count;
      if (near && active) {
        const target = scout.anchor();
        const from = playerRig.getAnchor('front');
        if (pose.started) skills.dash(target,hit);
        if (count === patrol.count) {
          if (slash && !slashCd) {
            slashCd = .34;
            playSlash();
            playerRig.setState('slash',.38);
            vfx.spawnSlashArc(from,target,0);
            hit(70);
          } else if (gesture === 'DOUBLE_PINCH' && !attackCd) {
            attackCd = attackMaxCd;
            playerRig.setState('attack',.28);
            if (equipped.attack.id === 'thunder_barrage') {
              vfx.spawnThunderBarrage(from,target);
              hit(skills.shot(target,72));
            } else {
              vfx.spawnAttackBolt(from,target);
              hit(skills.shot(target,45));
            }
            playAttack();
          } else if (gesture === 'DOUBLE_OPEN_PALM' && !ultCd) {
            ultCd = ultMaxCd;
            playerRig.setState('ultimate',.65);
            playUltimateBeam();
            vfx.spawnUltimateLaser(from,target);
            hit(260);
          }
        }
      }
      const angle = Math.atan2(patrol.position.z-pose.z,patrol.position.x-pose.x);
      const direction = '→↘↓↙←↖↑↗'[(Math.round(4*angle/Math.PI)+8)%8];
      return {
        bossHp:patrol.hp, bossMaxHp:80+10*stage.count, attackCd,attackMaxCd,ultCd,ultMaxCd,
        guarding:blocking,chargeProgress:0,equipped,dashCooldown:pose.cooldown,
        objective:stage.area+' · '+patrol.count+'/'+stage.count+' · '+
          (near ? 'Tấn công!' : direction+' '+(distance-reach).toFixed(1)+' m')
      };
    }
  };
}
