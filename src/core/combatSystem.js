const PLAYER_MAX_HP = 100;
const BOSS_MAX_HP = 1000;
const ATTACK_COOLDOWN = 0.5;
const ULTIMATE_COOLDOWN = 8.0;

/**
 * Kết nối gestureClassifier -> 3 Skill, HP, Parry (slow-mo 0.25s), Ultimate chargeProgress & Restart.
 */
export function createCombatSystem({
  playerRig,
  bossRig,
  bossAI,
  vfx,
  cameraFX,
  hud
}) {
  let playerHp = PLAYER_MAX_HP;
  let bossHp = BOSS_MAX_HP;
  let matchState = 'PLAYING'; // 'PLAYING' | 'VICTORY' | 'GAME_OVER'
  let attackCd = 0;
  let ultCd = 0;
  let guarding = false;
  let wasGuarding = false;
  let slowMoTimer = 0;
  let ultCamTimer = 0;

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

  function damageBoss(amount, variant = 'attack') {
    if (matchState !== 'PLAYING') return;
    bossHp = Math.max(0, bossHp - amount);
    bossRig.flashHit();
    bossRig.setState('hit', 0.2);
    showWorldDamage(bossRig.getAnchor('head'), `-${amount}`, variant);

    if (bossHp <= 0) {
      matchState = 'VICTORY';
      bossAI.stop();
      bossRig.setState('defeat', 0);
      vfx.setShieldActive(false);
      vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
      cameraFX.setMode('RESULT');
      hud.showResult('VICTORY');
    }
  }

  function damagePlayer(rawAmount) {
    if (matchState !== 'PLAYING') return;
    const blocked = guarding;
    const finalDmg = blocked ? Math.round(rawAmount * 0.3) : rawAmount;
    playerHp = Math.max(0, playerHp - finalDmg);
    playerRig.flashHit();
    playerRig.setState('hit', 0.24);
    cameraFX.triggerShake(blocked ? 0.14 : 0.36, blocked ? 0.12 : 0.24);
    showWorldDamage(
      playerRig.getAnchor('head'),
      blocked ? `-${finalDmg} (ĐỠ)` : `-${finalDmg}`,
      'player-hit'
    );

    if (playerHp <= 0) {
      matchState = 'GAME_OVER';
      bossAI.stop();
      playerRig.setState('defeat', 0);
      vfx.setShieldActive(false);
      vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
      cameraFX.setMode('RESULT');
      hud.showResult('GAME_OVER');
    }
  }

  function handleParried(reflectDamage) {
    slowMoTimer = 0.25;
    cameraFX.triggerHitStop(55);
    cameraFX.triggerShake(0.42, 0.28);
    bossRig.setState('stunned', 1.6);
    vfx.spawnParryFlash(playerRig.getAnchor('chest'), bossRig.getAnchor('chest'));
    hud.showBanner('⚡ PARRY!', 'parry', 950);
    damageBoss(reflectDamage, 'parry');
  }

  function restart() {
    playerHp = PLAYER_MAX_HP;
    bossHp = BOSS_MAX_HP;
    matchState = 'PLAYING';
    attackCd = 0;
    ultCd = 0;
    guarding = false;
    wasGuarding = false;
    slowMoTimer = 0;
    ultCamTimer = 0;

    playerRig.setState('idle', 0);
    playerRig.setChargeLevel(0);
    bossRig.setState('idle', 0);
    bossRig.setTelegraphProgress(0);
    vfx.setShieldActive(false);
    vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
    cameraFX.setMode('BATTLE');
    hud.hideResult();
    bossAI.start();
  }

  return {
    handlers: {
      onTelegraphStart() {
        bossRig.setState('telegraph', 1.5);
        hud.showBanner('CẢNH BÁO! NẮM 2 TAY ĐỂ PARRY', 'telegraph', 1200);
      },
      onTelegraphTick(progress) {
        bossRig.setTelegraphProgress(progress);
      },
      onAttackStart() {
        bossRig.setState('attack', 0.35);
        vfx.spawnBossAttack(bossRig.getAnchor('chest'), playerRig.getAnchor('chest'));
        if (guarding) {
          bossAI.attemptParry();
        }
      },
      onAttackImpact(damage) {
        damagePlayer(damage);
      },
      onParried(reflectDamage) {
        handleParried(reflectDamage);
      }
    },
    start: restart,
    restart,
    update(dt, visionState) {
      if (slowMoTimer > 0) {
        slowMoTimer = Math.max(0, slowMoTimer - dt);
      }
      const simDt = slowMoTimer > 0 ? dt * 0.25 : dt;

      if (matchState === 'PLAYING') {
        attackCd = Math.max(0, attackCd - dt);
        ultCd = Math.max(0, ultCd - dt);

        if (ultCamTimer > 0) {
          ultCamTimer = Math.max(0, ultCamTimer - dt);
          if (ultCamTimer === 0) cameraFX.setMode('BATTLE');
        }

        const active = visionState.activeGesture;
        const charge = visionState.chargeProgress || 0;

        // Skill 2: Guard / Parry (Double Fist)
        guarding = active === 'DOUBLE_FIST';
        vfx.setShieldActive(guarding, playerRig.getAnchor('chest'));
        if (guarding && !wasGuarding) {
          playerRig.setState('guard', 0.28);
          if (bossAI.isInParryWindow()) {
            bossAI.attemptParry();
          }
        }
        wasGuarding = guarding;

        // Skill 1: Attack (Double Pinch)
        if (active === 'DOUBLE_PINCH' && attackCd <= 0) {
          attackCd = ATTACK_COOLDOWN;
          playerRig.setState('attack', 0.28);
          vfx.spawnAttackBolt(
            playerRig.getAnchor('front'),
            bossRig.getAnchor('chest'),
            () => {
              cameraFX.triggerHitStop(40);
              cameraFX.triggerShake(0.16, 0.14);
              damageBoss(45, 'attack');
            }
          );
        }

        // Skill 3: Ultimate (Double Open Palm) + instant charge particles
        const canCharge = ultCd <= 0 && charge > 0 && active !== 'DOUBLE_OPEN_PALM';
        playerRig.setChargeLevel(ultCd <= 0 ? charge : 0);
        if (canCharge) {
          playerRig.setState('charge', 0.16);
        }
        vfx.updateChargeParticles(
          ultCd <= 0 && charge > 0,
          charge,
          playerRig.getAnchor('chest')
        );

        if (active === 'DOUBLE_OPEN_PALM' && ultCd <= 0) {
          ultCd = ULTIMATE_COOLDOWN;
          ultCamTimer = 0.9;
          cameraFX.setMode('ULTIMATE');
          playerRig.setState('ultimate', 0.7);
          hud.showBanner('ULTIMATE LASER!', 'ultimate', 950);
          vfx.updateChargeParticles(false, 0, playerRig.getAnchor('chest'));
          vfx.spawnUltimateLaser(
            playerRig.getAnchor('front'),
            bossRig.getAnchor('chest')
          );
          cameraFX.triggerHitStop(55);
          cameraFX.triggerShake(0.54, 0.4);
          damageBoss(260, 'ultimate');
        }
      }

      if (!cameraFX.consumeHitStop(dt)) {
        if (matchState === 'PLAYING') bossAI.update(simDt);
        playerRig.update(simDt);
        bossRig.update(simDt);
        vfx.update(simDt);
      }

      return {
        playerHp,
        playerMaxHp: PLAYER_MAX_HP,
        bossHp,
        bossMaxHp: BOSS_MAX_HP,
        attackCd,
        attackMaxCd: ATTACK_COOLDOWN,
        ultCd,
        ultMaxCd: ULTIMATE_COOLDOWN,
        guarding,
        chargeProgress: ultCd <= 0 ? visionState.chargeProgress || 0 : 0
      };
    }
  };
}
