import * as THREE from 'three';

/**
 * Rương kho báu 3D rơi xuống tại vị trí Boss bị hạ.
 * Khi người chơi nhặt rương -> bật nắp phát sáng, cộng Cores/HP rồi mở cổng truyền tống qua map mới!
 */
export function createTreasureChest(scene) {
  const group = new THREE.Group();
  group.name = 'treasure-chest';
  group.visible = false;

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5b341c,
    roughness: 0.55,
    metalness: 0.25
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffb703,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.85
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 0.9), woodMat);
  base.position.y = 0.36;
  group.add(base);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.96), goldMat);
  trim.position.y = 0.68;
  group.add(trim);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.72, -0.45);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.36, 0.92), woodMat);
  lid.position.set(0, 0.18, 0.45);
  lidPivot.add(lid);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), goldMat);
  clasp.position.set(0, 0.04, 0.92);
  lidPivot.add(clasp);
  group.add(lidPivot);

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.38, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.05;
  group.add(glowRing);

  scene.add(group);

  let opened = false;
  let time = 0;

  return {
    group,
    isVisible: () => group.visible,
    isOpened: () => opened,
    spawn(x = 0, z = -1.6) {
      group.position.set(x, 0, z);
      group.visible = true;
      opened = false;
      lidPivot.rotation.x = 0;
    },
    open() {
      opened = true;
    },
    hide() {
      group.visible = false;
      opened = false;
    },
    update(dt) {
      if (!group.visible) return;
      time += dt;
      glowRing.rotation.z = time * 1.4;
      const targetLid = opened ? -1.45 : 0;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * Math.min(1, dt * 8);
      if (!opened) {
        group.position.y = Math.max(0, Math.sin(time * 4) * 0.08);
      }
    }
  };
}
