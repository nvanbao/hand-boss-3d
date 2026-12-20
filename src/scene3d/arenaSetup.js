import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/**
 * Thiết lập sàn đấu Cyber 3D với UnrealBloomPass, Camera động, Shake và Hit-stop.
 */
export function createArenaSetup(containerEl) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040711);
  scene.fog = new THREE.FogExp2(0x040711, 0.042);

  const width = Math.max(containerEl.clientWidth, 1);
  const height = Math.max(containerEl.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
  camera.position.set(0, 4.2, 11.2);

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

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.72,
    0.45,
    0.22
  );
  composer.addPass(bloomPass);

  // Ánh sáng Neon Cyber
  scene.add(new THREE.AmbientLight(0x6b9cff, 0.45));

  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.1);
  keyLight.position.set(5, 11, 8);
  scene.add(keyLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 28, 28);
  cyanLight.position.set(-4.5, 4.2, 3.5);
  scene.add(cyanLight);

  const magentaLight = new THREE.PointLight(0xe879f9, 32, 32);
  magentaLight.position.set(4.5, 5.2, -5.5);
  scene.add(magentaLight);

  // Sàn đấu Cyber
  const floorGeo = new THREE.CircleGeometry(14, 48);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x070d1e,
    roughness: 0.72,
    metalness: 0.35
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  const grid = new THREE.GridHelper(28, 28, 0x22d3ee, 0x162447);
  scene.add(grid);

  // Vòng neon đồng tâm
  const outerRingGeo = new THREE.RingGeometry(8.6, 8.85, 64);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.65
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.01;
  scene.add(outerRing);

  const innerRingGeo = new THREE.RingGeometry(5.2, 5.34, 64);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.45
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.01;
  scene.add(innerRing);

  // 6 trụ neon quanh sàn đấu
  const pillarGeo = new THREE.BoxGeometry(0.32, 6.2, 0.32);
  const pillars = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const isAlt = i % 2 === 0;
    const pillarMat = new THREE.MeshBasicMaterial({
      color: isAlt ? 0x22d3ee : 0xe879f9,
      transparent: true,
      opacity: 0.55
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(Math.cos(angle) * 10.6, 3.1, Math.sin(angle) * 10.6);
    scene.add(pillar);
    pillars.push(pillar);
  }

  let cameraMode = 'INTRO';
  let elapsed = 0;
  let shakeIntensity = 0;
  let shakeTimer = 0;
  let shakeDuration = 0;
  let hitStopRemaining = 0;

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3(0, 1.8, -1.5);
  const shakeOffset = new THREE.Vector3();

  function resize() {
    const w = Math.max(containerEl.clientWidth, 1);
    const h = Math.max(containerEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.resolution.set(w, h);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(containerEl);

  return {
    scene,
    camera,
    setCameraMode(mode) {
      cameraMode = mode;
    },
    triggerShake(intensity = 0.25, duration = 0.22) {
      shakeIntensity = Math.max(shakeIntensity, intensity);
      shakeDuration = Math.max(shakeDuration, duration);
      shakeTimer = duration;
    },
    triggerHitStop(ms = 50) {
      hitStopRemaining = Math.max(hitStopRemaining, ms / 1000);
    },
    consumeHitStop(dt) {
      if (hitStopRemaining > 0) {
        hitStopRemaining = Math.max(0, hitStopRemaining - dt);
        return true;
      }
      return false;
    },
    projectToScreen(worldVec) {
      const projected = worldVec.clone().project(camera);
      const visible = projected.z >= -1 && projected.z <= 1;
      return {
        xPct: (projected.x * 0.5 + 0.5) * 100,
        yPct: (-projected.y * 0.5 + 0.5) * 100,
        visible
      };
    },
    update(dt) {
      elapsed += dt;

      if (cameraMode === 'INTRO') {
        targetPos.set(
          Math.sin(elapsed * 0.28) * 5.2,
          4.1 + Math.sin(elapsed * 0.5) * 0.25,
          10.8
        );
        targetLook.set(0, 1.9, -1.6);
      } else if (cameraMode === 'ULTIMATE') {
        targetPos.set(-3.2, 5.2, 12.6);
        targetLook.set(0, 2.0, -2.5);
      } else if (cameraMode === 'RESULT') {
        targetPos.set(
          Math.sin(elapsed * 0.35) * 4.0,
          3.4,
          9.4
        );
        targetLook.set(0, 1.6, -1.2);
      } else {
        // BATTLE: góc nhìn đối kháng rõ cả Người que & Boss
        targetPos.set(-2.9, 3.6, 8.8);
        targetLook.set(0.1, 1.85, -1.6);
      }

      const lerpAlpha = Math.min(1, dt * 3.8);
      camera.position.lerp(targetPos, lerpAlpha);
      currentLook.lerp(targetLook, lerpAlpha);

      shakeOffset.set(0, 0, 0);
      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - dt);
        const falloff = shakeDuration > 0 ? shakeTimer / shakeDuration : 0;
        const mag = shakeIntensity * falloff;
        shakeOffset.set(
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * mag
        );
        if (shakeTimer === 0) {
          shakeIntensity = 0;
          shakeDuration = 0;
        }
      }

      camera.lookAt(
        currentLook.x + shakeOffset.x,
        currentLook.y + shakeOffset.y,
        currentLook.z + shakeOffset.z
      );

      outerRing.rotation.z += dt * 0.08;
      innerRing.rotation.z -= dt * 0.14;
      for (let i = 0; i < pillars.length; i += 1) {
        pillars[i].material.opacity = 0.4 + Math.sin(elapsed * 2 + i) * 0.16;
      }

      composer.render();
    },
    dispose() {
      resizeObserver.disconnect();
      renderer.dispose();
    }
  };
}
