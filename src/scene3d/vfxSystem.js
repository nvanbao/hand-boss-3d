import { createSolarVolley } from './solarVolley.js';
import * as THREE from 'three';
import { createRealmEffects } from './realmEffects.js';
import { createSpiritClaws } from './spiritClaws.js';
import { createSpiritForms } from './spiritForms.js';
import { createDangerZones } from './dangerZones.js';
import { createCombatParticles } from './combatParticles.js';
import { createImpactWaves } from './impactWaves.js';
import { createAegisShield } from './aegisShield.js';
import { createLightningChannels } from './lightningChannels.js';
import { createPlasmaBeam } from './plasmaBeam.js';
import { createChargeVortex } from './chargeVortex.js';
import { createEnergyBolts } from './energyBolts.js';
import { createBeastSkillVFX } from './beastSkillVFX.js';

/**
 * Hệ thống VFX 3D:
 * - Attack: cầu năng lượng cyan có particle trail.
 * - Guard / Parry: quả cầu khiên lục giác 3D màu vàng + sóng nổ phản đòn.
 * - Ultimate: hạt năng lượng tụ lực theo chargeProgress (0..1) + chùm tia Laser 3D khổng lồ.
 * - Boss Attack: sóng xung kích / tia năng lượng đỏ lao về phía người chơi.
 */
export function createVFXSystem(scene,lighting) {
  const claws=createSpiritClaws(scene);
  const particles = createCombatParticles(scene);
  const { spawnSparks, spawnTrailParticle } = particles;
  const effects = [];
  const bossProjectiles = [];
  const danger = createDangerZones(scene);

  // Beam Clash 3D meshes (tái sử dụng mỗi frame khi đọ chưởng)
  const clashGroup = new THREE.Group();
  const playerBeam=createPlasmaBeam(clashGroup,0x22d3ee,0x773dff);
  const bossBeam=createPlasmaBeam(clashGroup,0xff385b,0xff8914);
  const laser=createPlasmaBeam(scene,0x76f7ff,0xb142ff);
  const meetPos=new THREE.Vector3();
  let clashTime=0, laserTime=0;
  const clashSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 18, 18),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95
    })
  );
  const clashHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.08, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85
    })
  );
  clashGroup.add(clashSphere, clashHalo);
  clashGroup.visible = false;
  scene.add(clashGroup);

  const shield=createAegisShield(scene);
  const channels=createLightningChannels(scene);
  const vortex = createChargeVortex(scene);
  const waves = createImpactWaves(scene);
  const bolts = createEnergyBolts(scene,effects,spawnTrailParticle);
  const spawnRing = waves.ring;

  // Vòng trận đồ xoay dưới chân khi tụ lực Ultimate
  const summonMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0
  });
  const summonCircle = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.38, 6),
    summonMat
  );
  summonCircle.rotation.x = -Math.PI / 2;
  summonCircle.visible = false;
  scene.add(summonCircle);

  function spawnBolt(from,to,color,radius,speed,withTrail,onHit) {
    const duration = Math.max(from.distanceTo(to),.1)/speed;
    bolts.launch(from,to,color,radius,duration,withTrail,end=>{
      lighting?.strike(end,color,.52);
      spawnSparks(end,color,10);
      spawnRing(end,color,2.3,.28);
      onHit?.();
    });
  }

  const arrows=createSolarVolley(scene);
  const beastVFX = createBeastSkillVFX({
    shoot:arrows.shoot,
    drawLightning:channels.lightning,
    drawZenithPillar:channels.pillar,
    claws,
    spawnSparks,
    drawArcSlash:waves.slash,
    drawTiltedHalo:waves.halo,
    drawCurvedOrb:bolts.curved,
    spawnRing,
    spawnBolt
  });

  return {
    setReduced(on){
      particles.setReduced(on);
      waves.setReduced(on);
      vortex.setReduced(on);
    },
    spirits:createSpiritForms(scene),
    drawRealm:createRealmEffects(scene),
    realmCast(anchor,color) {
      spawnRing(anchor,color,5.8,.72);
      spawnRing(anchor.clone().setY(.12),color,11,1.2,true);
      spawnSparks(anchor,color,22);
    },
    spiritImpact(target,fox,final,mode) {
      if(mode==='blackfire'){
        lighting?.strike(target,0xa852ff,.65);
        spawnRing(target,0xc788ff,2.7,.26);
        return;
      }
      const color=mode==='hunt' ? 0x60ffd4 : mode==='dive' ? 0x87ebff : fox ? 0xffae52 : 0xbf98ff;
      lighting?.strike(target,color,final ? 1.2 : .63);
      spawnRing(target,color,final ? 6 : 2.5,.36);
      spawnSparks(target,color,final ? 27 : 10);
      if(final) spawnRing(target.clone().setY(.09),color,7,.51,true);
    },
    spiritVolley(from,to,art,index) {
      const fox=art.hero==='fox';
      const start=from.clone();
      if(art.tier===3){
        const width=index===art.hits.length-1 ? .13 : .069;
        channels.lightning(start,to,0x90ccff,width,.27,index);
        channels.lightning(start,to,0xb587ff,width*.64,.24,index+4);
      }
      if(fox) start.add(new THREE.Vector3(index===1 ? 0 : index ? 1.8 : -1.8,1.4,0));
      else if(art.tier===2) start.copy(to).add(new THREE.Vector3(index%2 ? -1 : 1,6.6,.4));
      const color=fox ? 0xff8738 : art.tier===1 ? 0x7bfaff : 0xde9aff;
      spawnRing(start,color,1.74,.3);
      spawnBolt(start,to,color,art.tier===1 ? .26 : .19,Math.max(.1,start.distanceTo(to))/.22,true);
    },
    setShieldActive:shield.set,
    updateChargeParticles(active, progress, targetPos) {
      vortex.set(active,progress,targetPos);
      summonCircle.visible = active && progress > 0.01;
      if (summonCircle.visible) {
        summonCircle.position.set(targetPos.x, 0.04, targetPos.z);
        summonCircle.scale.setScalar(0.65 + progress * 1.15);
        summonMat.opacity = 0.25 + progress * 0.65;
      }
    },
    spawnAttackBolt(from, to, onHit) {
      spawnRing(from, 0x22d3ee, 1.35, 0.22);
      spawnBolt(from, to, 0x22d3ee, 0.26, 22, true, onHit);
    },
    spawnThunderBarrage(from, to, onHit) {
      spawnRing(from, 0x38bdf8, 1.85, 0.28);
      for (let i = -1; i <= 1; i += 1) {
        const offsetFrom = from.clone().add(new THREE.Vector3(i * 0.48, Math.abs(i) * 0.25, 0));
        const offsetTo = to.clone().add(new THREE.Vector3(i * 0.35, (i === 0 ? 0.2 : -0.1), 0));
        spawnBolt(
          offsetFrom,
          offsetTo,
          i === 0 ? 0xfef08a : 0x22d3ee,
          0.22,
          26 + i * 2,
          true,
          i === 0 ? onHit : undefined
        );
      }
    },
    spawnParryFlash(shieldPos, bossPos) {
      lighting?.strike(shieldPos,0xffbe49);
      spawnRing(shieldPos, 0xfef08a, 5.4, 0.48);
      spawnRing(new THREE.Vector3(shieldPos.x, 0.05, shieldPos.z), 0xfbbf24, 9.5, 0.6, true);
      spawnSparks(shieldPos, 0xfbbf24, 22);
      spawnBolt(shieldPos, bossPos, 0xfbbf24, 0.36, 28, true);
    },
    spawnAegisNova(shieldPos, bossPos) {
      spawnRing(new THREE.Vector3(shieldPos.x, 0.08, shieldPos.z), 0xfef08a, 14.5, 0.72, true);
      spawnRing(shieldPos, 0x22d3ee, 6.2, 0.55);
      spawnSparks(shieldPos, 0xfef08a, 28);
      spawnBolt(shieldPos, bossPos, 0xfde047, 0.5, 25, true);
    },
    spawnUltimateLaser(from,to) {
      laserTime=.78;
      laser.aim(from,to,1.36);
      lighting?.strike(to,0x61dfff,1.2);
      spawnRing(from,0x22d3ee,4.2,.56);
      spawnRing(to,0xe879f9,6.4,.72);
      spawnSparks(to,0xe879f9,30);
    },
    spawnMeteorStorm(bossPos, onHit) {
      for (let i = 0; i < 5; i += 1) {
        const delay = i * 0.1;
        const start = new THREE.Vector3(
          bossPos.x + (Math.random() - 0.5) * 6.5,
          13.5 + i * 1.4,
          bossPos.z + (Math.random() - 0.5) * 4.5
        );
        const target = new THREE.Vector3(
          bossPos.x + (Math.random() - 0.5) * 2.2,
          bossPos.y + (Math.random() - 0.5) * 1.2,
          bossPos.z + (Math.random() - 0.5) * 1.5
        );
        let wait = delay;
        effects.push({ update(dt) {
          wait -= dt;
          if (wait > 0) return true;
          spawnBolt(
            start,
            target,
            i % 2 === 0 ? 0xf43f5e : 0xe879f9,
            0.52,
            24,
            true,
            i === 2 ? onHit : undefined
          );
          spawnRing(
            new THREE.Vector3(target.x, 0.06, target.z),
            0xf43f5e,
            4.5,
            0.48,
            true
          );
          return false;
        }});
      }
    },
    spawnBossExplosion(pos) {
      spawnRing(pos, 0xf43f5e, 10.5, 0.85);
      spawnRing(new THREE.Vector3(pos.x, 0.08, pos.z), 0xfbbf24, 13.5, 0.95, true);
      lighting?.strike(pos,0xff8c39,1.4);
      particles.explode(pos);
    },
    danger,
    spawnDash(pos) {
      lighting?.strike(pos,0x42edc1,.72);
      spawnRing(new THREE.Vector3(pos.x,.06,pos.z),0x54ebce,2.4,.28,true);
      spawnSparks(pos,0x54ebce,8);
    },
    spawnBossAttack(from, zone, duration) {
      const target = new THREE.Vector3(zone.x,1.25,zone.z);
      const shot=bolts.launch(from,target,0xff2844,.45,duration,true,(end,projectile)=>{
        spawnSparks(end,0xf43f5e,10);
        spawnRing(end,0xf43f5e,2.3,.28);
        const index=bossProjectiles.indexOf(projectile);
        if(index>=0) bossProjectiles.splice(index,1);
      });
      bossProjectiles.push(shot);

      spawnRing(
        new THREE.Vector3(from.x, 0.05, from.z),
        0xf43f5e,
        4.4,
        0.55,
        true
      );
    },
    spawnMuzzleFlash(from,to,step){
      const tint=step===1 ? 0xbb8bff : 0x76ecff;
      waves.ring(from,tint,step===2 ? 2.2 : 1.14,.16);
      const end=from.clone().lerp(to,.31);
      channels.lightning(from,end,tint,.047,.15,step+1);
      if(step===2) channels.lightning(from,to,0xfff6b3,.066,.23,5);
    },
    spawnBladeContact(point,heavy,hero,step,from){
      const flame=hero==='flame';
      const tint=flame ? 0xff6524 : step===1 ? 0xa5baff : 0x66f5ff;
      lighting?.strike(point,tint,heavy ? .93 : .48);
      spawnSparks(point,tint,heavy ? 22 : 11);
      if(!from) return;
      if(flame && step===0){
        waves.ring(point,0xffb537,2.18,.2);
        spawnSparks(from,0xffbc45,7);
      }else{
        const angle=step===2 ? 1.52 : step===1 ? -.64 : .74;
        waves.slash(from,point,tint,angle,heavy ? 1.72 : 1.16,.19);
        if(step===2 && flame) channels.pillar(point,0xff5923,.37,4.4,.29);
        if(step===2 && !flame) waves.slash(from,point,0xd3fdff,-.45,1.32,.26);
      }
    },
    spawnSlashArc(from, to, angle = 0, color = 0x67e8f9, radius = 1.15) {
      waves.slash(from,to,color,angle,radius,.3);
    },
    spawnSpiritBasicAttack(from, to, beast, heavy, chain = 0, onHit) {
      beastVFX.spawnBasicCombo(from, to, beast, heavy, chain, onHit);
    },
    blackFireTick(target,final){
      arrows.ignite(target,final ? .67 : .44);
      spawnSparks(target,0xbf61ff,final ? 19 : 7);
      if(final) waves.halo(target,0xd244ff,4.5,.41,.32,.11);
    },
    spawnBeastArtHit(from, to, beast, tier, index, final, mode) {
      beastVFX.spawnBeastArtHit(from, to, beast, tier, index, final, mode);
    },
    spawnBeastParryCounter(from, to, beast) {
      beastVFX.spawnParryCounter(from, to, beast);
    },
    spawnFinisherBeat(beatIdx, bossCenter, heroId) {
      beastVFX.spawnFinisherBeat(beatIdx, bossCenter, heroId);
    },
    spawnFinisherSupernova(bossCenter, heroId) {
      beastVFX.spawnFinisherSupernova(bossCenter, heroId);
    },
    sliceBossProjectiles() {
      let slicedCount = 0;
      for (let i = bossProjectiles.length - 1; i >= 0; i -= 1) {
        const proj = bossProjectiles[i];
        if (!proj.sliced) {
          proj.sliced = true;
          const hitPos = proj.point;
          spawnRing(hitPos, 0xfef08a, 3.6, 0.36);
          spawnSparks(hitPos, 0x67e8f9, 18);
          slicedCount += 1;
        }
        bossProjectiles.splice(i, 1);
      }
      return slicedCount;
    },
    updateBeamClash(active, playerPos, bossPos, balance) {
      clashGroup.visible = active;
      if (!active || !playerPos || !bossPos) return;

      meetPos.lerpVectors(playerPos,bossPos,balance);
      const pulse=1+.09*Math.sin(clashTime*18);
      playerBeam.aim(playerPos,meetPos,.97*pulse);
      bossBeam.aim(bossPos,meetPos,1.08*pulse);

      // Điểm va chạm ở giữa
      clashSphere.position.copy(meetPos);
      clashSphere.scale.setScalar(0.85 * pulse);
      clashHalo.position.copy(meetPos);
      clashHalo.scale.setScalar(pulse);
    },
    update(dt) {
      arrows.update(dt);
      claws.update(dt);
      danger.update(dt);
      shield.update(dt);
      if(laserTime>0){
        laserTime=Math.max(0,laserTime-dt);
        laser.update(dt,1-(1-laserTime/.78)**2);
      }
      if(clashGroup.visible) {
        clashTime+=dt;
        playerBeam.update(dt);
        bossBeam.update(dt);
        clashHalo.rotation.z+=dt*4.9;
        clashHalo.rotation.y+=dt*3.6;
      }

      for (let i = effects.length - 1; i >= 0; i -= 1) {
        if (!effects[i].update(dt)) {
          effects.splice(i, 1);
        }
      }
      bolts.flush();
      channels.update(dt);
      waves.update(dt);
      vortex.update(dt);
      if (summonCircle.visible) summonCircle.rotation.z+=dt*(2+summonMat.opacity*5);
      particles.update(dt);
    }
  };
}
