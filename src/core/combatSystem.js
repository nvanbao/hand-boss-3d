import {
  playAttack,
  playThunderBarrage,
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
  playClashBurst
} from '../audio/skillSFX.js';
import { createBeamClashSystem } from './beamClashSystem.js';
import { createRageSystem } from './rageSystem.js';
import { createPlayerMovement, ARENA } from './playerMovement.js';
import { inDanger } from './bossPatterns.js';

import { createHuntLoot } from './huntLoot.js';
import { quick } from './huntCampaign.js';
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
  let combo = 0;
  let comboTimer = 0;
  let parryCount = 0;
  let matchStartMs = performance.now();
  let enraged = false;
  let lastSlashSeq = 0;
  let lastSealSeq = 0;
  const movement = createPlayerMovement(playerRig.group.position);
  const skills = createHeroSkills({
    playerRig,vfx,show:showWorldDamage,
    heal(amount) { playerHp = Math.min(playerMaxHp,playerHp+amount); }
  });
  const loot = createHuntLoot();
  const hunt = createHuntEncounter({
    scout,playerRig,vfx,hud,skills,show:showWorldDamage,
    collect(item) {
      playerHp = loot.collect(item,playerHp,playerMaxHp);
      hud.setLoot?.(loot.label);
    },
    onHit(amount) {
      rageSystem.add(amount >= 200 ? 28 : amount >= 65 ? 20 : 12);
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
      hud.showBanner(stage.boss+' xuất hiện!','telegraph',1600);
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
    comboTimer = 3.2;
    hud.setCombo(combo);
  }

  function finishMatch(resultType) {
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

    if (won) {
      // Màn thường có màn kế tiếp: Rơi rương -> đi lại mở rương -> mở cổng -> bước vào cổng tự qua màn (KHÔNG cần click!)
      if (stage.count > 0 && stage.id !== 'void' && campaign) {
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
      finale: won && stage.count > 0 && stage.id === 'void',
      rank,
      durationSec,
      parries: parryCount,
      coresEarned: rewards.coresEarned,
      newlyUnlocked: rewards.newlyUnlocked
    });
  }

  function damageBoss(amount, variant = 'attack') {
    if (matchState !== 'PLAYING' || hunt.active || beamClash.isActive()) return;
    amount = loot.boost(amount);
    bossHp = Math.max(0, bossHp - amount);

    // Đảm bảo mọi trận đấu đều kích hoạt màn Đọ Chưởng Kamehameha (không bị đòn Ulti bỏ qua khi HP tụt thẳng về 0)
    if (stage.id === 'oni' && !beamClash.hasTriggered() && bossHp / stage.hp <= 0.25) {
      bossHp = Math.min(stage.hp*.25, Math.max(120, bossHp));
    }

    bossRig.flashHit();
    rageSystem.add(variant === 'parry' ? 35 : variant === 'ultimate' ? 20 : 14);
    if (variant !== 'parry' && !['telegraph', 'stunned'].includes(bossAI.getState())) {
      bossRig.setState('hit', 0.2);
    }
    bumpCombo(1);
    showWorldDamage(bossRig.getAnchor('head'), `-${amount}`, variant);

    if (!enraged && bossHp > 0 && bossHp / stage.hp <= 0.35) {
      enraged = true;
      environment?.setEnraged(true);
      bossRig.setEnraged(true);
      aiDirector?.notifyPhase2();
      hud.showBanner('🔥 PHASE 2 (35% HP): BOSS CUỒNG NỘ!', 'telegraph', 1450);
    }

    if (stage.id === 'oni' && beamClash.shouldTrigger(bossHp, stage.hp)) {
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
      slowMoTimer = 0.45;
      vfx.spawnBossExplosion(bossRig.getAnchor('chest'));
      cameraFX.triggerShake(0.65, 0.5);
      bossRig.setState('defeat', 0);
      finishMatch('VICTORY');
    }
  }

  function damagePlayer(rawAmount) {
    if (matchState !== 'PLAYING') return;

    const blocked = guarding;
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
    playerRig.setState('hit', 0.24);
    playHit();
    cameraFX.triggerShake(blocked ? 0.14 : 0.36, blocked ? 0.12 : 0.24);
    showWorldDamage(
      playerRig.getAnchor('head'),
      blocked ? `-${finalDmg} (ĐỠ)` : `-${finalDmg}`,
      'player-hit'
    );

    if (playerHp <= 0) {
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
    aiDirector?.notifyParry();
    bossRig.setState('stunned', 1.6);

    const shieldPos = playerRig.getAnchor('chest');
    const bossPos = bossRig.getAnchor('chest');
    if (isNova) {
      playAegisNova();
      vfx.spawnAegisNova(shieldPos, bossPos);
      playerHp = Math.min(PLAYER_MAX_HP, playerHp + 15);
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
    matchState = 'IDLE';
    bossAI.stop();
    clearAttack();
    drainEffects();
    stage = campaign?.stage || quick;
    loot.reset();
    hud.setLoot?.('');
    skills.reset(campaign?.hero);
    bossRig.setBoss?.(stage);
    environment?.setStage?.(stage);
    environment?.closePortal?.();
    hunt.start(stage);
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
    combo = 0;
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
    if (!hunt.active) bossAI.start();
  }

  return {
    handlers: {
      onTelegraphStart(attack) {
        bossRig.setState('telegraph',0);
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
      if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - dt);
      const simDt = slowMoTimer > 0 ? dt * 0.25 : dt;

      const canMove = (matchState === 'PLAYING' || matchState === 'LOOTING') && !beamClash.isActive();
      playerRig.setArmPose(canMove ? spatialState?.arms : null);
      if (canMove) movePlayer(movement.update(simDt,spatialState,hunt.active || matchState === 'LOOTING'));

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
      const hero = campaign?.hero;
      const atkMaxCd = hero?.shotCd || equipped.attack.cooldown || 0.5;
      const ultMaxCd = equipped.ultimate.cooldown || 8.0;

      // Phát hiện 1 lần vung tay chém mới
      let slashedThisFrame = Boolean(slashState?.manual);
      if (slashState?.seq < lastSlashSeq) lastSlashSeq = 0;
      if (slashState && slashState.seq > lastSlashSeq) {
        lastSlashSeq = slashState.seq;
        slashedThisFrame = true;
      }

      // Phát hiện Kết Ấn kiểu Naruto (2 tay chập gần nhau)
      let sealTriggered = false;
      if (sealState?.seq < lastSealSeq) lastSealSeq = 0;
      if (sealState && sealState.seq > lastSealSeq) {
        lastSealSeq = sealState.seq;
        sealTriggered = true;
      }

      if (matchState === 'PLAYING') {
        const active = visionState.activeGesture;
        const charge = visionState.chargeProgress || 0;

        if (sealTriggered && !beamClash.isActive()) {
          const sign = sealState?.sign;
          const sealPower = rageSystem.consumeForSeal(sign);
          if (!sealPower) {
            const need = sign === 'BIRD' ? 3 : sign === 'RAM' ? 2 : 1;
            hud.showBanner(`⚠️ ${sign || 'Kết Ấn'} cần ${need} nấc Nộ!`, 'telegraph', 1000);
          } else {
            playAegisNova();
            playerRig.setState('ultimate', 0.55);
            if (sealPower.breakShield) aiDirector?.breakShield();
            if (sealPower.heal) {
              playerHp = Math.min(playerMaxHp, playerHp + sealPower.heal);
              showWorldDamage(playerRig.getAnchor('head'), `+${sealPower.heal} HP`, 'attack');
            }
            if (sealPower.tier === 3) slowMoTimer = 0.28;
            hud.triggerFlash(sealPower.tier >= 2 ? 'ultimate' : 'parry');
            hud.showBanner(
              `☯️ ${sealPower.name} • -${sealPower.damage}!`,
              sealPower.banner,
              1400
            );
            const targetAnchor = hunt.active ? scout.anchor() : bossRig.getAnchor('chest');
            vfx.spawnAegisNova(playerRig.getAnchor('chest'), targetAnchor);
            cameraFX.triggerHitStop(sealPower.tier === 3 ? 65 : 50);
            cameraFX.triggerShake(0.38 + sealPower.tier * 0.14, 0.38);
            if (hunt.active) {
              showWorldDamage(targetAnchor, `-${sealPower.damage}`, 'ultimate');
              hunt.hitDirect?.(sealPower.damage);
            } else {
              damageBoss(sealPower.damage, 'ultimate');
            }
          }
        }

        if (hunt.active) {
          const stats = hunt.update(simDt,movement.pose,active,slashedThisFrame,equipped);
          playerRig.update(simDt);
          vfx.update(simDt);
          return {...stats,playerHp,playerMaxHp,rage:rageSystem.getValue()};
        }

        if (movement.pose.started && !beamClash.isActive()) {
          skills.dash(bossRig.getAnchor('chest'),damageBoss);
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
            playerMaxHp: PLAYER_MAX_HP,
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

        // Xử lý vung tay chém gió (Velocity Cyber-Slash + chém đôi đạn Boss)
        if (slashedThisFrame) {
          playSlash();
          playerRig.setState('slash', 0.38);
          vfx.spawnSlashArc(
            playerRig.getAnchor('front'),
            bossRig.getAnchor('chest'),
            slashState?.angle || 0
          );
          const sliced = vfx.sliceBossProjectiles();
          if (sliced && bossAI.sliceBolt()) vfx.danger.clear();
          const brokeShield = aiDirector?.breakShield();
          if (brokeShield) {
            bumpCombo(2);
            hud.triggerFlash('parry');
            hud.showBanner('💥 PHÁ GIÁP AI! CRIT!', 'parry', 1000);
            bossRig.setState('stunned', 1.3);
            damageBoss(180, 'parry');
          } else if (sliced > 0) {
            bumpCombo(2);
            hud.triggerFlash('parry');
            hud.showBanner('⚔️ CHÉM ĐÔI ĐẠN BOSS!', 'parry', 900);
            damageBoss(95 * sliced, 'parry');
          } else {
            const isCrit =
              bossAI.getState() === 'telegraph' ||
              bossAI.getState() === 'stunned';
            damageBoss(isCrit ? 110 : 55, isCrit ? 'parry' : 'attack');
          }
        }

        attackCd = Math.max(0, attackCd - dt);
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

        // Skill 1: Attack (Plasma Bolt / Thunder Barrage)
        if (active === 'DOUBLE_PINCH' && attackCd <= 0) {
          attackCd = atkMaxCd;
          playerRig.setState('attack', 0.28);
          aiDirector?.recordBasicAttack();
          const from = playerRig.getAnchor('front');
          const to = bossRig.getAnchor('chest');
          const isShielded = aiDirector?.isShielded();
          if (equipped.attack.id === 'thunder_barrage') {
            playThunderBarrage();
            vfx.spawnThunderBarrage(from, to, () => {
              if (matchState !== 'PLAYING' || beamClash.isActive()) return;
              cameraFX.triggerHitStop(42);
              cameraFX.triggerShake(0.22, 0.16);
              playHit();
              damageBoss(skills.shot(to,isShielded ? 16 : 72), isShielded ? 'player-hit' : 'attack');
            });
          } else {
            playAttack();
            vfx.spawnAttackBolt(from, to, () => {
              if (matchState !== 'PLAYING' || beamClash.isActive()) return;
              cameraFX.triggerHitStop(40);
              cameraFX.triggerShake(0.16, 0.14);
              playHit();
              damageBoss(skills.shot(to,isShielded ? 10 : 45), isShielded ? 'player-hit' : 'attack');
            });
          }
        }

        // Skill 3: Ultimate (Hyper Laser / Meteor Storm)
        const canCharge = ultCd <= 0 && charge > 0 && active !== 'DOUBLE_OPEN_PALM';
        playerRig.setChargeLevel(ultCd <= 0 ? charge : 0);
        if (canCharge) playerRig.setState('charge', 0.16);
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

          if (equipped.ultimate.id === 'meteor_storm') {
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
            vfx.spawnUltimateLaser(
              playerRig.getAnchor('front'),
              bossRig.getAnchor('chest')
            );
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
        rage: rageSystem.getValue(),
        chargeProgress: ultCd <= 0 ? visionState.chargeProgress || 0 : 0,
        equipped
      };
    }
  };
}
