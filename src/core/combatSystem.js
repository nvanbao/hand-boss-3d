import {
  playGuard,
  playParry,
  playAegisNova,
  playUltimateCharge,
  playUltimateBeam,
  playMeteorStorm,
  playTelegraph,
  playHit,
  playVictory,
  playDefeat,
  playSlash,
  playClashBurst,
  updateChargeTone
} from '../audio/skillSFX.js';
import { createBeamClashSystem } from './beamClashSystem.js';
import { createRealmUltimate } from './realmUltimate.js';
import { createSpiritArts } from './spiritArts.js';
import { createFinisherFX } from '../ui/finisherFX.js';
import { createBossFinisher } from './bossFinisher.js';
import { BEAST_ULTIMATE } from './beastMoveset.js';
import { arts } from './rageSystem.js';
import { createRageSystem } from './rageSystem.js';
import { createPlayerMovement, ARENA } from './playerMovement.js';
import { inDanger } from './bossPatterns.js';

import { createHuntLoot } from './huntLoot.js';
import { createHeroAttack, approachTarget, bossReach } from './heroAttack.js';
import { reach } from './scoutHunt.js';
import { quick, heroes, stages } from './huntCampaign.js';
import { createHuntEncounter } from './huntEncounter.js';
import { createHeroSkills } from './heroSkills.js';

const PLAYER_MAX_HP = 100;

/**
 * Kết nối gestureClassifier -> Skill đang trang bị (progressionSystem),
 * Web Audio SFX, HP, Combo, Phase 2 Enraged Environment, Boss Explosion & Restart.
 */
export function createCombatSystem({
  playerRig,
  bossRig,
  bossAI,
  vfx,
  cameraFX,
  environment,
  progression,
  hud,
  aiDirector,
  arReticle,
  campaign,
  scout,
  onMatchEnd
}) {
  let playerMaxHp = PLAYER_MAX_HP;
  let playerHp = PLAYER_MAX_HP;
  let stage = quick;
  let bossHp = stage.hp;
  let matchState = 'IDLE'; // 'IDLE' | 'PLAYING' | 'VICTORY' | 'GAME_OVER'
  let attackCd = 0;
  let ultCd = 0;
  let guarding = false;
  let wasGuarding = false;
  let slowMoTimer = 0;
  let ultCamTimer = 0;
  let finisherPlayed = false;
  let beatClock = 0;
  let combo = 0;
  let maxCombo = 0;
  let rhythmHits = 0;
  const finisherFX = createFinisherFX(typeof document !== 'undefined' ? document.querySelector('.arena-panel') || document.body : null);
  const bossFinisher = createBossFinisher({
    bossRig,
    vfx,
    cameraFX,
    hud,
    finisherFX,
    playClashBurst,
    onComplete() {
      if (matchState !== 'FINISHER') return;
      bossHp = 0;
      finishMatch('VICTORY');
    }
  });
  let comboTimer = 0;
  let parryCount = 0;
  let matchStartMs = performance.now();
  let enraged = false;
  let lastSlashSeq = 0;
  let lastSealSeq = 0;
  const movement = createPlayerMovement(playerRig.group.position);
  const skills = createHeroSkills({
    playerRig,vfx,show:showWorldDamage,gainRage:n=>rageSystem.add(n),
    heal(amount) { playerHp = Math.min(playerMaxHp,playerHp+amount); }
  });
  const weapon=createHeroAttack({playerRig,vfx,skills});
  const bossDistance=()=>Math.hypot(movement.pose.x-bossRig.group.position.x,movement.pose.z-bossRig.group.position.z);
  const loot = createHuntLoot();
  const hunt = createHuntEncounter({
    scout,playerRig,vfx,hud,skills,show:showWorldDamage,
    collect(item) {
      playerHp = loot.collect(item,playerHp,playerMaxHp);
      hud.setLoot?.(loot.label);
    },
    onHit(amount) {
      rageSystem.add(amount >= 200 ? 28 : amount >= 65 ? 20 : 12);
      bumpCombo(1);
    },
    hurt(amount,blocking) {
      guarding = blocking;
      damagePlayer(amount);
      if (matchState !== 'PLAYING') hunt.stop();
    },
    beginBoss() {
      guarding = false;
      bossRig.group.visible = true;
      vfx.spawnBossExplosion(bossRig.getAnchor('chest'));
      hud.triggerFlash('parry');
      cameraFX.triggerShake(0.45, 0.38);
      if (movement.pose.z<ARENA.bossFront) movePlayer(movement.reset());
      cameraFX.setMode('BATTLE');
      bossAI.start();
      bossRig.playIntro?.();
      hud.showBossIntro?.(stage);
      if(!hud.showBossIntro) hud.showBanner(stage.boss+' xuất hiện!','telegraph',1600);
    }
  });

  function movePlayer(pose) {
    const boss = hunt.active ? hunt.position : bossRig.group.position;
    if (pose.started) vfx.spawnDash(playerRig.group.position);
    playerRig.setMotion(pose,boss);
    bossRig.group.rotation.y = Math.atan2(pose.x-boss.x,pose.z-boss.z);
    cameraFX.setParallax(pose.x/ARENA.radius,pose.z/ARENA.radius);
  }

  function clearAttack() {
    vfx.danger.clear();
    vfx.sliceBossProjectiles();
  }

  const beamClash = createBeamClashSystem();
  const rageSystem = createRageSystem();
  const realm=createRealmUltimate();
  const spirit=createSpiritArts({
    playerRig,vfx,hud,cameraFX,aiDirector,rageSystem,
    heal(value) {
      const gain=Math.min(value,playerMaxHp-playerHp);
      playerHp+=gain;
      if(gain) showWorldDamage(playerRig.getAnchor('head'),'+'+gain+' HP','parry');
    },
    deal(amount) {
      if (hunt.active) hunt.hitDirect(amount,true);
      else damageBoss(amount,'ultimate',true);
    }
  });
  function clearPowers(){
    realm.reset();
    vfx.drawRealm(null);
    spirit.reset();
    hud.readRage?.();
  }
  function powerStatus(seal) {
    return {
      rage: rageSystem.getValue(),
      channel: spirit.status,
      realm: realm.label,
      selection: seal?.active ? seal : null,
      canCast:
        matchState === 'PLAYING' &&
        (!spirit.active || spirit.inFreeForm) &&
        !beamClash.isActive() &&
        (!hunt.active || !!hunt.enemy)
    };
  }
  let postBossPhase = null; // null | 'CHEST' | 'PORTAL'

  function showWorldDamage(worldPos, text, variant) {
    const pos = cameraFX.projectToScreen(worldPos);
    if (!pos.visible) return;
    hud.spawnFloatingDamage(
      pos.xPct + (Math.random() - 0.5) * 4,
      pos.yPct - 4,
      text,
      variant
    );
  }

  function bumpCombo(amount = 1) {
    combo += amount;
    if (combo > maxCombo) maxCombo = combo;
    comboTimer = 3.2;
    hud.setCombo(combo);
    if (combo >= 10) hud.pushToast?.({ id: 'combo10', icon: '🔥', title: '10x COMBO STREAK!', subtitle: 'Nhịp đánh cực mượt', tone: 'gold' });
    if (combo >= 20) hud.pushToast?.({ id: 'combo20', icon: '⚡', title: '20x UNSTOPPABLE!', subtitle: 'Áp đảo toàn diện', tone: 'magenta' });
    if (combo >= 30) hud.pushToast?.({ id: 'combo30', icon: '👑', title: 'RANK SSS · CYBER GOD!', subtitle: 'Đỉnh cao chiến đấu', tone: 'gold' });
  }

  function finishMatch(resultType) {
    clearPowers();
    matchState = resultType;
    movement.stop();
    bossAI.stop();
    clearAttack();
    vfx.setShieldActive(false);
    vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
    vfx.updateBeamClash(false);
    hud.setClashState(false);
    arReticle?.hide();
    cameraFX.setMode('RESULT');

    const won = resultType === 'VICTORY';
    if (won) playVictory();
    else playDefeat();
    const durationSec = Math.max(
      1,
      Math.round(((performance.now() - matchStartMs) / 1000) * 10) / 10
    );
    const rank = !won ? 'B' : durationSec <= 45 && parryCount >= 1 ? 'S' : durationSec <= 75 ? 'A' : 'B';
    const rewards = progression.recordMatch({ won, parries: parryCount });

    const lastStageId = stages[stages.length - 1].id;
    if (won) {
      // Màn thường có màn kế tiếp: Rơi rương -> đi lại mở rương -> mở cổng -> bước vào cổng tự qua màn (KHÔNG cần click!)
      if (stage.count > 0 && stage.id !== lastStageId && campaign) {
        matchState = 'LOOTING';
        postBossPhase = 'CHEST';
        clearAttack();
        arReticle?.hide();
        bossRig.setAdaptiveShield?.(false);
        bossRig.group.visible = false;
        environment?.chest?.spawn(0, -1.55);
        cameraFX.setMode('BATTLE');
        progression.recordMatch({ won: true, parries: parryCount });
        campaign.complete();
        hud.triggerFlash('parry');
        hud.showBanner('🎁 Lại gần mở Rương kho báu!', 'parry', 2600);
        return;
      }
      environment?.chest?.spawn(0, -1.55);
      environment?.chest?.open();
    }

    onMatchEnd?.(resultType);
    hud.showResult({
      type: resultType,
      advance: won && campaign?.complete(),
      finale: won && stage.count > 0 && stage.id === lastStageId,
      rank,
      durationSec,
      parries: parryCount,
      maxCombo,
      rhythmHits,
      heroName: campaign?.hero?.name,
      bossName: stage.boss,
      areaName: stage.area,
      stageId: stage.id,
      coresEarned: rewards.coresEarned,
      newlyUnlocked: rewards.newlyUnlocked
    });
  }

  function damageBoss(amount, variant = 'attack', spiritHit=false) {
    if (matchState !== 'PLAYING' || hunt.active || beamClash.isActive()) return;
    amount = loot.boost(amount);
    const before=bossHp;
    const threshold=Math.floor(stage.hp*35/100);
    // Keep the awakening visible even when an ultimate crosses both thresholds.
    bossHp=Math.max(enraged ? 0 : threshold,bossHp-amount);

    // Đảm bảo mọi trận đấu đều kích hoạt màn Đọ Chưởng Kamehameha (không bị đòn Ulti bỏ qua khi HP tụt thẳng về 0)
    if (stage.id === 'oni' && !beamClash.hasTriggered() && bossHp / stage.hp <= 0.25) {
      bossHp = Math.min(stage.hp*.25, Math.max(120, bossHp));
    }

    bossRig.flashHit();
    if(!spiritHit) rageSystem.add(variant === 'parry' ? 35 : variant === 'ultimate' ? 20 : 14);
    if (variant !== 'parry' && !['telegraph','attack','stunned'].includes(bossAI.getState())) {
      bossRig.setState('hit', 0.2);
    }
    bumpCombo(1);
    showWorldDamage(bossRig.getAnchor('head'), `-${before-bossHp}`, variant);

    if (!enraged && bossHp > 0 && bossHp / stage.hp <= 0.35) {
      enraged = true;
      environment?.setEnraged(true);
      bossRig.setEnraged(true);
      if(stage.id==='abyss') hud.awakening?.play(stage.id);
      aiDirector?.notifyPhase2();
      cameraFX.triggerShake(.32,.29);
      playTelegraph();
      hud.pushStyleCallout?.('BOSS CUỒNG NỘ!', 'magenta');
      hud.pushToast?.({ id: 'phase2', icon: '🔥', title: 'PHASE 2 · CUỒNG NỘ!', subtitle: stage.boss + ' tăng 42% sát thương', tone: 'magenta' });
      hud.showBanner(stage.boss+' · Cuồng nộ 35% · Sát thương +42%', 'telegraph', 1550);
    }

    if (stage.id === 'oni' && beamClash.shouldTrigger(bossHp, stage.hp)) {
      clearPowers();
      beamClash.start();
      bossAI.stop();
      vfx.setShieldActive(false);
      clearAttack();
      guarding = wasGuarding = false;
      playerRig.setGuarding(false);
      movement.stop();
      aiDirector?.breakShield();
      aiDirector?.notifyClash();
      cameraFX.setMode('CLASH');
      playerRig.setState('ultimate', 0);
      bossRig.setState('attack', 0);
      hud.triggerFlash('ultimate');
      hud.showBanner('⚡ ĐỌ CHƯỞNG KAMEHAMEHA!', 'ultimate', 1600);
      playUltimateCharge();
    }

    if (bossHp <= 0) {
      const heroId = campaign?.hero?.id || 'fox';
      const title = spirit.activeSkillName ||
        (spirit.transformed
          ? arts[heroId]?.[2]?.name
          : variant === 'ultimate'
            ? (heroId === 'flame' ? 'THÁI DƯƠNG HỎA LÂN' : heroId === 'fox' ? 'CỬU VĨ NGUYỆT PHÁ' : 'THIÊN LÔI PHÁN QUYẾT')
            : variant === 'parry'
              ? 'PHẢN SÁT CHÍ MẠNG'
              : (heroId === 'flame' ? 'LIỆT DIỄM PHÁ THIÊN' : heroId === 'fox' ? 'TUYỆT TRẢM HỒ ẢNH' : 'TUYỆT TIỄN LÔI ƯNG'));
      const subtitle = spirit.transformed
        ? (heroId === 'flame' ? 'KẾT LIỄU · HỎA LÂN THỨC TỈNH' : heroId === 'fox' ? 'KẾT LIỄU · THIÊN HỒ THỨC TỈNH' : 'KẾT LIỄU · THIÊN ƯNG THỨC TỈNH')
        : variant === 'ultimate'
          ? 'KẾT LIỄU · TUYỆT CHIÊU TỐI THƯỢNG'
          : 'KẾT LIỄU · HẠ GỤC THỦ LĨNH';

      // Enter smooth cinematic FINISHER state: Boss stays visible staggering & dissolving in light
      // while 3D orbit camera + multi-beat VFX + supernova play out cleanly before VICTORY/CHEST!
      finisherPlayed = true;
      matchState = 'FINISHER';
      bossHp = 1; // Internal sentinel during 2.35s showcase; HUD displays 0 HP cleanly via finishing: true
      bossAI.stop();
      movement.stop();
      clearAttack();
      realm.reset();
      vfx.drawRealm(null);
      vfx.setShieldActive(false);
      vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
      vfx.updateBeamClash(false);
      arReticle?.hide();
      bossRig.setAdaptiveShield?.(false);
      guarding = wasGuarding = false;
      playerRig.setGuarding(false);
      bossFinisher.start({ hero: heroId, title, subtitle });
    }
  }

  function damagePlayer(rawAmount) {
    if (matchState !== 'PLAYING') return;

    const blocked = guarding;
    if (spirit.transformed) rawAmount=Math.round(rawAmount*.45);
    const incoming = blocked ? Math.round(rawAmount * 0.3) : rawAmount;
    const finalDmg = hunt.active ? incoming : loot.absorb(incoming);
    if (incoming !== finalDmg) {
      hud.setLoot?.(loot.label);
      showWorldDamage(playerRig.getAnchor('chest'),'Giáp -'+(incoming-finalDmg),'attack');
      if (!finalDmg) return;
    }
    playerHp = Math.max(0, playerHp - finalDmg);
    if (!blocked) {
      combo = 0;
      hud.setCombo(0);
    }
    playerRig.flashHit();
    rageSystem.add(blocked ? 25 : 18);
    if(!spirit.active) playerRig.setState('hit', 0.24);
    playHit();
    cameraFX.triggerShake(blocked ? 0.14 : 0.36, blocked ? 0.12 : 0.24);
    showWorldDamage(
      playerRig.getAnchor('head'),
      blocked ? `-${finalDmg} (ĐỠ)` : `-${finalDmg}`,
      'player-hit'
    );

    if (playerHp <= 0) {
      spirit.reset();
      playerRig.setState('defeat', 0);
      finishMatch('GAME_OVER');
    }
  }

  function handleParried() {
    clearAttack();
    const equipped = progression.getEquippedSkills();
    const isNova = equipped.guard.id === 'aegis_nova';
    parryCount += 1;
    slowMoTimer = 0.25;
    cameraFX.triggerHitStop(55);
    cameraFX.triggerShake(isNova ? 0.55 : 0.42, 0.32);
    hud.triggerFlash('parry');
    hud.pushStyleCallout?.(isNova ? '🛡️ AEGIS NOVA!' : '🛡️ PERFECT PARRY!', 'gold');
    if (parryCount === 1) hud.pushToast?.({ id: 'parry1', icon: '🛡️', title: 'PERFECT PARRY!', subtitle: 'Phản sát thương chí mạng', tone: 'gold' });
    if (parryCount === 3) hud.pushToast?.({ id: 'parry3', icon: '⚡', title: 'PARRY MASTER!', subtitle: '3 lần phản đòn chuẩn xác', tone: 'green' });
    aiDirector?.notifyParry();
    bossRig.setState('stunned', 1.6);

    const shieldPos = playerRig.getAnchor('chest');
    const bossPos = bossRig.getAnchor('chest');
    if (spirit.beast) {
      playAegisNova();
      vfx.spawnBeastParryCounter?.(shieldPos, bossPos, spirit.beast);
      hud.pulseBeastDock?.();
      hud.showBanner(
        spirit.beast === 'flame' ? '🔥 PHẢN TIỄN!' : spirit.beast === 'fox' ? '🦊 HỒ ẢNH PHẢN PHỆ!' : '🦅 LÔI VŨ PHẢN SÁT!',
        'parry',
        1150
      );
      damageBoss(isNova ? 240 : 185, 'parry');
    } else if (isNova) {
      playAegisNova();
      vfx.spawnAegisNova(shieldPos, bossPos);
      playerHp = Math.min(playerMaxHp, playerHp + 15);
      showWorldDamage(playerRig.getAnchor('head'), '+15 HP', 'attack');
      hud.showBanner('⚡ AEGIS NOVA PARRY!', 'parry', 1100);
      damageBoss(200, 'parry');
    } else {
      playParry();
      vfx.spawnParryFlash(shieldPos, bossPos);
      hud.showBanner('⚡ PARRY!', 'parry', 950);
      damageBoss(130, 'parry');
    }
  }

  function drainEffects() {
    // Delayed meteors can generate bolts, then rings. Drain each layer
    // while damage and campaign progression are disabled.
    for (let i=0;i<3;i++) vfx.update(3);
  }

  function restart() {
    clearPowers();
    matchState = 'IDLE';
    bossAI.stop();
    clearAttack();
    drainEffects();
    stage = campaign?.stage || quick;
    loot.reset();
    hud.setLoot?.('');
    const hero=campaign?.hero || heroes[0];
    skills.reset(hero);
    weapon.reset();
    playerRig.setHero(hero);
    bossRig.setBoss?.(stage);
    environment?.setStage?.(stage);
    environment?.closePortal?.();
    hunt.start(stage,hero);
    bossRig.group.visible = !hunt.active;
    if (hunt.active) arReticle?.hide();
    playerMaxHp = campaign?.hero?.maxHp || PLAYER_MAX_HP;
    playerHp = playerMaxHp;
    bossHp = stage.hp;
    matchState = 'PLAYING';
    attackCd = 0;
    ultCd = 0;
    guarding = false;
    wasGuarding = false;
    slowMoTimer = 0;
    ultCamTimer = 0;
    finisherPlayed = false;
    beatClock = 0;
    bossFinisher.reset();
    finisherFX.reset();
    hud.resetMatchFX?.();
    hud.awakening?.prepare(hero.id);
    hud.awakening?.prepare(stage.id);
    combo = 0;
    maxCombo = 0;
    rhythmHits = 0;
    comboTimer = 0;
    parryCount = 0;
    enraged = false;
    lastSlashSeq = 0;
    lastSealSeq = 0;
    postBossPhase = null;
    rageSystem.reset();
    movePlayer(movement.reset());
    beamClash.reset();
    aiDirector?.reset();
    matchStartMs = performance.now();

    environment?.setEnraged(false);
    bossRig.setEnraged(false);
    hud.setCombo(0);
    hud.setClashState(false);
    playerRig.setState('idle', 0);
    playerRig.setGuarding(false);
    playerRig.setChargeLevel(0);
    bossRig.setState('idle', 0);
    bossRig.setTelegraphProgress(0);
    vfx.setShieldActive(false);
    vfx.updateBeamClash(false);
    vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
    cameraFX.setMode(hunt.active ? 'HUNT' : 'BATTLE');
    hud.hideResult();
    if (!hunt.active) {
      bossAI.start();
      bossRig.playIntro?.();
      hud.showBossIntro?.(stage);
    }
  }

  return {
    handlers: {
      onTelegraphStart(attack) {
        bossRig.setState('telegraph',0,attack.id);
        vfx.danger.warn(attack);
        playTelegraph();
        aiDirector?.notifyTelegraph(attack);
        hud.showBanner(attack.name+' · '+attack.hint,'telegraph',attack.windup*1000);
      },
      onTelegraphTick(progress) {
        bossRig.setTelegraphProgress(progress);
        vfx.danger.charge(progress);
      },
      onAttackStart(attack) {
        bossRig.setState('attack',attack.flight);
        vfx.danger.launch();
        if (attack.parry) {
          if (guarding && bossAI.attemptParry()) return;
          vfx.spawnBossAttack(bossRig.getAnchor('chest'),attack.zones[0],attack.flight);
        }
      },
      onAttackImpact(attack) {
        vfx.danger.impact();
        const pose = movement.pose;
        if (!pose.invulnerable && inDanger(attack,pose)) {
          damagePlayer(attack.damage);
          return;
        }
        if (pose.invulnerable) {
          slowMoTimer = .2;
          aiDirector?.notifyDodge();
          hud.showBanner('LƯỚT NÉ HOÀN HẢO','parry',750);
        }
        bumpCombo(pose.invulnerable ? 2 : 1);
        showWorldDamage(playerRig.getAnchor('head'),'NÉ ĐÒN!','attack');
      },
      onParried() {
        handleParried();
      }
    },
    leave() {
      bossFinisher.reset();
      clearPowers();
      hunt.stop();
      matchState = 'IDLE';
      bossAI.stop();
      clearAttack();
      beamClash.reset();
      vfx.setShieldActive(false);
      vfx.updateBeamClash(false);
      vfx.updateChargeParticles(false,0,playerRig.getAnchor('chest'));
      // Expire travelling effects while damage handlers are inactive.
      drainEffects();
      movePlayer(movement.reset());
      playerRig.setArmPose(null);
      playerRig.setGuarding(false);
      playerRig.setChargeLevel(0);
      aiDirector?.reset();
      environment.setEnraged(false);
      hud.hideResult();
      hud.setClashState(false);
      hud.setCombo(0);
      arReticle?.hide();
    },
    start: restart,
    restart,
    isClashing: () => beamClash.isActive(),
    update(dt, visionState, slashState, spatialState, sealState) {
      // Keep cooldowns, attacks and motion on one clock under the full-screen shot.
      if(matchState==='PLAYING') dt *= hud.awakening?.rate ?? 1;
      if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - dt);
      beatClock += dt;
      const simDt = slowMoTimer > 0 ? dt * 0.25 : dt;

      if (matchState === 'FINISHER') {
        const f = bossFinisher.update(dt);
        if (f) {
          playerRig.update(f.simDt);
          bossRig.update(f.simDt);
          if (spirit.transformed) {
            vfx.spirits.animate?.(
              { hero: spirit.beast, tier: 3, duration: 120, hits: [[0, 0]] },
              beatClock,
              playerRig.group,
              bossRig.getAnchor('chest'),
              f.simDt,
              1
            );
          }
          vfx.update(f.vfxDt);
        }
        return {
          playerHp,
          playerMaxHp,
          bossHp,
          bossMaxHp: stage.hp,
          finishing: matchState === 'FINISHER',
          objective: matchState === 'LOOTING'
            ? (postBossPhase === 'CHEST' ? '🎁 Mở Rương kho báu' : '🌀 Vào Cổng Truyền Tống')
            : stage.boss,
          attackCd: 0,
          attackMaxCd: 0.5,
          ultCd,
          ultMaxCd: 8,
          dashCooldown: movement.pose.cooldown,
          guarding: false,
          rage: rageSystem.getValue(),
          chargeProgress: 0,
          spiritActive: Boolean(spirit.transformed),
          equipped: progression.getEquippedSkills()
        };
      }

      const canMove = (matchState === 'PLAYING' || matchState === 'LOOTING') && !beamClash.isActive();
      playerRig.setArmPose(canMove ? spatialState?.arms : null);
      const hero=campaign?.hero || heroes[0];
      const chase=!spirit.introActive && !spirit.beast && matchState==='PLAYING' && hero.id!=='hawk' && visionState.activeGesture==='DOUBLE_PINCH';
      const input=chase ? approachTarget(spatialState,movement.pose,
        hunt.active ? hunt.enemy : bossRig.group.position,(hunt.active ? reach : bossReach)+(hero.id==='flame' ? .85 : 0)) : spatialState;
      if (canMove) movePlayer(movement.update(simDt,input,hunt.active || matchState === 'LOOTING',realm.terrain(movement.pose)));

      // Luồng qua màn không cần click: Lại gần Rương -> Bật nắp -> Mở Cổng -> Bước vào Cổng -> Qua map mới!
      if (matchState === 'LOOTING') {
        const px = movement.pose.x;
        const pz = movement.pose.z;
        if (postBossPhase === 'CHEST') {
          if (Math.hypot(px - 0, pz - -1.55) <= 2.1) {
            postBossPhase = 'PORTAL';
            environment?.chest?.open();
            playerHp = Math.min(playerMaxHp, playerHp + 25);
            vfx.spawnParryFlash(
              playerRig.getAnchor('chest').clone().set(0, 0.9, -1.55),
              bossRig.getAnchor('chest')
            );
            playVictory();
            environment?.openPortal?.(0x64faff);
            hud.showBanner('🌀 Đã mở Cổng Truyền Tống! Bước vào cổng để qua màn!', 'ultimate', 2800);
          }
        } else if (postBossPhase === 'PORTAL') {
          if (Math.hypot(px - 0, pz - -4.8) <= 2.45) {
            postBossPhase = null;
            environment?.closePortal?.();
            hud.triggerFlash('ultimate');
            campaign.select(campaign.index + 1);
            restart();
            return {
              playerHp, playerMaxHp, bossHp, bossMaxHp: stage.hp,
              objective: stage.boss, attackCd, attackMaxCd: 0.5,
              ultCd, ultMaxCd: 8, dashCooldown: movement.pose.cooldown,
              guarding: false, rage: rageSystem.getValue(), chargeProgress: 0,
              equipped: progression.getEquippedSkills()
            };
          }
        }
        playerRig.update(simDt);
        bossRig.update(simDt);
        vfx.update(simDt);
        return {
          playerHp, playerMaxHp, bossHp: 0, bossMaxHp: stage.hp,
          objective: postBossPhase === 'CHEST' ? '🎁 Mở Rương kho báu' : '🌀 Vào Cổng Truyền Tống',
          attackCd: 0, attackMaxCd: 0.5, ultCd: 0, ultMaxCd: 8,
          dashCooldown: movement.pose.cooldown, guarding: false,
          rage: rageSystem.getValue(), chargeProgress: 0,
          equipped: progression.getEquippedSkills()
        };
      }

      if (comboTimer > 0) {
        comboTimer = Math.max(0, comboTimer - dt);
        if (comboTimer === 0 && combo > 0) {
          combo = 0;
          hud.setCombo(0);
        }
      }

      const equipped = progression.getEquippedSkills();
      const atkMaxCd = hero?.shotCd || equipped.attack.cooldown || 0.5;
      const ultMaxCd = equipped.ultimate.cooldown || 8.0;

      // Phát hiện 1 lần vung tay chém mới
      let slashedThisFrame = Boolean(slashState?.manual);
      if (slashState?.seq < lastSlashSeq) lastSlashSeq = 0;
      if (slashState && slashState.seq > lastSlashSeq) {
        lastSlashSeq = slashState.seq;
        slashedThisFrame = true;
      }

      const confirmed=sealState?.triggered && sealState.seq!==lastSealSeq;
      if (sealState?.seq!=null) lastSealSeq=sealState.seq;
      const tier=hud.readRage?.() || sealState?.manual || (confirmed ? sealState.tier : 0);

      if (matchState === 'PLAYING') {
        if(!beamClash.isActive() && (tier || spirit.active)) {
          const target=hunt.active ? (hunt.enemy ? scout.anchor() : null) : bossRig.getAnchor('chest');
          spirit.update(simDt,hero,tier,target);
        }
        if(matchState!=='PLAYING') {
          return {playerHp,playerMaxHp,bossHp,bossMaxHp:stage.hp,attackCd,attackMaxCd:atkMaxCd,
            ultCd,ultMaxCd,guarding:false,dashCooldown:0,chargeProgress:0,equipped,...powerStatus()};
        }
        const casting = spirit.introActive || spirit.castingArt;
        const active = casting ? 'NONE' : visionState.activeGesture;
        const charge = casting ? 0 : visionState.chargeProgress || 0;
        if(casting) slashedThisFrame=false;

        if (hunt.active) {
          const stats = hunt.update(simDt,movement.pose,active,slashedThisFrame,equipped,spirit.beast,spirit.strike);
          playerRig.update(simDt);
          vfx.update(simDt);
          const beatPhaseHunt = beatClock % 0.62;
          return {
            ...stats,
            playerHp,
            playerMaxHp,
            comboRatio: combo > 0 ? Math.min(1, comboTimer / 3.2) : 0,
            beatOn: beatPhaseHunt < 0.13 || beatPhaseHunt > 0.49,
            spiritActive: Boolean(spirit.transformed),
            ...powerStatus(sealState)
          };
        }

        if (movement.pose.started && bossDistance()<=bossReach && !beamClash.isActive()) {
          skills.dash(bossRig.getAnchor('chest'),damageBoss,spirit.beast);
        }

        // Ưu tiên màn Đọ Chưởng Kamehameha nếu đang diễn ra
        if (beamClash.isActive()) {
          const isPushing =
            active === 'DOUBLE_OPEN_PALM' ||
            charge > 0 ||
            visionState.handStates?.includes('OPEN_PALM');
          const clashRes = beamClash.update(dt, {
            isPushing,
            slashed: slashedThisFrame
          });
          if (slashedThisFrame) playSlash();

          const pFront = playerRig.getAnchor('front');
          const bChest = bossRig.getAnchor('chest');
          vfx.updateBeamClash(clashRes.active, pFront, bChest, clashRes.balance);
          hud.setClashState(clashRes.active, clashRes.balance);
          cameraFX.triggerShake(0.14, 0.08);

          if (clashRes.outcome === 'PLAYER_WIN') {
            playClashBurst();
            hud.triggerFlash('ultimate');
            hud.showBanner('💥 ĐẨY NGƯỢC THÀNH CÔNG!', 'parry', 1200);
            cameraFX.triggerHitStop(65);
            cameraFX.triggerShake(0.75, 0.5);
            damageBoss(Math.max(bossHp, 400), 'ultimate');
          } else if (clashRes.outcome === 'BOSS_WIN') {
            cameraFX.setMode('BATTLE');
            playerRig.setState('hit', 0.35);
            bossRig.setState('idle', 0);
            damagePlayer(35);
            if (matchState === 'PLAYING') bossAI.start();
          }

          if (!cameraFX.consumeHitStop(dt)) {
            playerRig.update(simDt);
            bossRig.update(simDt);
            vfx.update(simDt);
          }

          return {
            playerHp,
            playerMaxHp,
            bossHp,
            bossMaxHp: stage.hp,
            attackCd,
            attackMaxCd: atkMaxCd,
            ultCd,
            ultMaxCd: ultMaxCd,
            dashCooldown: movement.pose.cooldown,
            guarding: false,
            chargeProgress: charge,
            equipped
          };
        }

        // A timed counter still intercepts an incoming projectile at any range.
        if (slashedThisFrame && bossAI.isInParryWindow() && vfx.sliceBossProjectiles() && bossAI.sliceBolt()) {
          vfx.danger.clear();
          bumpCombo(2);
          hud.triggerFlash('parry');
          hud.showBanner('Phản đạn!', 'parry', 850);
          damageBoss(95,'parry');
        }

        ultCd = Math.max(0, ultCd - dt);

        if (ultCamTimer > 0) {
          ultCamTimer = Math.max(0, ultCamTimer - dt);
          if (ultCamTimer === 0) cameraFX.setMode('BATTLE');
        }

        // Skill 2: Guard / Parry
        guarding = active === 'DOUBLE_FIST';
        playerRig.setGuarding(guarding);
        vfx.setShieldActive(guarding, playerRig.getAnchor('chest'));
        if (guarding && !wasGuarding) {
          playGuard();
          playerRig.setState('guard', 0.28);
          if (bossAI.isInParryWindow()) bossAI.attemptParry();
        }
        wasGuarding = guarding;

        weapon.update(simDt,{
          hero,target:bossRig.group,anchor:()=>bossRig.getAnchor('chest'),
          range:bossDistance,reach:bossReach,active,heavy:slashedThisFrame,equipped,
          beast:spirit.beast,onBeastStrike:spirit.strike,
          valid:()=>matchState==='PLAYING' && !hunt.active && !beamClash.isActive(),
          impact(amount,heavy) {
            if (heavy && aiDirector?.breakShield()) {
              hud.showBanner('Phá giáp!', 'parry', 850);
              damageBoss(180,'parry');
              return;
            }
            if (!heavy) aiDirector?.recordBasicAttack();
            const shielded=aiDirector?.isShielded();
            const crit=heavy && ['telegraph','stunned'].includes(bossAI.getState());
            const beatPhase = beatClock % 0.62;
            const onBeat = !shielded && (beatPhase < 0.13 || beatPhase > 0.49);
            if (onBeat) {
              rhythmHits += 1;
              finisherFX.triggerBeat();
              hud.pushStyleCallout?.('♪ NHỊP CHUẨN +20%', 'gold');
              if (rhythmHits === 3) {
                hud.pushToast?.({ id: 'rhythm3', icon: '🎵', title: 'RHYTHM MASTER!', subtitle: '3 đòn đánh trúng nhịp +20% DMG', tone: 'gold' });
              }
            }
            playHit();
            cameraFX.triggerShake(heavy ? .21 : .09,.13);
            damageBoss(Math.round(amount*(shielded ? .23 : crit ? 1.45 : 1)*(onBeat ? 1.2 : 1)),
              shielded ? 'player-hit' : crit ? 'parry' : onBeat ? 'rhythm' : 'attack');
          }
        });
        attackCd=weapon.cooldown;

        // Skill 3: Ultimate (Hyper Laser / Meteor Storm) + pitch-shifted charge synth
        const canCharge = ultCd <= 0 && charge > 0 && active !== 'DOUBLE_OPEN_PALM';
        playerRig.setChargeLevel(ultCd <= 0 ? charge : 0);
        if (canCharge) playerRig.setState('charge', 0.16);
        updateChargeTone(ultCd <= 0 && charge > 0 ? charge : 0, Math.min(1, charge * 1.15));
        vfx.updateChargeParticles(
          ultCd <= 0 && charge > 0,
          charge,
          playerRig.getAnchor('chest')
        );

        if (active === 'DOUBLE_OPEN_PALM' && ultCd <= 0) {
          ultCd = ultMaxCd;
          ultCamTimer = 1.05;
          cameraFX.setMode('ULTIMATE');
          playerRig.setState('ultimate', 0.72);
          hud.triggerFlash('ultimate');
          playUltimateCharge();
          aiDirector?.breakShield();
          vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));

          const beastUlt = spirit.beast ? BEAST_ULTIMATE[spirit.beast] : null;
          if (beastUlt) {
            spirit.strike(1.25, 2, 'art3');
            hud.triggerSkillCutIn?.({
              heroId: spirit.beast,
              tier: 3,
              skillName: equipped.ultimate.id === 'meteor_storm' ? beastUlt.meteorBanner.replace(/^[^\s]+\s/, '') : beastUlt.beamBanner.replace(/^[^\s]+\s/, '')
            });
            const meteor = equipped.ultimate.id === 'meteor_storm';
            playClashBurst();
            hud.showBanner(meteor ? beastUlt.meteorBanner : beastUlt.beamBanner,'ultimate',1050);
            vfx.spawnBeastArtHit(spirit.origin,bossRig.getAnchor('chest'),spirit.beast,meteor ? 3 : 2,2,true);
            cameraFX.triggerShake(.5,.36);
            damageBoss(meteor ? beastUlt.meteorDmg : beastUlt.beamDmg,'ultimate');
          } else if (equipped.ultimate.id === 'meteor_storm') {
            playMeteorStorm();
            hud.showBanner('☄️ METEOR STORM!', 'ultimate', 1050);
            vfx.spawnMeteorStorm(bossRig.getAnchor('chest'), () => {
              if (matchState !== 'PLAYING' || beamClash.isActive()) return;
              cameraFX.triggerHitStop(58);
              cameraFX.triggerShake(0.62, 0.45);
              playHit();
              damageBoss(360, 'ultimate');
            });
          } else {
            playUltimateBeam();
            hud.showBanner('⚡ HYPER LASER!', 'ultimate', 950);
            const fromPos = playerRig.getAnchor('front');
            vfx.spawnUltimateLaser(fromPos, bossRig.getAnchor('chest'));
            cameraFX.triggerHitStop(55);
            cameraFX.triggerShake(0.54, 0.4);
            damageBoss(260, 'ultimate');
          }
        }
      }

      if (!cameraFX.consumeHitStop(dt)) {
        playerRig.update(simDt);
        bossRig.update(simDt);
        vfx.update(simDt);
        if (matchState === 'PLAYING' && !beamClash.isActive()) {
          bossAI.update(simDt,enraged,movement.pose,stage.id);
          if(matchState==='PLAYING' && !beamClash.isActive()){
            const previous=realm.label;
            const field=realm.update(simDt,stage.id,movement.pose,enraged,guarding,damagePlayer);
            if(field && !previous) {
              playTelegraph();
              vfx.realmCast(bossRig.getAnchor('chest'),stage.color);
            }
            vfx.drawRealm(field);
          }
        }
      }

      // Cập nhật VR-AR Target Lock-On Reticle bám tọa độ Boss 3D
      if (matchState === 'PLAYING' && arReticle) {
        const chest = bossRig.getAnchor('chest');
        const proj = cameraFX.projectToScreen(chest);
        const mode = aiDirector?.isShielded()
          ? 'shielded'
          : bossAI.getState() === 'stunned' || bossAI.getState() === 'telegraph'
          ? 'crit'
          : 'normal';
        arReticle.update({
          visible: proj.visible,
          xPct: proj.xPct,
          yPct: proj.yPct,
          mode,
          distance: chest.distanceTo(playerRig.getAnchor('chest'))
        });
      } else {
        arReticle?.hide();
      }

      const beatPhaseNow = beatClock % 0.62;
      return {
        playerHp,
        playerMaxHp,
        bossHp,
        bossMaxHp: stage.hp,
        objective:stage.boss,
        attackCd,
        attackMaxCd: atkMaxCd,
        ultCd,
        ultMaxCd: ultMaxCd,
        dashCooldown: movement.pose.cooldown,
        guarding,
        comboRatio: combo > 0 ? Math.min(1, comboTimer / 3.2) : 0,
        beatOn: beatPhaseNow < 0.13 || beatPhaseNow > 0.49,
        spiritActive: Boolean(spirit.transformed),
        ...powerStatus(sealState),
        chargeProgress: ultCd <= 0 ? visionState.chargeProgress || 0 : 0,
        equipped
      };
    }
  };
}
