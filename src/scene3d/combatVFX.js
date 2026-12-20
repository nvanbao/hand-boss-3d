import * as THREE from 'three';

/**
 * Hệ thống VFX 3D: Đạn năng lượng, Khiên lục giác 3D, Parry Shockwave, Laser Ultimate & Tia lửa va chạm.
 */
export function createCombatVFX(scene) {
  const effects = [];

  // Khiên lục giác 3D dùng lại (không tạo/hủy mỗi frame)
  const shieldGroup = new THREE.Group();
  const hexGeo = new THREE.CylinderGeometry(1.08, 1.08, 0.08, 6);
  hexGeo.rotateX(Math.PI / 2);
  const hexMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide
  });
  const hexMesh = new THREE.Mesh(hexGeo, hexMat);
  shieldGroup.add(hexMesh);

  const hexEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(hexGeo),
    new THREE.LineBasicMaterial({ color: 0xfef08a })
  );
  shieldGroup.add(hexEdges);
  shieldGroup.visible = false;
  scene.add(shieldGroup);

  let shieldPulse = 0;

  function removeMesh(mesh) {
    scene.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  }

  function spawnRing(pos, color, maxScale = 4.2, duration = 0.42, lookAtCam = true) {
    const geo = new THREE.RingGeometry(0.45, 0.62, 32);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    if (!lookAtCam) {
      mesh.rotation.x = -Math.PI / 2;
    }
    scene.add(mesh);

    let age = 0;
    effects.push({
      update(dt) {
        age += dt;
        const t = Math.min(1, age / duration);
        const s = 0.5 + t * maxScale;
        mesh.scale.setScalar(s);
        mat.opacity = 1 - t;
        if (t >= 1) {
          removeMesh(mesh);
          return false;
        }
        return true;
      }
    });
  }

  function spawnHitSparks(pos, color = 0x22d3ee, count = 12) {
    for (let i = 0; i < count; i += 1) {
      const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        Math.random() * 6 + 1,
        (Math.random() - 0.5) * 9
      );
      scene.add(mesh);

      let age = 0;
      const life = 0.32 + Math.random() * 0.2;
      effects.push({
        update(dt) {
          age += dt;
          mesh.position.addScaledVector(vel, dt);
          vel.y -= 14 * dt;
          mat.opacity = Math.max(0, 1 - age / life);
          if (age >= life) {
            removeMesh(mesh);
            return false;
          }
          return true;
        }
      });
    }
  }

  function spawnProjectile(from, to, color, radius, speed, onHit) {
    const geo = new THREE.SphereGeometry(radius, 14, 14);
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(from);
    scene.add(mesh);

    const start = from.clone();
    const end = to.clone();
    const dist = Math.max(start.distanceTo(end), 0.1);
    const duration = dist / speed;
    let age = 0;

    effects.push({
      update(dt) {
        age += dt;
        const t = Math.min(1, age / duration);
        mesh.position.lerpVectors(start, end, t);
        if (t >= 1) {
          removeMesh(mesh);
          spawnHitSparks(end, color, 10);
          spawnRing(end, color, 2.2, 0.28);
          if (typeof onHit === 'function') onHit();
          return false;
        }
        return true;
      }
    });
  }

  return {
    setShieldActive(active, anchorPos) {
      shieldGroup.visible = active;
      if (active && anchorPos) {
        shieldGroup.position.copy(anchorPos);
      }
    },
    spawnAttackBolt(from, to, onHit) {
      spawnProjectile(from, to, 0x22d3ee, 0.26, 22, onHit);
    },
    spawnParryBurst(shieldPos, bossPos) {
      spawnRing(shieldPos, 0xfbbf24, 4.8, 0.45);
      spawnHitSparks(shieldPos, 0xfef08a, 18);
      spawnProjectile(shieldPos, bossPos, 0xfbbf24, 0.34, 28);
    },
    spawnUltimateLaser(from, to) {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);

      const coreGeo = new THREE.CylinderGeometry(0.42, 0.42, len, 14, 1, true);
      coreGeo.rotateX(Math.PI / 2);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.96
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.copy(mid);
      coreMesh.lookAt(to);
      scene.add(coreMesh);

      const auraGeo = new THREE.CylinderGeometry(0.95, 0.95, len, 16, 1, true);
      auraGeo.rotateX(Math.PI / 2);
      const auraMat = new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide
      });
      const auraMesh = new THREE.Mesh(auraGeo, auraMat);
      auraMesh.position.copy(mid);
      auraMesh.lookAt(to);
      scene.add(auraMesh);

      spawnRing(from, 0x22d3ee, 3.6, 0.5);
      spawnRing(to, 0xe879f9, 5.5, 0.65);
      spawnHitSparks(to, 0xe879f9, 24);

      let age = 0;
      const duration = 0.68;
      effects.push({
        update(dt) {
          age += dt;
          const t = Math.min(1, age / duration);
          const pulse = 1 + Math.sin(age * 42) * 0.14;
          const fade = 1 - t * t;
          coreMesh.scale.set(pulse * fade, pulse * fade, 1);
          auraMesh.scale.set(pulse * (1.25 - t * 0.4), pulse * (1.25 - t * 0.4), 1);
          coreMat.opacity = fade;
          auraMat.opacity = fade * 0.7;
          if (t >= 1) {
            removeMesh(coreMesh);
            removeMesh(auraMesh);
            return false;
          }
          return true;
        }
      });
    },
    spawnBossTelegraph(bossPos) {
      spawnRing(bossPos, 0xf87171, 4.4, 0.55);
      spawnRing(
        new THREE.Vector3(bossPos.x, 0.05, bossPos.z),
        0xf97316,
        3.8,
        0.75,
        false
      );
    },
    spawnBossStrike(from, to) {
      spawnProjectile(from, to, 0xf87171, 0.38, 19);
    },
    spawnHitSparks,
    update(dt) {
      if (shieldGroup.visible) {
        shieldPulse += dt * 7;
        const s = 1 + Math.sin(shieldPulse) * 0.045;
        shieldGroup.scale.setScalar(s);
        hexMesh.rotation.z += dt * 1.4;
      }

      for (let i = effects.length - 1; i >= 0; i -= 1) {
        if (!effects[i].update(dt)) {
          effects.splice(i, 1);
        }
      }
    }
  };
}
