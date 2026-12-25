import * as THREE from 'three';

/**
 * Bối cảnh riêng cho màn 5 — Hư Không (Hư Vô Đế):
 * Khối đá nguyên khối lơ lửng vỡ vụn và Vòng Nhật Thực hoàng kim khổng lồ trên bầu trời.
 */
export function createVoidSanctum(scene) {
  const group = new THREE.Group();
  group.name = 'void-sanctum';
  group.visible = false;

  const monoliths = [];
  const monoGeo = new THREE.OctahedronGeometry(1.1, 0);
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x1c142b });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xffd166, wireframe: true, transparent: true, opacity: 0.55 });

  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 14 + (i % 3) * 6;
    const x = Math.cos(a) * dist;
    const z = Math.sin(a) * dist;
    if (z > 6 && Math.abs(x) < 12) continue;
    const mesh = new THREE.Mesh(monoGeo, i % 3 === 0 ? goldMat : darkMat);
    mesh.position.set(x, 1.5 + (i % 4) * 2.1, z);
    mesh.scale.set(1.2, 2.6 + (i % 2) * 1.4, 1.2);
    group.add(mesh);
    monoliths.push({ mesh, baseY: mesh.position.y, phase: i * 0.9 });
  }

  // Vòng Nhật Thực khổng lồ sau lưng Hư Vô Đế
  const sunRing = new THREE.Mesh(
    new THREE.TorusGeometry(11.5, 0.35, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85 })
  );
  sunRing.position.set(0, 12.5, -28);
  group.add(sunRing);

  const voidCore = new THREE.Mesh(
    new THREE.CircleGeometry(10.6, 48),
    new THREE.MeshBasicMaterial({ color: 0x090612 })
  );
  voidCore.position.set(0, 12.5, -28.4);
  group.add(voidCore);

  scene.add(group);
  return {
    group,
    update(time) {
      sunRing.rotation.z = time * 0.25;
      for (const m of monoliths) {
        m.mesh.position.y = m.baseY + Math.sin(time * 0.9 + m.phase) * 0.8;
        m.mesh.rotation.y = time * 0.18 + m.phase;
      }
    }
  };
}
