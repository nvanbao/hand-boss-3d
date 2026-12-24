import * as THREE from 'three';

/**
 * Cổng truyền tống 3D (Teleport Gate) mở ra khi chuẩn bị chuyển sang Boss,
 * giúp Boss xuất hiện từ vòng xoáy năng lượng thay vì hiện đột ngột.
 */
export function createPortalGate(scene, position = new THREE.Vector3(0, 0, -5.0)) {
  const group = new THREE.Group();
  group.name = 'teleport-portal';
  group.position.copy(position);
  group.visible = false;

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x64faff,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 10, 48), ringMat);
  outerRing.position.y = 3.2;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.09, 8, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85
    })
  );
  innerRing.position.y = 3.2;
  group.add(innerRing);

  const sealMat = new THREE.MeshBasicMaterial({
    color: 0x64faff,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const floorSeal = new THREE.Mesh(new THREE.RingGeometry(2.1, 3.1, 6), sealMat);
  floorSeal.rotation.x = -Math.PI / 2;
  floorSeal.position.y = 0.05;
  group.add(floorSeal);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x64faff,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const skyBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 2.5, 22, 16, 1, true),
    beamMat
  );
  skyBeam.position.y = 11;
  group.add(skyBeam);

  scene.add(group);

  let targetOpen = 0;
  let openAmount = 0;
  let time = 0;

  return {
    open(colorHex = 0x64faff) {
      ringMat.color.setHex(colorHex);
      sealMat.color.setHex(colorHex);
      beamMat.color.setHex(colorHex);
      targetOpen = 1;
      group.visible = true;
    },
    close() {
      targetOpen = 0;
    },
    update(dt) {
      if (!group.visible && targetOpen === 0) return;
      time += dt;
      openAmount += (targetOpen - openAmount) * Math.min(1, dt * 6);
      if (openAmount < 0.02 && targetOpen === 0) {
        group.visible = false;
        return;
      }
      group.scale.setScalar(Math.max(0.02, openAmount));
      outerRing.rotation.z = time * 1.4;
      innerRing.rotation.z = -time * 2.2;
      floorSeal.rotation.z = time * 0.9;
      beamMat.opacity = (0.18 + Math.sin(time * 5) * 0.06) * openAmount;
    }
  };
}
