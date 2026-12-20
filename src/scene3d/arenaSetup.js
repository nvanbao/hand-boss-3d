import * as THREE from 'three';

/**
 * Khung Canvas 3D tạm cho Milestone 1 (kiểm chứng render 60 FPS & resize thích ứng).
 * Chưa tích hợp Boss, Người que hay hiệu ứng chiến đấu.
 */
export function createArenaSetup(containerEl) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.FogExp2(0x05070f, 0.065);

  const width = Math.max(containerEl.clientWidth, 1);
  const height = Math.max(containerEl.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
  camera.position.set(0, 3.2, 7.5);
  camera.lookAt(0, 1.0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.domElement.className = 'arena-canvas';
  containerEl.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0x88b4ff, 0.45);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0x22d3ee, 18, 25);
  keyLight.position.set(0, 4.5, 3.5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xe879f9, 12, 22);
  rimLight.position.set(-4, 2.5, -3);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(28, 28, 0x22d3ee, 0x162447);
  grid.position.y = 0;
  scene.add(grid);

  const coreGeo = new THREE.OctahedronGeometry(1.1, 0);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.78
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.position.set(0, 1.55, 0);
  scene.add(coreMesh);

  const ringGeo = new THREE.TorusGeometry(1.65, 0.025, 8, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    transparent: true,
    opacity: 0.65
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(0, 1.55, 0);
  scene.add(ringMesh);

  let elapsed = 0;

  function resize() {
    const w = Math.max(containerEl.clientWidth, 1);
    const h = Math.max(containerEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(containerEl);

  return {
    update(dt, activeGesture) {
      elapsed += dt;
      coreMesh.rotation.y += dt * 0.75;
      coreMesh.rotation.x += dt * 0.35;
      coreMesh.position.y = 1.55 + Math.sin(elapsed * 2.2) * 0.12;

      ringMesh.rotation.z -= dt * 0.5;
      ringMesh.position.y = coreMesh.position.y;

      if (activeGesture === 'DOUBLE_PINCH') {
        coreMat.color.setHex(0x22d3ee);
      } else if (activeGesture === 'DOUBLE_FIST') {
        coreMat.color.setHex(0xfbbf24);
      } else if (activeGesture === 'DOUBLE_OPEN_PALM') {
        coreMat.color.setHex(0xe879f9);
      } else {
        coreMat.color.setHex(0x38bdf8);
      }

      renderer.render(scene, camera);
    },
    dispose() {
      resizeObserver.disconnect();
      renderer.dispose();
    }
  };
}
