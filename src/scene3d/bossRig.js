import * as THREE from 'three';

/**
 * Dựng Boss 3D tông đen-đỏ neon, kích thước ~2.5x người chơi,
 * kèm vòng cảnh báo trên sàn nhấp nháy nhanh dần khi Telegraph.
 */
export function createBossRig(scene, position = new THREE.Vector3(0.4, 0, -5.0)) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = 0.12;
  scene.add(group);

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(2.45);
  group.add(bodyGroup);

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x0b0a12,
    emissive: 0x450a0a,
    emissiveIntensity: 0.48,
    roughness: 0.32,
    metalness: 0.8
  });

  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.25
  });

  // Thân chính lơ lửng
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.52, 8, 12),
    armorMat
  );
  torso.position.y = 1.42;
  bodyGroup.add(torso);

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    neonMat
  );
  core.position.set(0, 1.48, 0.26);
  bodyGroup.add(core);

  // Vai giáp lớn
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      armorMat
    );
    pauldron.position.set(side * 0.44, 1.72, 0);
    bodyGroup.add(pauldron);
  }

  // Đầu & sừng neon đỏ
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.18;
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    armorMat
  );
  headGroup.add(head);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.08, 0.16),
    neonMat
  );
  visor.position.set(0, 0.02, 0.18);
  headGroup.add(visor);

  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.34, 6),
      neonMat
    );
    horn.position.set(side * 0.18, 0.26, 0);
    horn.rotation.z = -side * 0.42;
    headGroup.add(horn);
  }

  // Cánh tay Boss
  function createArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.52, 1.66, 0);
    bodyGroup.add(pivot);

    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.095, 0.68, 6, 10),
      armorMat
    );
    arm.position.y = -0.36;
    pivot.add(arm);

    const claw = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      neonMat
    );
    claw.position.y = -0.78;
    pivot.add(claw);
    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // 2 vòng hào quang xoay ngược chiều sau lưng Boss
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.032, 8, 48),
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.78
    })
  );
  haloRing.position.set(0, 1.65, -0.36);
  bodyGroup.add(haloRing);

  const haloInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.022, 6, 36),
    new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.65
    })
  );
  haloInner.position.set(0, 1.65, -0.32);
  bodyGroup.add(haloInner);

  // 4 lưỡi kiếm / cánh cơ khí năng lượng nổi hai bên Boss
  const floatingBlades = [];
  const bladeGeo = new THREE.BoxGeometry(0.08, 1.15, 0.22);
  for (let i = 0; i < 4; i += 1) {
    const side = i < 2 ? -1 : 1;
    const tier = i % 2;
    const blade = new THREE.Mesh(bladeGeo, neonMat);
    blade.position.set(side * (0.95 + tier * 0.28), 1.88 - tier * 0.42, -0.25);
    blade.rotation.z = side * (-0.38 - tier * 0.22);
    bodyGroup.add(blade);
    floatingBlades.push({ mesh: blade, baseY: 1.88 - tier * 0.42, phase: i * 1.4 });
  }

  // Vòng cảnh báo trên sàn (nhấp nháy nhanh dần khi Telegraph)
  const warnMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.22
  });
  const floorWarnRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.55, 48),
    warnMat
  );
  floorWarnRing.rotation.x = -Math.PI / 2;
  floorWarnRing.position.y = 0.03;
  group.add(floorWarnRing);

  let state = 'idle';
  let stateTimer = 0;
  let telegraphProgress = 0;
  let hitFlashTimer = 0;
  let elapsed = 0;
  let enraged = false;

  return {
    group,
    setEnraged(next) {
      enraged = next;
    },
    setState(nextState, duration = 0) {
      state = nextState;
      stateTimer = duration;
      if (nextState !== 'telegraph') {
        telegraphProgress = 0;
      }
    },
    setTelegraphProgress(progress) {
      telegraphProgress = Math.min(1, Math.max(0, progress));
    },
    flashHit() {
      hitFlashTimer = 0.16;
    },
    getAnchor(name = 'chest') {
      const out = new THREE.Vector3();
      if (name === 'head') headGroup.getWorldPosition(out);
      else core.getWorldPosition(out);
      return out;
    },
    update(dt) {
      elapsed += dt;

      if (stateTimer > 0) {
        stateTimer = Math.max(0, stateTimer - dt);
        if (stateTimer === 0 && state !== 'defeat') {
          state = 'idle';
        }
      }

      const spinBoost = enraged ? 2.1 : 1;
      haloRing.rotation.z += dt * (state === 'telegraph' ? 2.8 : 0.7) * spinBoost;
      haloInner.rotation.z -= dt * (state === 'telegraph' ? 3.4 : 1.1) * spinBoost;
      core.rotation.y += dt * 1.8 * spinBoost;
      for (const b of floatingBlades) {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 3.2 + b.phase) * 0.08;
      }

      if (hitFlashTimer > 0) {
        hitFlashTimer = Math.max(0, hitFlashTimer - dt);
        neonMat.emissiveIntensity = 3.2;
        armorMat.emissiveIntensity = 1.6;
      } else if (state === 'telegraph') {
        // Nhấp nháy nhanh dần theo telegraphProgress (0 -> 1)
        const blinkFreq = 6 + telegraphProgress * 28;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * blinkFreq);
        neonMat.emissiveIntensity = 1.4 + pulse * 2.4;
        armorMat.emissiveIntensity = 0.55 + pulse * 0.9;
        warnMat.opacity = 0.25 + pulse * 0.72;
        floorWarnRing.scale.setScalar(1 + telegraphProgress * 0.45);
      } else {
        neonMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 2.4) * 0.2;
        armorMat.emissiveIntensity = 0.45;
        warnMat.opacity = 0.18;
        floorWarnRing.scale.setScalar(1);
      }

      let hoverY = Math.sin(elapsed * 2.0) * 0.16;
      let lx = 0;
      let rx = 0;
      let bodyTilt = 0;

      if (state === 'telegraph') {
        lx = -2.35;
        rx = -2.35;
        hoverY = 0.28 + telegraphProgress * 0.18;
        bodyTilt = -0.14;
      } else if (state === 'attack') {
        lx = -1.1;
        rx = -1.1;
        bodyTilt = 0.22;
      } else if (state === 'stunned') {
        lx = 0.55;
        rx = 0.55;
        bodyTilt = -0.22;
        hoverY = -0.18 + Math.sin(elapsed * 22) * 0.04;
      } else if (state === 'hit') {
        bodyTilt = -0.18;
      } else if (state === 'defeat') {
        bodyTilt = -1.2;
        hoverY = -1.25;
      }

      const k = Math.min(1, dt * 9);
      bodyGroup.position.y += (hoverY - bodyGroup.position.y) * k;
      leftArm.rotation.x += (lx - leftArm.rotation.x) * k;
      rightArm.rotation.x += (rx - rightArm.rotation.x) * k;
      bodyGroup.rotation.x += (bodyTilt - bodyGroup.rotation.x) * k;
    }
  };
}
