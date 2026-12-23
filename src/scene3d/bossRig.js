import * as THREE from 'three';

/**
 * Colossal Mecha Overlord Boss 3D (~2.5x Mecha Hero):
 * giáp đa tầng, lò phản ứng plasma xoay, pháo vai, mũ quỷ 3 mắt, 4 lưỡi rail-blade
 * và Giáp Năng Lượng Thích Nghi (Adaptive Anti-Projectile Shield).
 */
export function createBossRig(scene, position = new THREE.Vector3(0.35, 0, -5.0)) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = 0.1;
  scene.add(group);

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(2.45);
  group.add(bodyGroup);

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x090810,
    emissive: 0x3f0a0a,
    emissiveIntensity: 0.5,
    roughness: 0.28,
    metalness: 0.88
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x27202b,
    roughness: 0.35,
    metalness: 0.9
  });

  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.55,
    roughness: 0.16,
    metalness: 0.25
  });

  // Ngực giáp góc cạnh + Lò phản ứng Plasma
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.52), armorMat);
  chest.position.y = 1.48;
  bodyGroup.add(chest);

  const abs = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.44, 6), trimMat);
  abs.position.y = 1.02;
  bodyGroup.add(abs);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), neonMat);
  core.position.set(0, 1.48, 0.32);
  bodyGroup.add(core);

  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 24), neonMat);
  coreRing.position.set(0, 1.48, 0.31);
  bodyGroup.add(coreRing);

  // Giáp vai khổng lồ + 2 Pháo năng lượng trên vai
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.52), armorMat);
    pauldron.position.set(side * 0.62, 1.78, 0);
    pauldron.rotation.z = side * -0.25;
    bodyGroup.add(pauldron);

    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.62, 8), trimMat);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(side * 0.64, 2.02, 0.16);
    bodyGroup.add(cannon);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), neonMat);
    muzzle.position.set(side * 0.64, 2.02, 0.47);
    bodyGroup.add(muzzle);
  }

  // Đầu Mecha Quỷ: 3 mắt đỏ + 2 sừng dài
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.18;
  bodyGroup.add(headGroup);

  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.44), armorMat);
  headGroup.add(helm);

  const mainEye = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.1), neonMat);
  mainEye.position.set(0, 0.02, 0.22);
  headGroup.add(mainEye);

  const crownEye = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), neonMat);
  crownEye.position.set(0, 0.13, 0.22);
  headGroup.add(crownEye);

  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.46, 5), neonMat);
    horn.position.set(side * 0.22, 0.32, 0.04);
    horn.rotation.z = -side * 0.48;
    headGroup.add(horn);
  }

  // Cánh tay cơ khí khổng lồ
  function createArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.72, 1.64, 0);
    bodyGroup.add(pivot);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.24), trimMat);
    upper.position.y = -0.24;
    pivot.add(upper);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.3), armorMat);
    forearm.position.y = -0.68;
    pivot.add(forearm);

    const claw = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), neonMat);
    claw.position.y = -1.04;
    pivot.add(claw);
    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // 2 vòng hào quang xoay ngược chiều sau lưng Boss
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.036, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.8 })
  );
  haloRing.position.set(0, 1.68, -0.4);
  bodyGroup.add(haloRing);

  const haloInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.025, 6, 36),
    new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.68 })
  );
  haloInner.position.set(0, 1.68, -0.35);
  bodyGroup.add(haloInner);

  // 4 lưỡi rail-blade lơ lửng hai bên
  const floatingBlades = [];
  const bladeGeo = new THREE.BoxGeometry(0.085, 1.28, 0.22);
  for (let i = 0; i < 4; i += 1) {
    const side = i < 2 ? -1 : 1;
    const tier = i % 2;
    const blade = new THREE.Mesh(bladeGeo, neonMat);
    blade.position.set(side * (1.08 + tier * 0.3), 1.92 - tier * 0.45, -0.25);
    blade.rotation.z = side * (-0.36 - tier * 0.24);
    bodyGroup.add(blade);
    floatingBlades.push({ mesh: blade, baseY: 1.92 - tier * 0.45, phase: i * 1.4 });
  }

  // Giáp Năng Lượng Thích Nghi (Adaptive Anti-Projectile Shield)
  const shieldGeo = new THREE.IcosahedronGeometry(1.48, 1);
  const adaptiveShield = new THREE.Group();
  adaptiveShield.position.y = 1.5;
  adaptiveShield.add(
    new THREE.Mesh(
      shieldGeo,
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.18,
        depthWrite: false
      })
    ),
    new THREE.LineSegments(
      new THREE.WireframeGeometry(shieldGeo),
      new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.85 })
    )
  );
  adaptiveShield.visible = false;
  bodyGroup.add(adaptiveShield);

  // Vòng cảnh báo trên sàn
  const warnMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.22
  });
  const floorWarnRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.7, 48), warnMat);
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
    setAdaptiveShield(active) {
      adaptiveShield.visible = Boolean(active);
    },
    setState(nextState, duration = 0) {
      state = nextState;
      stateTimer = duration;
      if (nextState !== 'telegraph') telegraphProgress = 0;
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
        if (stateTimer === 0 && state !== 'defeat') state = 'idle';
      }

      const spinBoost = enraged ? 2.1 : 1;
      haloRing.rotation.z += dt * (state === 'telegraph' ? 2.8 : 0.72) * spinBoost;
      haloInner.rotation.z -= dt * (state === 'telegraph' ? 3.5 : 1.15) * spinBoost;
      core.rotation.y += dt * 2.1 * spinBoost;
      coreRing.rotation.z -= dt * 3.0 * spinBoost;
      for (const b of floatingBlades) {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 3.4 + b.phase) * 0.09;
      }
      if (adaptiveShield.visible) {
        adaptiveShield.rotation.y -= dt * 1.1;
        adaptiveShield.rotation.x += dt * 0.55;
      }

      if (hitFlashTimer > 0) {
        hitFlashTimer = Math.max(0, hitFlashTimer - dt);
        neonMat.emissiveIntensity = 3.2;
        armorMat.emissiveIntensity = 1.6;
      } else if (state === 'telegraph') {
        const blinkFreq = 6 + telegraphProgress * 28;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * blinkFreq);
        neonMat.emissiveIntensity = 1.5 + pulse * 2.4;
        armorMat.emissiveIntensity = 0.6 + pulse * 0.9;
        warnMat.opacity = 0.25 + pulse * 0.72;
        floorWarnRing.scale.setScalar(1 + telegraphProgress * 0.48);
      } else {
        neonMat.emissiveIntensity = 1.35 + Math.sin(elapsed * 2.4) * 0.22;
        armorMat.emissiveIntensity = 0.48;
        warnMat.opacity = 0.2;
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
