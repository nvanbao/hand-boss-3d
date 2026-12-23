import * as THREE from 'three';
import { createPostProcessing } from './postProcessing.js';
import { createCameraFX } from './cameraFX.js';
import { createArenaEnvironment } from './arenaEnvironment.js';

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

  const environment = createArenaEnvironment(scene);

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
    environment,
    reduceQuality() {
      renderer.setPixelRatio(1);
      postFX.reduceQuality();
    },
    update(dt) {
      environment.update(dt);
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
