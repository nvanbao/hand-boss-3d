import * as THREE from 'three';

/**
 * Môi trường Sci-Fi "sống": bầu trời hạt năng lượng bay lên, 3 vòng ma trận xoay,
 * 6 trụ neon đổi sang đỏ rực & tia sét nối trụ khi Boss sang Phase 2 (Enraged).
 */
export function createArenaEnvironment(scene) {
  // Sàn đấu Cyber
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(18, 48),
    new THREE.MeshStandardMaterial({
      color: 0x050914,
      roughness: 0.68,
      metalness: 0.42
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  const grid = new THREE.GridHelper(34, 34, 0x22d3ee, 0x152242);
  scene.add(grid);

  // 3 vòng ma trận xoay nhiều tầng
  const ringConfigs = [
    { inner: 5.5, outer: 5.68, color: 0xf43f5e, opacity: 0.42, speed: -0.14 },
    { inner: 8.4, outer: 8.62, color: 0x22d3ee, opacity: 0.56, speed: 0.08 },
    { inner: 11.1, outer: 11.35, color: 0xe879f9, opacity: 0.36, speed: -0.05 }
  ];
  const rings = ringConfigs.map((cfg) => {
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: cfg.opacity
    });
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(cfg.inner, cfg.outer, 64),
      mat
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.01;
    scene.add(mesh);
    return { mesh, mat, baseColor: cfg.color, speed: cfg.speed };
  });

  // 6 trụ neon quanh sàn đấu
  const pillarGeo = new THREE.BoxGeometry(0.32, 7.6, 0.32);
  const pillars = [];
  const pillarPositions = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const isBossSide = Math.sin(angle) < 0;
    const baseColor = isBossSide ? 0xf43f5e : 0x22d3ee;
    const mat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.56
    });
    const pillar = new THREE.Mesh(pillarGeo, mat);
    const pos = new THREE.Vector3(
      Math.cos(angle) * 11.8,
      3.8,
      Math.sin(angle) * 11.8
    );
    pillar.position.copy(pos);
    scene.add(pillar);
    pillars.push({ mesh: pillar, mat, baseColor });
    pillarPositions.push(pos);
  }

  // Tia sét giữa các trụ (chỉ chớp khi Phase 2 Cuồng Nộ)
  const arcMat = new THREE.LineBasicMaterial({
    color: 0xff2a55,
    transparent: true,
    opacity: 0
  });
  const arcPoints = [];
  for (let i = 0; i < 6; i += 1) {
    const a = pillarPositions[i];
    const b = pillarPositions[(i + 1) % 6];
    arcPoints.push(new THREE.Vector3(a.x, 6.8, a.z));
    arcPoints.push(new THREE.Vector3(b.x, 6.8, b.z));
  }
  const arcLines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(arcPoints),
    arcMat
  );
  scene.add(arcLines);

  // Bầu trời bụi năng lượng bay lơ lửng (260 hạt)
  const COUNT = 260;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i += 1) {
    const r = 4 + Math.random() * 18;
    const theta = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.random() * 13;
    positions[i * 3 + 2] = Math.sin(theta) * r;
    speeds[i] = 0.4 + Math.random() * 1.1;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0x67e8f9,
    size: 0.14,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let elapsed = 0;
  let enraged = false;

  return {
    setEnraged(next) {
      enraged = next;
      dustMat.color.setHex(next ? 0xfb7185 : 0x67e8f9);
      for (const r of rings) {
        r.mat.color.setHex(next ? 0xf43f5e : r.baseColor);
      }
      for (const p of pillars) {
        p.mat.color.setHex(next ? 0xff1e42 : p.baseColor);
      }
    },
    update(dt) {
      elapsed += dt;

      const speedMult = enraged ? 2.4 : 1;
      for (const r of rings) {
        r.mesh.rotation.z += dt * r.speed * speedMult;
      }

      for (let i = 0; i < pillars.length; i += 1) {
        pillars[i].mat.opacity =
          (enraged ? 0.58 : 0.36) + Math.sin(elapsed * (enraged ? 8 : 2.1) + i) * 0.22;
      }

      if (enraged) {
        arcMat.opacity = Math.random() > 0.72 ? 0.85 : 0.15;
      } else {
        arcMat.opacity = 0;
      }

      // Hạt bụi năng lượng trôi lên
      const posAttr = dustGeo.getAttribute('position');
      for (let i = 0; i < COUNT; i += 1) {
        let y = posAttr.getY(i) + speeds[i] * dt * (enraged ? 1.8 : 1);
        if (y > 13.5) y = 0.2;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  };
}
