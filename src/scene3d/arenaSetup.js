import * as THREE from 'three';
import { renderRatio } from './renderBudget.js';
import { createCameraFX } from './cameraFX.js';
import { createArenaEnvironment } from './arenaEnvironment.js';

/**
 * Render trực tiếp vào canvas để tránh cấp phát nhiều framebuffer HDR toàn màn hình.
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
    antialias: width * height <= 1000000,
    powerPreference: 'default'
  });
  let quality='balanced';
  renderer.setDrawingBufferSize(width, height, renderRatio(width, height, window.devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.93;
  renderer.domElement.className = 'arena-canvas';
  containerEl.appendChild(renderer.domElement);

  // Ánh sáng Cyber Neon tách khối sắc nét (Key + Cyan player rim + Red boss rim)
  scene.add(new THREE.AmbientLight(0x5271a8, 0.48));

  const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.42);
  keyLight.position.set(4, 12, 9);
  scene.add(keyLight);

  const playerLight = new THREE.PointLight(0x22d3ee, 28, 24);
  playerLight.position.set(-2.5, 3.6, 3.2);
  scene.add(playerLight);

  const bossLight = new THREE.PointLight(0xf43f5e, 38, 30);
  bossLight.position.set(0.8, 5.8, -5.2);
  scene.add(bossLight);

  const environment = createArenaEnvironment(scene);

  function resize() {
    const w = Math.max(containerEl.clientWidth, 1);
    const h = Math.max(containerEl.clientHeight, 1);
    cameraFX.resize(w,h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, renderRatio(w,h,window.devicePixelRatio,quality==='eco',quality==='high'));
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(containerEl);

  return {
    scene,
    camera,
    cameraFX,
    environment,
    setQuality(next) {
      if(next===quality) return;
      quality=next;
      environment.reduceQuality(next==='eco');
      resize();
    },
    update(dt) {
      environment.update(dt);
      cameraFX.update(dt);
    },
    render() {
      renderer.render(scene, camera);
    },
    dispose() {
      resizeObserver.disconnect();
      renderer.dispose();
    }
  };
}
