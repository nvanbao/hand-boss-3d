import * as THREE from 'three';

/**
 * Bối cảnh riêng cho màn 4 — Lôi Đài (Lôi Thần):
 * 8 cột thu lôi khổng lồ, bệ đá sẫm lơ lửng và tia sét phóng qua lại trên bầu trời.
 */
export function createStormSpire(scene) {
  const group = new THREE.Group();
  group.name = 'storm-spire';
  group.visible = false;

  const positions = [];
  const colors = [];
  let seed = 8888;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tint = new THREE.Color();

  function tri(a, b, c, color, shade) {
    positions.push(...a, ...b, ...c);
    tint.setHex(color).multiplyScalar(shade);
    for (let i = 0; i < 3; i += 1) colors.push(tint.r, tint.g, tint.b);
  }

  function spire(x, y, z, r, h, color) {
    const sides = 4;
    const base = [];
    const tip = [x, y + h, z];
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2 + Math.PI / 4;
      base.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]);
    }
    for (let i = 0; i < sides; i += 1) {
      tri(base[i], base[(i + 1) % sides], tip, color, [1.3, 0.95, 0.65, 1.05][i]);
    }
  }

  const rodTips = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * 23;
    const z = Math.sin(a) * 23;
    // Keep the foreground camera corridor completely open so spires never slice across Lôi Thần!
    if (z > 10 && Math.abs(x) < 14) continue;
    const h = 11 + (i % 2) * 3.5;
    spire(x, -1, z, 1.3, h, 0x262946);
    spire(x, h - 1.2, z, 0.5, 2.4, 0x818cf8);
    rodTips.push(new THREE.Vector3(x, h + 0.8, z));
  }

  for (let i = 0; i < 40; i += 1) {
    const a = random() * Math.PI * 2;
    const d = 28 + random() * 26;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (z > 10 && Math.abs(x) < 18) continue;
    spire(x, -2, z, 1.8 + random() * 2.4, 7 + random() * 16, 0x1b1f36);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  group.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));

  // Vòng sét nối giữa đỉnh 8 cột thu lôi
  const arcPts = [];
  for (let i = 0; i < rodTips.length; i += 1) {
    arcPts.push(rodTips[i], rodTips[(i + 1) % rodTips.length]);
  }
  const arcMat = new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.7 });
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(arcPts), arcMat));

  scene.add(group);
  return {
    group,
    update(time) {
      arcMat.opacity = .34+.15*Math.sin(time*2.2);
    }
  };
}
