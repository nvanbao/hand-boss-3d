import * as THREE from 'three';

/**
 * Hệ thống VFX 3D:
 * - Attack: cầu năng lượng cyan có particle trail.
 * - Guard / Parry: quả cầu khiên lục giác 3D màu vàng + sóng nổ phản đòn.
 * - Ultimate: hạt năng lượng tụ lực theo chargeProgress (0..1) + chùm tia Laser 3D khổng lồ.
 * - Boss Attack: sóng xung kích / tia năng lượng đỏ lao về phía người chơi.
 */
export function createVFXSystem(scene) {
  const effects = [];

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

  function spawnSparks(pos, color = 0x22d3ee, count = 12) {
    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.1, 0.1),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 1
        })
      );
      mesh.position.copy(pos);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        Math.random() * 6 + 1,
        (Math.random() - 0.5) * 9
      );
      scene.add(mesh);

      let age = 0;
      const life = 0.3 + Math.random() * 0.2;
      effects.push({
        update(dt) {
          age += dt;
          mesh.position.addScaledVector(vel, dt);
          vel.y -= 13 * dt;
          mesh.material.opacity = Math.max(0, 1 - age / life);
          if (age >= life) {
            disposeMesh(mesh);
            return false;
          }
          return true;
        }
      });
    }
  }

  function spawnTrailParticle(pos, color) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.78
      })
    );
    mesh.position.copy(pos);
    scene.add(mesh);

    let age = 0;
    const life = 0.22;
    effects.push({
      update(dt) {
        age += dt;
        const t = Math.min(1, age / life);
        mesh.scale.setScalar(1 - t * 0.7);
        mesh.material.opacity = 0.78 * (1 - t);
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
    setShieldActive(active, centerPos) {
      shieldGroup.visible = active;
      if (active && centerPos) {
        shieldGroup.position.copy(centerPos);
      }
    },
    updateChargeParticles(active, progress, targetPos) {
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
      spawnBolt(from, to, 0x22d3ee, 0.26, 22, true, onHit);
    },
    spawnParryFlash(shieldPos, bossPos) {
      spawnRing(shieldPos, 0xfef08a, 5.2, 0.48);
      spawnSparks(shieldPos, 0xfbbf24, 20);
      spawnBolt(shieldPos, bossPos, 0xfbbf24, 0.36, 28, true);
    },
    spawnUltimateLaser(from, to) {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);

      const coreMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, len, 14, 1, true).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.96
        })
      );
      coreMesh.position.copy(mid);
      coreMesh.lookAt(to);
      scene.add(coreMesh);

      const auraMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, len, 16, 1, true).rotateX(Math.PI / 2),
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

      spawnRing(from, 0x22d3ee, 3.8, 0.52);
      spawnRing(to, 0xe879f9, 5.8, 0.68);
      spawnSparks(to, 0xe879f9, 26);

      let age = 0;
      const duration = 0.72;
      effects.push({
        update(dt) {
          age += dt;
          const t = Math.min(1, age / duration);
          const pulse = 1 + Math.sin(age * 42) * 0.14;
          const fade = 1 - t * t;
          coreMesh.scale.set(pulse * fade, pulse * fade, 1);
          auraMesh.scale.set(pulse * (1.28 - t * 0.35), pulse * (1.28 - t * 0.35), 1);
          coreMesh.material.opacity = fade;
          auraMesh.material.opacity = fade * 0.7;
          if (t >= 1) {
            disposeMesh(coreMesh);
            disposeMesh(auraMesh);
            return false;
          }
          return true;
        }
      });
    },
    spawnBossAttack(from, to) {
      spawnBolt(from, to, 0xf43f5e, 0.42, 18, true);
      spawnRing(
        new THREE.Vector3(from.x, 0.05, from.z),
        0xf43f5e,
        4.4,
        0.55,
        true
      );
    },
    update(dt) {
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
    }
  };
}
