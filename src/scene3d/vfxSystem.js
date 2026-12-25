import * as THREE from 'three';
import { createRealmEffects } from './realmEffects.js';
import { createSpiritForms } from './spiritForms.js';
import { createDangerZones } from './dangerZones.js';
import { createCombatParticles } from './combatParticles.js';

/**
 * Hệ thống VFX 3D:
 * - Attack: cầu năng lượng cyan có particle trail.
 * - Guard / Parry: quả cầu khiên lục giác 3D màu vàng + sóng nổ phản đòn.
 * - Ultimate: hạt năng lượng tụ lực theo chargeProgress (0..1) + chùm tia Laser 3D khổng lồ.
 * - Boss Attack: sóng xung kích / tia năng lượng đỏ lao về phía người chơi.
 */
export function createVFXSystem(scene) {
  const particles = createCombatParticles(scene);
  const { spawnSparks, spawnTrailParticle } = particles;
  const effects = [];
  const bossProjectiles = [];
  const danger = createDangerZones(scene);

  // Beam Clash 3D meshes (tái sử dụng mỗi frame khi đọ chưởng)
  const clashGroup = new THREE.Group();
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
  unitCyl.rotateX(Math.PI / 2);
  const playerBeam = new THREE.Mesh(
    unitCyl,
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    })
  );
  const bossBeam = new THREE.Mesh(
    unitCyl,
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    })
  );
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
  clashGroup.add(playerBeam, bossBeam, clashSphere, clashHalo);
  clashGroup.visible = false;
  scene.add(clashGroup);

  // Quả cầu khiên lục giác 3D màu vàng dùng lại quanh người chơi
  const shieldGroup = new THREE.Group();
  const domeGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const domeFill = new THREE.Mesh(
    domeGeo,
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    })
  );
  const domeWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(domeGeo),
    new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9
    })
  );
  shieldGroup.add(domeFill);
  shieldGroup.add(domeWire);
  shieldGroup.visible = false;
  scene.add(shieldGroup);

  // Pool hạt tụ lực Ultimate (hút vào người chơi theo chargeProgress 0..1)
  const CHARGE_COUNT = 22;
  const chargeParticles = [];
  const chargeGeo = new THREE.SphereGeometry(0.08, 6, 6);
  for (let i = 0; i < CHARGE_COUNT; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xe879f9 : 0x22d3ee,
      transparent: true,
      opacity: 0
    });
    const mesh = new THREE.Mesh(chargeGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    chargeParticles.push({
      mesh,
      mat,
      angle: (i / CHARGE_COUNT) * Math.PI * 2,
      heightOffset: (Math.random() - 0.5) * 2.2,
      speed: 2.2 + Math.random() * 2.4
    });
  }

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

  let shieldElapsed = 0;

  function disposeMesh(mesh) {
    scene.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material.dispose();
    }
  }

  function spawnRing(pos, color, maxScale = 4.2, duration = 0.42, flatOnFloor = false) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.62, 32),
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      })
    );
    mesh.position.copy(pos);
    if (flatOnFloor) mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);

    let age = 0;
    effects.push({
      update(dt) {
        age += dt;
        const t = Math.min(1, age / duration);
        mesh.scale.setScalar(0.5 + t * maxScale);
        mesh.material.opacity = 1 - t;
        if (t >= 1) {
          disposeMesh(mesh);
          return false;
        }
        return true;
      }
    });
  }

  function spawnBolt(from, to, color, radius, speed, withTrail, onHit) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 14, 14),
      new THREE.MeshBasicMaterial({ color })
    );
    mesh.position.copy(from);
    scene.add(mesh);

    const start = from.clone();
    const end = to.clone();
    const duration = Math.max(start.distanceTo(end), 0.1) / speed;
    let age = 0;
    let trailAcc = 0;

    effects.push({
      update(dt) {
        age += dt;
        const t = Math.min(1, age / duration);
        mesh.position.lerpVectors(start, end, t);

        if (withTrail) {
          trailAcc += dt;
          if (trailAcc >= 0.028) {
            trailAcc = 0;
            spawnTrailParticle(mesh.position, color);
          }
        }

        if (t >= 1) {
          disposeMesh(mesh);
          spawnSparks(end, color, 10);
          spawnRing(end, color, 2.3, 0.28);
          if (typeof onHit === 'function') onHit();
          return false;
        }
        return true;
      }
    });
  }

  return {
    spirits:createSpiritForms(scene),
    drawRealm:createRealmEffects(scene),
    realmCast(anchor,color) {
      spawnRing(anchor,color,5.8,.72);
      spawnRing(anchor.clone().setY(.12),color,11,1.2,true);
      spawnSparks(anchor,color,22);
    },
    spiritImpact(target,fox,final) {
      const color=fox ? 0xffae52 : 0xbf98ff;
      spawnRing(target,color,final ? 6 : 2.5,.36);
      spawnSparks(target,color,final ? 27 : 10);
      if(final) spawnRing(target.clone().setY(.09),color,7,.51,true);
    },
    spiritVolley(from,to,art,index) {
      const fox=art.hero==='fox';
      const start=from.clone();
      if(art.tier===3){
        // A forked lightning channel reaches from the eagle to the target.
        const points=[];
        for(const side of [-1,1]) for(let k=0;k<(side===1 ? 10 : 11);k++){
          const u=side===1 ? 1-k/10 : k/10, point=start.clone().lerp(to,u);
          const spread=Math.sin(Math.PI*u);
          point.x+=spread*side*(.46+.28*Math.sin(13*k+index));
          point.y+=spread*(.56*Math.sin(7*k+index));
          points.push(point);
        }
        const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),
          46,index===art.hits.length-1 ? .126 : .064,5,false),
          new THREE.MeshBasicMaterial({color:0x90ccff,transparent:true,depthWrite:false}));
        scene.add(wire);
        let age=0;
        effects.push({update(dt){
          age+=dt;
          wire.material.opacity=Math.max(0,1-age/.27);
          if(age<.27) return true;
          disposeMesh(wire);
          return false;
        }});
      }
      if(fox) start.add(new THREE.Vector3(index===1 ? 0 : index ? 1.8 : -1.8,1.4,0));
      else if(art.tier===2) start.copy(to).add(new THREE.Vector3(index%2 ? -1 : 1,6.6,.4));
      const color=fox ? 0xff8738 : art.tier===1 ? 0x7bfaff : 0xde9aff;
      spawnRing(start,color,1.74,.3);
      spawnBolt(start,to,color,art.tier===1 ? .26 : .19,Math.max(.1,start.distanceTo(to))/.22,true);
    },
    setShieldActive(active, centerPos) {
      shieldGroup.visible = active;
      if (active && centerPos) {
        shieldGroup.position.copy(centerPos);
      }
    },
    updateChargeParticles(active, progress, targetPos) {
      summonCircle.visible = active && progress > 0.01;
      if (summonCircle.visible) {
        summonCircle.position.set(targetPos.x, 0.04, targetPos.z);
        summonCircle.rotation.z += 0.06 + progress * 0.14;
        summonCircle.scale.setScalar(0.65 + progress * 1.15);
        summonMat.opacity = 0.25 + progress * 0.65;
      }

      for (let i = 0; i < chargeParticles.length; i += 1) {
        const p = chargeParticles[i];
        if (!active || progress <= 0.01) {
          p.mesh.visible = false;
          continue;
        }
        p.mesh.visible = true;
        p.angle += 0.08 * p.speed;
        const radius = (1 - progress) * 2.8 + 0.35;
        p.mesh.position.set(
          targetPos.x + Math.cos(p.angle) * radius,
          targetPos.y + p.heightOffset * (1 - progress * 0.75),
          targetPos.z + Math.sin(p.angle) * radius
        );
        p.mat.opacity = 0.35 + progress * 0.65;
        p.mesh.scale.setScalar(0.75 + progress * 1.15);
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
    spawnUltimateLaser(from, to) {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);

      // Lõi 1: trắng rực
      const coreMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, len, 14, 1, true).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.98
        })
      );
      coreMesh.position.copy(mid);
      coreMesh.lookAt(to);
      scene.add(coreMesh);

      // Lõi 2: tia cyan xoắn
      const midMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.72, len, 6, 1, true).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          wireframe: true,
          transparent: true,
          opacity: 0.85
        })
      );
      midMesh.position.copy(mid);
      midMesh.lookAt(to);
      scene.add(midMesh);

      // Lõi 3: hào quang tím neon
      const auraMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, len, 16, 1, true).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: 0xe879f9,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide
        })
      );
      auraMesh.position.copy(mid);
      auraMesh.lookAt(to);
      scene.add(auraMesh);

      spawnRing(from, 0x22d3ee, 4.2, 0.56);
      spawnRing(to, 0xe879f9, 6.4, 0.72);
      spawnSparks(to, 0xe879f9, 30);

      let age = 0;
      const duration = 0.78;
      effects.push({
        update(dt) {
          age += dt;
          const t = Math.min(1, age / duration);
          const pulse = 1 + Math.sin(age * 42) * 0.14;
          const fade = 1 - t * t;
          coreMesh.scale.set(pulse * fade, pulse * fade, 1);
          midMesh.scale.set(pulse * (1.1 - t * 0.3), pulse * (1.1 - t * 0.3), 1);
          midMesh.rotation.z += dt * 12;
          auraMesh.scale.set(pulse * (1.3 - t * 0.35), pulse * (1.3 - t * 0.35), 1);
          coreMesh.material.opacity = fade;
          midMesh.material.opacity = fade * 0.85;
          auraMesh.material.opacity = fade * 0.7;
          if (t >= 1) {
            disposeMesh(coreMesh);
            disposeMesh(midMesh);
            disposeMesh(auraMesh);
            return false;
          }
          return true;
        }
      });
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
      for (let i = 0; i < 42; i += 1) {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.16 + Math.random() * 0.22, 0),
          new THREE.MeshBasicMaterial({
            color: i % 3 === 0 ? 0xfbbf24 : i % 2 === 0 ? 0xf43f5e : 0xe879f9,
            transparent: true,
            opacity: 1
          })
        );
        mesh.position.copy(pos);
        const vel = new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          Math.random() * 11 + 2,
          (Math.random() - 0.5) * 18
        );
        scene.add(mesh);

        let age = 0;
        const life = 0.85 + Math.random() * 0.45;
        effects.push({
          update(dt) {
            age += dt;
            mesh.position.addScaledVector(vel, dt);
            vel.y -= 12 * dt;
            mesh.rotation.x += dt * 7;
            mesh.rotation.y += dt * 6;
            mesh.material.opacity = Math.max(0, 1 - age / life);
            if (age >= life) {
              disposeMesh(mesh);
              return false;
            }
            return true;
          }
        });
      }
    },
    danger,
    spawnDash(pos) {
      spawnRing(new THREE.Vector3(pos.x,.06,pos.z),0x54ebce,2.4,.28,true);
      spawnSparks(pos,0x54ebce,8);
    },
    spawnBossAttack(from, zone, duration) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      mesh.position.copy(from);
      scene.add(mesh);

      const start = from.clone();
      const end = new THREE.Vector3(zone.x,1.25,zone.z);
      let age = 0;
      let trailAcc = 0;

      const proj = {
        mesh,
        sliced: false,
        update(dt) {
          if (proj.sliced) return false;
          age += dt;
          const t = Math.min(1, age / duration);
          mesh.position.lerpVectors(start, end, t);
          trailAcc += dt;
          if (trailAcc >= 0.03) {
            trailAcc = 0;
            spawnTrailParticle(mesh.position, 0xf43f5e);
          }
          if (t >= 1) {
            disposeMesh(mesh);
            spawnSparks(end, 0xf43f5e, 10);
            spawnRing(end, 0xf43f5e, 2.3, 0.28);
            const idx = bossProjectiles.indexOf(proj);
            if (idx !== -1) bossProjectiles.splice(idx, 1);
            return false;
          }
          return true;
        }
      };
      bossProjectiles.push(proj);
      effects.push(proj);

      spawnRing(
        new THREE.Vector3(from.x, 0.05, from.z),
        0xf43f5e,
        4.4,
        0.55,
        true
      );
    },
    spawnBladeContact(point,heavy) {
      spawnSparks(point,heavy ? 0xffc153 : 0x66f5ff,heavy ? 22 : 11);
    },
    spawnSlashArc(from, to, angle = 0, color = 0x67e8f9, radius = 1.15) {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius, radius * 0.095, 10, 32, Math.PI * 0.94),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.96
        })
      );
      mesh.position.copy(from);
      mesh.lookAt(to);
      mesh.rotation.z = angle;
      scene.add(mesh);

      const start = from.clone();
      const end = to.clone();
      let age = 0;
      const duration = 0.3;
      effects.push({
        update(dt) {
          age += dt;
          const t = Math.min(1, age / duration);
          mesh.position.lerpVectors(start, end, t);
          mesh.scale.setScalar(0.85 + t * 1.05);
          mesh.material.opacity = 1 - t;
          if (t >= 1) {
            disposeMesh(mesh);
            spawnSparks(end, color, 16);
            return false;
          }
          return true;
        }
      });
    },
    spawnSpiritBasicAttack(from, to, beast, heavy, chain = 0, onHit) {
      const start = from.clone();
      const end = to.clone();
      const speed = Math.max(24, start.distanceTo(end) / 0.19);
      if (beast === 'fox') {
        // Thiên Hồ: Hỏa Hồ Nguyệt Trảm + Cầu Sao Chổi 7 Đuôi
        const primary = heavy ? 0xff3b5c : 0xff8c2b;
        const gold = 0xffd166;
        const baseAngle = chain % 2 ? -2.35 : 0.48;
        this.spawnSlashArc(start, end, baseAngle, primary, heavy ? 2.15 : 1.72);
        if (heavy || chain === 2) {
          this.spawnSlashArc(start, end, baseAngle + Math.PI * 0.65, gold, 1.95);
        }
        const orbs = heavy ? 3 : 2;
        for (let i = 0; i < orbs; i += 1) {
          const offset = (i - (orbs - 1) * 0.5) * 1.15;
          const orbFrom = start.clone().add(new THREE.Vector3(offset, 0.35 + Math.abs(offset) * 0.4, 0));
          spawnBolt(orbFrom, end, i % 2 ? gold : primary, heavy ? 0.3 : 0.23, speed, true,
            i === 0 ? () => {
              spawnRing(end, gold, heavy ? 5.2 : 3.4, 0.38);
              spawnSparks(end, primary, heavy ? 24 : 14);
              onHit?.();
            } : undefined);
        }
        spawnRing(start, primary, heavy ? 2.8 : 2.0, 0.28);
        return;
      }

      // Thiên Ưng: Lôi Trảm Thiên Phạt + Mưa Lông Sấm Sét
      const violet = 0xc084fc;
      const cyan = 0x7bfaff;
      const gold = 0xfef08a;
      const drawLightning = (p0, p1, color, radius) => {
        const pts = [];
        for (let k = 0; k <= 12; k += 1) {
          const u = k / 12;
          const p = p0.clone().lerp(p1, u);
          const amp = Math.sin(Math.PI * u) * (heavy ? 0.72 : 0.46);
          p.x += Math.sin(k * 9.3 + chain * 3.1) * amp;
          p.y += Math.cos(k * 7.7 + chain * 2.3) * amp * 0.7;
          pts.push(p);
        }
        const bolt = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, radius, 6, false),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthWrite: false })
        );
        scene.add(bolt);
        let age = 0;
        effects.push({
          update(dt) {
            age += dt;
            bolt.material.opacity = Math.max(0, 1 - age / 0.26);
            if (age < 0.26) return true;
            disposeMesh(bolt);
            return false;
          }
        });
      };

      drawLightning(start, end, heavy ? gold : cyan, heavy ? 0.14 : 0.085);
      drawLightning(
        end.clone().add(new THREE.Vector3((chain % 2 ? 1 : -1) * 0.9, 6.2, 0.4)),
        end,
        violet,
        heavy ? 0.12 : 0.07
      );
      const count = heavy ? 3 : 2;
      for (let i = 0; i < count; i += 1) {
        const spread = (i - (count - 1) * 0.5) * 0.95;
        const fromPt = start.clone().add(new THREE.Vector3(spread, 0.55 + Math.abs(spread) * 0.35, 0));
        spawnBolt(fromPt, end, i === 0 ? gold : cyan, heavy ? 0.24 : 0.18, speed * 1.15, true,
          i === 0 ? () => {
            spawnRing(end, cyan, heavy ? 5.6 : 3.5, 0.36);
            spawnSparks(end, violet, heavy ? 26 : 14);
            onHit?.();
          } : undefined);
      }
      spawnRing(start, cyan, heavy ? 2.6 : 1.9, 0.24);
    },
    sliceBossProjectiles() {
      let slicedCount = 0;
      for (let i = bossProjectiles.length - 1; i >= 0; i -= 1) {
        const proj = bossProjectiles[i];
        if (!proj.sliced) {
          proj.sliced = true;
          const hitPos = proj.mesh.position.clone();
          disposeMesh(proj.mesh);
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

      const meetPos = new THREE.Vector3().lerpVectors(playerPos, bossPos, balance);
      const pulse = 1 + Math.sin(performance.now() * 0.03) * 0.16;

      // Player beam
      const pLen = Math.max(0.2, playerPos.distanceTo(meetPos));
      playerBeam.position.copy(playerPos).lerp(meetPos, 0.5);
      playerBeam.lookAt(meetPos);
      playerBeam.scale.set(0.45 * pulse, 0.45 * pulse, pLen);

      // Boss beam
      const bLen = Math.max(0.2, bossPos.distanceTo(meetPos));
      bossBeam.position.copy(bossPos).lerp(meetPos, 0.5);
      bossBeam.lookAt(meetPos);
      bossBeam.scale.set(0.5 * pulse, 0.5 * pulse, bLen);

      // Điểm va chạm ở giữa
      clashSphere.position.copy(meetPos);
      clashSphere.scale.setScalar(0.85 * pulse);
      clashHalo.position.copy(meetPos);
      clashHalo.rotation.z += 0.16;
      clashHalo.rotation.y += 0.12;
      clashHalo.scale.setScalar(pulse);
    },
    update(dt) {
      danger.update(dt);
      if (shieldGroup.visible) {
        shieldElapsed += dt;
        domeWire.rotation.y += dt * 1.1;
        domeWire.rotation.x += dt * 0.5;
        shieldGroup.scale.setScalar(1 + Math.sin(shieldElapsed * 8) * 0.04);
      }

      for (let i = effects.length - 1; i >= 0; i -= 1) {
        if (!effects[i].update(dt)) {
          effects.splice(i, 1);
        }
      }
      particles.update(dt);
    }
  };
}
