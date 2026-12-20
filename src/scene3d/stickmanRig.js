import * as THREE from 'three';

/**
 * Model Người que 3D dạng module (dễ thay thế bằng .glb sau này).
 * Dùng chung cho cả Player (nhỏ, neon xanh) và Boss (khổng lồ, neon tím/đỏ).
 */
export function createStickmanRig(
  scene,
  {
    color = 0x22d3ee,
    accentColor = 0xeef6ff,
    scale = 1,
    position = new THREE.Vector3(0, 0, 0),
    facingY = 0
  } = {}
) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = facingY;
  group.scale.setScalar(scale);

  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.55
  });

  const accentMat = new THREE.MeshBasicMaterial({
    color: accentColor
  });

  // Torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 1.05, 10),
    bodyMat
  );
  torso.position.y = 1.48;
  group.add(torso);

  // Core chest gem
  const chestCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.13, 0),
    accentMat
  );
  chestCore.position.set(0, 1.56, 0.15);
  group.add(chestCore);

  // Head + visor
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.28;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), bodyMat);
  headGroup.add(head);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.1, 0.14),
    accentMat
  );
  visor.position.set(0, 0.02, 0.22);
  headGroup.add(visor);
  group.add(headGroup);

  // Arms
  function createArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.34, 1.88, 0);
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.055, 0.88, 8),
      bodyMat
    );
    arm.position.y = -0.38;
    pivot.add(arm);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), accentMat);
    fist.position.y = -0.84;
    pivot.add(fist);
    group.add(pivot);
    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // Legs
  function createLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.96, 0);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.06, 0.96, 8),
      bodyMat
    );
    leg.position.y = -0.46;
    pivot.add(leg);
    group.add(pivot);
    return pivot;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  // Base glowing ring
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.68, 32),
    new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.02;
  group.add(baseRing);

  scene.add(group);

  let currentPose = 'idle';
  let poseTimer = 0;
  let hitFlashTimer = 0;
  let elapsed = Math.random() * 10;

  return {
    group,
    setPose(pose, duration = 0) {
      currentPose = pose;
      poseTimer = duration;
    },
    flashHit() {
      hitFlashTimer = 0.16;
    },
    setEmissiveColor(hex) {
      bodyMat.color.setHex(hex);
      bodyMat.emissive.setHex(hex);
      baseRing.material.color.setHex(hex);
    },
    getAnchor(name = 'chest') {
      const out = new THREE.Vector3();
      if (name === 'head') headGroup.getWorldPosition(out);
      else if (name === 'front') {
        out.set(0, 1.55, 0.9).applyMatrix4(group.matrixWorld);
      } else {
        chestCore.getWorldPosition(out);
      }
      return out;
    },
    update(dt) {
      elapsed += dt;

      if (poseTimer > 0) {
        poseTimer = Math.max(0, poseTimer - dt);
        if (poseTimer === 0 && currentPose !== 'defeat') {
          currentPose = 'idle';
        }
      }

      if (hitFlashTimer > 0) {
        hitFlashTimer = Math.max(0, hitFlashTimer - dt);
        bodyMat.emissiveIntensity = 2.6;
      } else if (currentPose === 'telegraph') {
        bodyMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 26) * 0.9;
      } else if (currentPose === 'ultimate') {
        bodyMat.emissiveIntensity = 2.1;
      } else {
        bodyMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 2.5) * 0.15;
      }

      // Procedural pose targets
      let lx = 0;
      let rx = 0;
      let lz = 0.15;
      let rz = -0.15;
      let bodyY = Math.sin(elapsed * 2.6) * 0.04;
      let tiltX = 0;
      let legSpread = 0.1;

      if (currentPose === 'attack') {
        rx = -1.45;
        lx = -0.4;
        tiltX = 0.18;
      } else if (currentPose === 'guard') {
        lx = -1.15;
        rx = -1.15;
        lz = -0.35;
        rz = 0.35;
        tiltX = -0.08;
      } else if (currentPose === 'ultimate') {
        lx = -1.5;
        rx = -1.5;
        lz = -0.25;
        rz = 0.25;
        bodyY = 0.14 + Math.sin(elapsed * 18) * 0.03;
      } else if (currentPose === 'telegraph') {
        lx = -2.45;
        rx = -2.45;
        lz = 0.45;
        rz = -0.45;
        bodyY = 0.16;
        tiltX = -0.15;
      } else if (currentPose === 'stunned') {
        lx = 0.5;
        rx = 0.5;
        tiltX = 0.26;
        bodyY = -0.08 + Math.sin(elapsed * 20) * 0.02;
      } else if (currentPose === 'hit') {
        lx = 0.7;
        rx = 0.7;
        tiltX = -0.28;
      } else if (currentPose === 'defeat') {
        tiltX = -1.35;
        bodyY = -0.35;
        lx = -0.6;
        rx = -0.4;
        legSpread = 0.22;
      } else {
        lx = Math.sin(elapsed * 2.6) * 0.12;
        rx = -Math.sin(elapsed * 2.6) * 0.12;
      }

      const k = Math.min(1, dt * 11);
      leftArm.rotation.x += (lx - leftArm.rotation.x) * k;
      rightArm.rotation.x += (rx - rightArm.rotation.x) * k;
      leftArm.rotation.z += (lz - leftArm.rotation.z) * k;
      rightArm.rotation.z += (rz - rightArm.rotation.z) * k;
      torso.position.y += (1.48 + bodyY - torso.position.y) * k;
      headGroup.position.y += (2.28 + bodyY - headGroup.position.y) * k;
      group.rotation.x += (tiltX - group.rotation.x) * k;
      leftLeg.rotation.z += (-legSpread - leftLeg.rotation.z) * k;
      rightLeg.rotation.z += (legSpread - rightLeg.rotation.z) * k;
    }
  };
}
