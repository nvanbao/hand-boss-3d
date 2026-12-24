import * as THREE from 'three';

/**
 * Bối cảnh riêng cho màn Cầu Băng (Băng Xà):
 * Cây cầu đá-băng cổ bắc ngang vực sâu, hàng gai băng pha lê khổng lồ
 * và dải cực quang Aurora Borealis uốn lượn trên bầu trời.
 */
export function createFrostBridge(scene) {
  const group = new THREE.Group();
  group.name = 'frost-bridge';
  group.visible = false;

  const positions = [];
  const colors = [];
  let seed = 4242;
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

  function crystalSpire(x, y, z, radius, height, color, leanX = 0, leanZ = 0) {
    const sides = 5;
    const base = [];
    const mid = [];
    const tip = [x + leanX, y + height, z + leanZ];
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2;
      base.push([x + Math.cos(a) * radius, y, z + Math.sin(a) * radius]);
      mid.push([
        x + leanX * 0.65 + Math.cos(a) * radius * 0.68,
        y + height * 0.72,
        z + leanZ * 0.65 + Math.sin(a) * radius * 0.68
      ]);
    }
    for (let i = 0; i < sides; i += 1) {
      const j = (i + 1) % sides;
      const shade = [1.35, 1.08, 0.78, 0.66, 0.96][i];
      triangle(base[i], base[j], mid[j], color, shade);
      triangle(base[i], mid[j], mid[i], color, shade);
      triangle(mid[i], mid[j], tip, color, shade * 1.15);
    }
  }

  function bridgeBlock(x, y, z, w, d, h, color) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const b = corners.map(([cx, cz]) => [x + cx * w * 0.5, y, z + cz * d * 0.5]);
    const t = corners.map(([cx, cz]) => [x + cx * w * 0.5, y + h, z + cz * d * 0.5]);
    for (let i = 0; i < 4; i += 1) {
      const j = (i + 1) % 4;
      const shade = [1.32, 0.72, 0.85, 1.12][i];
      triangle(b[i], b[j], t[j], color, shade);
      triangle(b[i], t[j], t[i], color, shade);
    }
    triangle(t[0], t[1], t[2], color, 1.45);
    triangle(t[2], t[3], t[0], color, 1.45);
  }

  // Nhịp cầu băng cổ vươn dài phía sau Băng Xà
  for (let i = 0; i < 7; i += 1) {
    const z = -9 - i * 5.2;
    bridgeBlock(0, -0.35, z, 6.2, 4.4, 0.55, 0x3b6380);
    for (const side of [-1, 1]) {
      bridgeBlock(side * 3.15, 0.1, z, 0.55, 0.55, 2.6 + (i % 2) * 0.5, 0x7cb8d9);
      crystalSpire(side * 3.15, 2.5, z, 0.34, 1.35, 0x99f6ff, side * 0.18, 0);
    }
  }

  // Hai cổng băng lớn hai bên đầu cầu
  for (const side of [-1, 1]) {
    bridgeBlock(side * 7.8, -0.4, -10.5, 1.6, 1.6, 7.6, 0x2a4f6e);
    crystalSpire(side * 7.8, 7.0, -10.5, 1.1, 3.4, 0x7ee8fa, -side * 0.8, 0);
  }
  bridgeBlock(0, 7.1, -10.5, 16.4, 1.15, 0.9, 0x457b9d);

  // Rừng gai pha lê băng nhô nghiêng quanh chân trời
  for (let i = 0; i < 56; i += 1) {
    const angle = (i / 56) * Math.PI * 2 + random() * 0.09;
    const dist = 16 + random() * 30;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    if (Math.abs(x) < 5.5 && z < -6) continue; // chừa đường cầu phía sau boss
    const h = 4.2 + random() * 13.5;
    const r = 0.85 + random() * 2.2;
    const shadeColor = i % 3 === 0 ? 0x67e8f9 : i % 2 === 0 ? 0x3b82a6 : 0x5c9dc4;
    crystalSpire(x, -1.6, z, r, h, shadeColor, -Math.cos(angle) * 2.2, -Math.sin(angle) * 2.2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
  );
  mesh.name = 'frost-bridge-crystals';
  group.add(mesh);

  // 3 dải Cực Quang (Aurora Borealis) uốn lượn trên bầu trời
  const auroras = [];
  const auroraColors = [0x2dd4bf, 0x38bdf8, 0xa78bfa];
  for (let i = 0; i < 3; i += 1) {
    const ribbonGeo = new THREE.PlaneGeometry(54, 7.5, 24, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: auroraColors[i],
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ribbon = new THREE.Mesh(ribbonGeo, mat);
    ribbon.position.set((i - 1) * 9, 16 + i * 2.8, -32 - i * 4);
    ribbon.rotation.y = (i - 1) * 0.28;
    group.add(ribbon);
    auroras.push({ mesh: ribbon, geo: ribbonGeo, phase: i * 1.9 });
  }

  scene.add(group);

  return {
    group,
    update(time) {
      for (const a of auroras) {
        const pos = a.geo.attributes.position;
        for (let i = 0; i < pos.count; i += 1) {
          const x = pos.getX(i);
          pos.setZ(i, Math.sin(x * 0.14 + time * 0.9 + a.phase) * 3.8);
        }
        pos.needsUpdate = true;
      }
    }
  };
}
