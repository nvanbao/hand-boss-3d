import * as THREE from 'three';

/**
 * Tách riêng phần dựng Mesh Cyber Stickman 3D (dễ thay thế bằng file .glb sau này).
 */
function buildCyberStickmanMesh() {
  const root = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x0e7490,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.72
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.2
  });

  // Hông / thân trên
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.15;
  root.add(torsoPivot);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.56, 8, 12),
    armorMat
  );
  torso.position.y = 0.28;
  torsoPivot.add(torso);

  const spineStrip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.045, 0.5, 4, 8),
    glowMat
  );
  spineStrip.position.set(0, 0.3, -0.17);
  torsoPivot.add(spineStrip);

  const chestCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    glowMat
  );
  chestCore.position.set(0, 0.42, 0.16);
  torsoPivot.add(chestCore);

  // Đầu + kính neon
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.86;
  torsoPivot.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    armorMat
  );
  headPivot.add(head);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0.9, 0.65),
    glowMat
  );
  visor.position.set(0, 0.02, 0.06);
  headPivot.add(visor);

  // Tay (cha-con: vai -> cánh tay -> nắm tay phát sáng)
  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.29, 0.54, 0);
    torsoPivot.add(shoulder);

    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 10),
      glowMat
    );
    shoulder.add(joint);

    const limb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.062, 0.62, 6, 10),
      armorMat
    );
    limb.position.y = -0.34;
    shoulder.add(limb);

    const fist = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 10, 10),
      glowMat
    );
    fist.position.y = -0.72;
    shoulder.add(fist);

    return shoulder;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // Vòng năng lượng xoay quanh 2 cổ tay
  const wristRings = [];
  const wristGeo = new THREE.TorusGeometry(0.16, 0.018, 6, 20);
  for (const arm of [leftArm, rightArm]) {
    const ring = new THREE.Mesh(wristGeo, glowMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.6;
    arm.add(ring);
    wristRings.push(ring);
  }

  // Cánh phản lực neon sau lưng
  const wingGeo = new THREE.BoxGeometry(0.08, 0.92, 0.34);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, glowMat);
    wing.position.set(side * 0.44, 0.48, -0.28);
    wing.rotation.z = side * -0.58;
    wing.rotation.y = side * 0.28;
    torsoPivot.add(wing);

    const wingSub = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.62, 0.2),
      armorMat
    );
    wingSub.position.set(side * 0.62, 0.22, -0.34);
    wingSub.rotation.z = side * -0.85;
    torsoPivot.add(wingSub);
  }

  // Chân
  function createLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, 1.05, 0);
    root.add(hip);

    const limb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.072, 0.72, 6, 10),
      armorMat
    );
    limb.position.y = -0.44;
    hip.add(limb);

    const foot = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      glowMat
    );
    foot.position.set(0, -0.86, 0.08);
    hip.add(foot);

    return hip;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  // Vòng hào quang chân
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.7, 32),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.02;
  root.add(baseRing);

  return {
    root,
    torsoPivot,
    headPivot,
    chestCore,
    leftArm,
    rightArm,
    wristRings,
    leftLeg,
    rightLeg,
    armorMat,
    glowMat,
    baseRing
  };
}

/**
 * Controller Logic & Procedural Animation cho Người que 3D.
 */
export function createPlayerRig(scene, position = new THREE.Vector3(-1.05, 0, 2.5)) {
  const parts = buildCyberStickmanMesh();
  const group = parts.root;
  group.position.copy(position);
  // Quay mặt về phía Boss ở phía trước (-Z)
  group.rotation.y = Math.PI - 0.18;
  scene.add(group);

  let state = 'idle';
  let stateTimer = 0;
  let chargeLevel = 0;
  let hitFlashTimer = 0;
  let elapsed = 0;

  return {
    group,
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
      if (name === 'head') {
        parts.headPivot.getWorldPosition(out);
      } else if (name === 'front') {
        out.set(0, 1.5, 0.85).applyMatrix4(group.matrixWorld);
      } else {
        parts.chestCore.getWorldPosition(out);
      }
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

      if (hitFlashTimer > 0) {
        hitFlashTimer = Math.max(0, hitFlashTimer - dt);
        parts.glowMat.color.setHex(0xf87171);
        parts.glowMat.emissive.setHex(0xf87171);
        parts.glowMat.emissiveIntensity = 2.6;
      } else if (state === 'ultimate' || chargeLevel > 0.05) {
        parts.glowMat.color.setHex(0xe879f9);
        parts.glowMat.emissive.setHex(0xe879f9);
        parts.glowMat.emissiveIntensity = 1.4 + chargeLevel * 1.4;
      } else if (state === 'guard') {
        parts.glowMat.color.setHex(0xfbbf24);
        parts.glowMat.emissive.setHex(0xfbbf24);
        parts.glowMat.emissiveIntensity = 1.65;
      } else {
        parts.glowMat.color.setHex(0x22d3ee);
        parts.glowMat.emissive.setHex(0x22d3ee);
        parts.glowMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 3) * 0.2;
      }

      let lx = 0;
      let rx = 0;
      let lz = 0.16;
      let rz = -0.16;
      let torsoY = 1.15 + Math.sin(elapsed * 2.8) * 0.035;
      let torsoTilt = 0;
      let bodyTilt = 0;

      if (state === 'attack') {
        rx = -1.6;
        lx = -0.35;
        torsoTilt = 0.2;
      } else if (state === 'guard') {
        lx = -1.25;
        rx = -1.25;
        lz = -0.4;
        rz = 0.4;
        torsoTilt = -0.06;
      } else if (state === 'charge') {
        lx = -0.95;
        rx = -0.95;
        lz = 0.65 - chargeLevel * 0.35;
        rz = -0.65 + chargeLevel * 0.35;
        torsoY += 0.06 + Math.sin(elapsed * 22) * 0.02;
      } else if (state === 'ultimate') {
        lx = -1.55;
        rx = -1.55;
        lz = -0.18;
        rz = 0.18;
        torsoY += 0.12;
        torsoTilt = 0.16;
      } else if (state === 'hit') {
        lx = 0.65;
        rx = 0.65;
        bodyTilt = -0.25;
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

      const ringScale = 0.85 + chargeLevel * 0.85 + (state === 'ultimate' ? 0.5 : 0);
      for (const ring of parts.wristRings) {
        ring.rotation.z += dt * (state === 'charge' || state === 'ultimate' ? 8 : 2.2);
        ring.scale.setScalar(ringScale);
      }
      parts.baseRing.rotation.z += dt * (0.6 + chargeLevel * 3.5);
    }
  };
}
