import * as THREE from 'three';
import { createPostProcessing } from './postProcessing.js';
import { createCameraFX } from './cameraFX.js';

/**
 * Thiết lập Sàn đấu Dark Neon / Cyber Arena 3D + kết nối Post-Processing & CameraFX.
 */
export function createArenaSetup(containerEl) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040711);
  scene.fog = new THREE.FogExp2(0x040711, 0.036);

  const width = Math.max(containerEl.clientWidth, 1);
  const height = Math.max(containerEl.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
  const cameraFX = createCameraFX(camera);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'arena-canvas';
  containerEl.appendChild(renderer.domElement);

  const postFX = createPostProcessing(renderer, scene, camera, width, height);

  // Ánh sáng Cyber Neon (Cyan cho phe ta, Đỏ cho phe Boss)
  scene.add(new THREE.AmbientLight(0x5271a8, 0.42));

  const keyLight = new THREE.DirectionalLight(0xdbeafe, 1.15);
  keyLight.position.set(4, 12, 9);
  scene.add(keyLight);

  const playerLight = new THREE.PointLight(0x22d3ee, 24, 22);
  playerLight.position.set(-2.5, 3.6, 3.2);
  scene.add(playerLight);

  const bossLight = new THREE.PointLight(0xf43f5e, 34, 28);
  bossLight.position.set(0.8, 5.8, -5.2);
  scene.add(bossLight);

  // Sàn đấu Cyber
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(16, 48),
    new THREE.MeshStandardMaterial({
      color: 0x060b18,
      roughness: 0.72,
      metalness: 0.35
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  const grid = new THREE.GridHelper(32, 32, 0x22d3ee, 0x152242);
  scene.add(grid);

  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(9.6, 9.82, 64),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.01;
  scene.add(outerRing);

  const bossZoneRing = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 5.76, 64),
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38
    })
  );
  bossZoneRing.rotation.x = -Math.PI / 2;
  bossZoneRing.position.y = 0.01;
  scene.add(bossZoneRing);

  // 6 trụ neon quanh đấu trường
  const pillarGeo = new THREE.BoxGeometry(0.3, 6.8, 0.3);
  const pillars = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const isBossSide = Math.sin(angle) < 0;
    const pillar = new THREE.Mesh(
      pillarGeo,
      new THREE.MeshBasicMaterial({
        color: isBossSide ? 0xf43f5e : 0x22d3ee,
        transparent: true,
        opacity: 0.52
      })
    );
    pillar.position.set(Math.cos(angle) * 11.4, 3.4, Math.sin(angle) * 11.4);
    scene.add(pillar);
    pillars.push(pillar);
  }

  let elapsed = 0;

  function resize() {
    const w = Math.max(containerEl.clientWidth, 1);
    const h = Math.max(containerEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    postFX.resize(w, h);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(containerEl);

  return {
    scene,
    camera,
    cameraFX,
    update(dt) {
      elapsed += dt;
      outerRing.rotation.z += dt * 0.06;
      bossZoneRing.rotation.z -= dt * 0.1;
      for (let i = 0; i < pillars.length; i += 1) {
        pillars[i].material.opacity = 0.36 + Math.sin(elapsed * 2.1 + i) * 0.16;
      }
      cameraFX.update(dt);
    },
    render() {
      postFX.render();
    },
    dispose() {
      resizeObserver.disconnect();
      postFX.dispose();
      renderer.dispose();
    }
  };
}
