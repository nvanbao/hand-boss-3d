import * as THREE from 'three';

/**
 * Bối cảnh riêng cho màn Cồn Tro (Thạch Vương):
 * Hẻm núi núi lửa, cột đá bazan lục giác, 4 bia đá cổ nứt nham thạch,
 * cổng đá sụp phía sau Boss và các vũng nham thạch phát sáng ngoài vòng đấu.
 */
export function createAshCanyon(scene) {
  const group = new THREE.Group();
  group.name = 'ash-canyon';
  group.visible = false;

  const positions = [];
  const colors = [];
  let seed = 1337;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  const tint = new THREE.Color();
  function triangle(a, b, c, color, shade) {
    positions.push(...a, ...b, ...c);
    tint.setHex(color).multiplyScalar(shade);
    for (let i = 0; i < 3; i += 1) {
      colors.push(tint.r, tint.g, tint.b);
    }
  }

  function hexColumn(x, y, z, radius, height, color, leanX = 0, leanZ = 0) {
    const sides = 6;
    const base = [];
    const top = [];
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2;
      base.push([x + Math.cos(a) * radius, y, z + Math.sin(a) * radius]);
      top.push([
        x + leanX + Math.cos(a) * radius * 0.82,
        y + height,
        z + leanZ + Math.sin(a) * radius * 0.82
      ]);
    }
    for (let i = 0; i < sides; i += 1) {
      const j = (i + 1) % sides;
      const shade = [1.28, 1.0, 0.72, 0.58, 0.76, 1.12][i];
      triangle(base[i], base[j], top[j], color, shade);
      triangle(base[i], top[j], top[i], color, shade);
    }
    for (let i = 1; i < sides - 1; i += 1) {
      triangle(top[0], top[i], top[i + 1], color, 1.38);
    }
  }

  function slab(x, y, z, w, d, h, color, leanX = 0) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const b = corners.map(([cx, cz]) => [x + cx * w * 0.5, y, z + cz * d * 0.5]);
    const t = corners.map(([cx, cz]) => [x + leanX + cx * w * 0.42, y + h, z + cz * d * 0.42]);
    for (let i = 0; i < 4; i += 1) {
      const j = (i + 1) % 4;
      const shade = [1.25, 0.62, 0.78, 1.06][i];
      triangle(b[i], b[j], t[j], color, shade);
      triangle(b[i], t[j], t[i], color, shade);
    }
    triangle(t[0], t[1], t[2], color, 1.4);
    triangle(t[2], t[3], t[0], color, 1.4);
  }

  // Vành núi lửa bazan bao quanh đường chân trời
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2 + random() * 0.08;
    const dist = 29 + random() * 20;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const h = 5 + random() * 14 + (z < -12 ? 5 : 0);
    const r = 2.1 + random() * 3.8;
    hexColumn(x, -2.5, z, r, h, 0x3a2623, (random() - 0.5) * 1.4, (random() - 0.5) * 1.4);
    if (random() > 0.45) {
      hexColumn(
        x + (random() - 0.5) * 4,
        -2.5,
        z + (random() - 0.5) * 4,
        r * 0.58,
        h * 0.55,
        0x52342c
      );
    }
  }

  // Cổng vòm đá cổ nứt nẻ phía sau Thạch Vương
  slab(-7.2, -0.5, -18, 2.8, 3.0, 10.5, 0x4b312a, 0.6);
  slab(7.2, -0.5, -18, 2.8, 3.0, 10.5, 0x4b312a, -0.6);
  slab(-3.4, 9.4, -18, 6.8, 3.2, 2.1, 0x3d2722, 0.15);
  slab(4.1, 9.0, -18, 5.4, 2.9, 1.9, 0x3d2722, -0.25);

  // 4 bia đá Rune khổng lồ nghiêng quanh mép sân
  const obelisks = [
    [-10.2, -9.5, 8.2, 0.85],
    [10.2, -9.5, 7.6, -0.75],
    [-11.8, -0.5, 6.4, 0.95],
    [11.8, -0.5, 6.8, -0.95]
  ];
  for (const [ox, oz, oh, lean] of obelisks) {
    hexColumn(ox, -0.6, oz, 1.25, oh, 0x33211e, lean, 0);
    hexColumn(ox + lean * 0.45, oh * 0.35, oz, 0.62, oh * 0.58, 0xff7b1c, lean * 0.3, 0);
  }

  // Tảng đá bazan lởm chởm sát ngoài rìa chiến đấu
  for (let i = 0; i < 48; i += 1) {
    const a = random() * Math.PI * 2;
    const dist = 8.4 + random() * 14;
    const r = 0.45 + random() * 1.15;
    hexColumn(
      Math.cos(a) * dist,
      -0.35,
      Math.sin(a) * dist,
      r,
      0.5 + random() * 2.1,
      0x422a25
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
  );
  mesh.name = 'ash-canyon-rock';
  group.add(mesh);

  // Vũng dung nham phát sáng ngoài vòng đấu (chỉ phần r > 7.4)
  const lavaMat = new THREE.MeshBasicMaterial({
    color: 0xff5a1f,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide
  });
  const lavaPools = [];
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.2;
    const pool = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 2.5 + (i % 2) * 0.8, 7),
      lavaMat
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(Math.cos(angle) * 11.4, 0.04, Math.sin(angle) * 11.4);
    pool.scale.set(1.4, 0.85, 1);
    group.add(pool);
    lavaPools.push(pool);
  }

  scene.add(group);

  return {
    group,
    update(time) {
      lavaMat.opacity = 0.62 + Math.sin(time * 2.8) * 0.2;
      for (let i = 0; i < lavaPools.length; i += 1) {
        lavaPools[i].rotation.z = time * (i % 2 ? 0.06 : -0.05);
      }
    }
  };
}
