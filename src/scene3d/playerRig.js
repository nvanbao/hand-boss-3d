import * as THREE from 'three';

/**
 * Mesh Cyber Mecha Samurai / Valkyrie 3D (thay thế hoàn toàn người que đơn giản).
 * Tách riêng Mesh builder khỏi Controller để dễ nâng cấp sang file .glb sau này.
 */
function buildMechaHeroMesh() {
  const root = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x0b1222,
    emissive: 0x083344,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.86
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3,
    metalness: 0.9
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.45,
    roughness: 0.14,
    metalness: 0.25
  });

  const wingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide
  });

  // Thân trên bọc giáp góc cạnh + Arc Reactor core
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.18;
  root.add(torsoPivot);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.42), armorMat);
  chest.position.y = 0.34;
  torsoPivot.add(chest);

  const chestPlate = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), trimMat);
  chestPlate.scale.set(1.25, 0.78, 0.7);
  chestPlate.position.set(0, 0.42, 0.18);
  torsoPivot.add(chestPlate);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 6), trimMat);
  waist.position.y = -0.08;
  torsoPivot.add(waist);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
  chestCore.position.set(0, 0.44, 0.27);
  torsoPivot.add(chestCore);

  // Giáp vai Mecha nhọn 2 bên
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.46), armorMat);
    pauldron.position.set(side * 0.48, 0.62, 0);
    pauldron.rotation.z = side * -0.28;
    torsoPivot.add(pauldron);

    const pStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.48), glowMat);
    pStrip.position.set(side * 0.48, 0.72, 0);
    pStrip.rotation.z = side * -0.28;
    torsoPivot.add(pStrip);
  }

  // Mũ giáp Mecha Samurai + V-Crest + Visor phát sáng
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.92;
  torsoPivot.add(headPivot);

  const helm = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 1), armorMat);
  helm.scale.set(0.95, 1.05, 1.12);
  headPivot.add(helm);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.16), glowMat);
  visor.position.set(0, 0.02, 0.21);
  headPivot.add(visor);

  for (const side of [-1, 1]) {
    const vFin = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.42, 4), glowMat);
    vFin.position.set(side * 0.18, 0.22, 0.14);
    vFin.rotation.z = side * -0.82;
    vFin.rotation.x = 0.25;
    headPivot.add(vFin);
  }

  // Tay giáp + Lưỡi kiếm Hologram cổ tay
  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.48, 0.52, 0);
    torsoPivot.add(shoulder);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.18), trimMat);
    upper.position.y = -0.22;
    shoulder.add(upper);

    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.44, 0.24), armorMat);
    gauntlet.position.y = -0.58;
    shoulder.add(gauntlet);

    const emitter = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 18), glowMat);
    emitter.rotation.x = Math.PI / 2;
    emitter.position.y = -0.78;
    shoulder.add(emitter);

    const wristBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.14), wingMat);
    wristBlade.position.set(side * 0.12, -0.84, 0.16);
    wristBlade.rotation.x = 0.35;
    shoulder.add(wristBlade);

    return { shoulder, emitter };
  }

  const leftArmRig = createArm(-1);
  const rightArmRig = createArm(1);

  // Chân giáp + Hover thrusters
  function createLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.18, 1.0, 0);
    root.add(hip);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.46, 0.22), trimMat);
    thigh.position.y = -0.24;
    hip.add(thigh);

    const greave = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.28), armorMat);
    greave.position.set(0, -0.68, 0.03);
    hip.add(greave);

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.12, 8), glowMat);
    thruster.position.set(0, -0.95, -0.02);
    hip.add(thruster);

    return hip;
  }

  createLeg(-1);
  createLeg(1);

  // 6 Cánh Năng Lượng Holographic (3 cánh mỗi bên, xòe rộng khi Charge / Ultimate)
  const wingPivots = [];
  const wingBladeGeo = new THREE.BoxGeometry(0.05, 1.25, 0.32);
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.3, 0.56 - tier * 0.12, -0.24);
      const blade = new THREE.Mesh(wingBladeGeo, wingMat);
      blade.position.set(side * (0.48 + tier * 0.14), 0.12 - tier * 0.14, -0.08);
      blade.rotation.z = side * (-0.52 - tier * 0.28);
      blade.scale.y = 1 - tier * 0.18;
      pivot.add(blade);
      torsoPivot.add(pivot);
      wingPivots.push({ pivot, side, baseRotZ: side * (-0.1 - tier * 0.15) });
    }
  }

  // 2 Funnel Drones quay quanh Mecha
  const drones = [];
  const droneGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 2; i += 1) {
    const drone = new THREE.Mesh(droneGeo, glowMat);
    root.add(drone);
    drones.push({ mesh: drone, phase: i * Math.PI });
  }

  // Vòng hào quang chân
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 0.84, 6),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.03;
  root.add(baseRing);

  return {
    root,
    torsoPivot,
    headPivot,
    chestCore,
    leftArm: leftArmRig.shoulder,
    rightArm: rightArmRig.shoulder,
    wristRings: [leftArmRig.emitter, rightArmRig.emitter],
    wingPivots,
    drones,
    glowMat,
    wingMat,
    baseRing
  };
}

/**
 * Controller Logic, Procedural Animation & Spatial Strafe/Dodge cho Mecha Samurai 3D.
 */
export function createPlayerRig(scene, position = new THREE.Vector3(-0.9, 0, 2.65)) {
  const parts = buildMechaHeroMesh();
  const group = parts.root;
  const baseX = position.x;
  group.position.copy(position);
  group.rotation.y = Math.PI - 0.16;
  scene.add(group);

  let state = 'idle';
  let stateTimer = 0;
  let chargeLevel = 0;
  let hitFlashTimer = 0;
  let elapsed = 0;
  let targetStrafeX = 0;

  return {
    group,
    setStrafeX(normX) {
      targetStrafeX = Math.max(-1, Math.min(1, normX || 0));
    },
    setState(nextState, duration = 0) {
      state = nextState;
      stateTimer = duration;
    },
    setChargeLevel(level) {
      chargeLevel = Math.min(1, Math.max(0, level));
    },
    flashHit() {
      hitFlashTimer = 0.18;
    },
    getAnchor(name = 'chest') {
      const out = new THREE.Vector3();
      if (name === 'head') parts.headPivot.getWorldPosition(out);
      else if (name === 'front') out.set(0, 1.55, 0.95).applyMatrix4(group.matrixWorld);
      else parts.chestCore.getWorldPosition(out);
      return out;
    },
    update(dt) {
      elapsed += dt;

      if (stateTimer > 0) {
        stateTimer = Math.max(0, stateTimer - dt);
        if (stateTimer === 0 && state !== 'defeat') state = 'idle';
      }

      // Lướt né ngang theo chuyển động tay thật (Spatial Dodge)
      const desiredX = baseX + targetStrafeX * 2.3;
      const dx = desiredX - group.position.x;
      group.position.x += dx * Math.min(1, dt * 8.5);
      group.rotation.z = -dx * 0.12;

      if (hitFlashTimer > 0) {
        hitFlashTimer = Math.max(0, hitFlashTimer - dt);
        parts.glowMat.color.setHex(0xf87171);
        parts.glowMat.emissive.setHex(0xf87171);
        parts.glowMat.emissiveIntensity = 2.6;
        parts.wingMat.color.setHex(0xf87171);
      } else if (state === 'ultimate' || chargeLevel > 0.05) {
        parts.glowMat.color.setHex(0xe879f9);
        parts.glowMat.emissive.setHex(0xe879f9);
        parts.glowMat.emissiveIntensity = 1.6 + chargeLevel * 1.6;
        parts.wingMat.color.setHex(0xe879f9);
      } else if (state === 'guard') {
        parts.glowMat.color.setHex(0xfbbf24);
        parts.glowMat.emissive.setHex(0xfbbf24);
        parts.glowMat.emissiveIntensity = 1.8;
        parts.wingMat.color.setHex(0xfbbf24);
      } else {
        parts.glowMat.color.setHex(0x22d3ee);
        parts.glowMat.emissive.setHex(0x22d3ee);
        parts.glowMat.emissiveIntensity = 1.35 + Math.sin(elapsed * 3) * 0.2;
        parts.wingMat.color.setHex(0x38bdf8);
      }

      let lx = 0;
      let rx = 0;
      let lz = 0.18;
      let rz = -0.18;
      let torsoY = 1.2 + Math.sin(elapsed * 3.1) * 0.055;
      let torsoTilt = 0;
      let bodyTilt = 0;
      let wingSpread = chargeLevel * 0.45;

      if (state === 'attack') {
        rx = -1.6;
        lx = -0.4;
        torsoTilt = 0.22;
        wingSpread = 0.35;
      } else if (state === 'guard') {
        lx = -1.25;
        rx = -1.25;
        lz = -0.42;
        rz = 0.42;
        torsoTilt = -0.06;
        wingSpread = 0.22;
      } else if (state === 'charge') {
        lx = -0.95;
        rx = -0.95;
        lz = 0.65 - chargeLevel * 0.35;
        rz = -0.65 + chargeLevel * 0.35;
        torsoY += 0.08 + Math.sin(elapsed * 22) * 0.02;
        wingSpread = 0.55 + chargeLevel * 0.45;
      } else if (state === 'ultimate') {
        lx = -1.55;
        rx = -1.55;
        lz = -0.18;
        rz = 0.18;
        torsoY += 0.18;
        torsoTilt = 0.16;
        wingSpread = 0.9;
      } else if (state === 'hit') {
        lx = 0.65;
        rx = 0.65;
        bodyTilt = -0.24;
      } else if (state === 'defeat') {
        bodyTilt = -1.25;
        torsoY = 0.85;
      } else {
        lx = Math.sin(elapsed * 2.8) * 0.12;
        rx = -Math.sin(elapsed * 2.8) * 0.12;
      }

      const k = Math.min(1, dt * 12);
      parts.leftArm.rotation.x += (lx - parts.leftArm.rotation.x) * k;
      parts.rightArm.rotation.x += (rx - parts.rightArm.rotation.x) * k;
      parts.leftArm.rotation.z += (lz - parts.leftArm.rotation.z) * k;
      parts.rightArm.rotation.z += (rz - parts.rightArm.rotation.z) * k;
      parts.torsoPivot.position.y += (torsoY - parts.torsoPivot.position.y) * k;
      parts.torsoPivot.rotation.x += (torsoTilt - parts.torsoPivot.rotation.x) * k;
      group.rotation.x += (bodyTilt - group.rotation.x) * k;

      for (const w of parts.wingPivots) {
        const targetRot = w.baseRotZ + w.side * -wingSpread;
        w.pivot.rotation.z += (targetRot - w.pivot.rotation.z) * k;
      }

      const ringScale = 0.9 + chargeLevel * 0.85 + (state === 'ultimate' ? 0.5 : 0);
      for (const ring of parts.wristRings) {
        ring.rotation.z += dt * (state === 'charge' || state === 'ultimate' ? 9 : 2.5);
        ring.scale.setScalar(ringScale);
      }

      for (const d of parts.drones) {
        const a = elapsed * 2.4 + d.phase;
        d.mesh.position.set(Math.cos(a) * 1.15, 1.9 + Math.sin(a * 2) * 0.22, Math.sin(a) * 0.65);
        d.mesh.rotation.y += dt * 4;
      }

      parts.baseRing.rotation.z += dt * (0.7 + chargeLevel * 3.5);
    }
  };
}
