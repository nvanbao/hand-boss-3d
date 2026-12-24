import * as THREE from 'three';

/**
 * Điều khiển Camera Dynamic 3rd-Person, Camera Shake 3D, Hit-stop (~40ms)
 * và chiếu tọa độ 3D sang % màn hình cho Floating Damage.
 */
export function createCameraFX(camera) {
  let mode = 'INTRO';
  let elapsed = 0;
  let shakeIntensity = 0;
  let shakeDuration = 0;
  let shakeTimer = 0;
  let hitStopRemaining = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let model = null;

  const targetPos = new THREE.Vector3(0, 4.1, 10.6);
  const targetLook = new THREE.Vector3(0.2, 2.3, -4.6);
  const currentLook = targetLook.clone();
  const shakeOffset = new THREE.Vector3();

  camera.position.copy(targetPos);
  camera.lookAt(currentLook);

  return {
    focusModel(group) {
      model = group;
      if (!group) camera.clearViewOffset();
    },
    setMode(nextMode) {
      mode = nextMode;
    },
    setParallax(nx = 0, ny = 0) {
      parallaxX = Math.max(-1, Math.min(1, nx));
      parallaxY = Math.max(-1, Math.min(1, ny));
    },
    triggerShake(intensity = 0.24, duration = 0.2) {
      shakeIntensity = Math.max(shakeIntensity, intensity);
      shakeDuration = Math.max(shakeDuration, duration);
      shakeTimer = Math.max(shakeTimer, duration);
    },
    triggerHitStop(ms = 40) {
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
      return {
        xPct: (projected.x * 0.5 + 0.5) * 100,
        yPct: (-projected.y * 0.5 + 0.5) * 100,
        visible: projected.z >= -1 && projected.z <= 1
      };
    },
    update(dt) {
      elapsed += dt;
      if (model && mode === 'INTRO') {
        // Shift the projection instead of tilting the lens away from the mask.
        const aspect = camera.aspect;
        const portrait = aspect <= 1;
        const scale = model.scale.y;
        const height = portrait ? Math.max(5.12, 3.15 / aspect) : Math.max(3.33, 4.76 / aspect);
        const centerX = portrait ? .5 : .694;
        const centerY = portrait ? .319 : .458;
        targetLook.copy(model.position);
        targetLook.y += scale * 1.315;
        camera.position.copy(targetLook);
        camera.position.z += scale * height / (2 * Math.tan(camera.fov * Math.PI/360));
        camera.position.y += scale * .314;
        currentLook.copy(targetLook);
        camera.lookAt(currentLook);
        if (!camera.view?.enabled || camera.view.fullWidth !== aspect) {
          camera.setViewOffset(aspect, 1, aspect*(.5-centerX), .5-centerY, aspect, 1);
        }
        return;
      }
      if (mode === 'INTRO') {
        targetPos.set(
          Math.sin(elapsed * 0.25) * 4.8,
          4.15 + Math.sin(elapsed * 0.5) * 0.22,
          10.6
        );
        targetLook.set(0.2, 2.4, -4.6);
      } else if (mode === 'HUNT') {
        // Show both ends of the patrol route, including on tall phones.
        const back = Math.max(10.3,10/camera.aspect);
        targetPos.set(0,back*.61,back+1.4);
        targetLook.set(0,.6,1.4);
      } else if (mode === 'CLASH') {
        // Góc quay ngang điện ảnh cho màn Đọ Chưởng Kamehameha
        targetPos.set(Math.max(11.3, 11.7/camera.aspect), 3.0, -1.0);
        targetLook.set(-0.3, 2.55, camera.aspect > 1 ? -2.65 : -1.3);
      } else if (mode === 'ULTIMATE') {
        targetPos.set(parallaxX*4-1.15, 5.1, 11.6);
        targetLook.set(parallaxX*.94, 1.32, -2.2);
      } else if (mode === 'RESULT') {
        targetPos.set(-3.8, 3.8, 9.2);
        targetLook.set(0.2, 2.0, -2.8);
      } else {
        // Keep the floor warnings and both combatants in view at the arena edges.
        const width = THREE.MathUtils.smoothstep(camera.aspect,.58,1.72);
        targetPos.set(width*1.65 + parallaxX*4.1, 5.1-width*.5, 14.3-width*2.1+parallaxY*.65);
        targetLook.set(-.2 + parallaxX*1.15, 1.02+width*.72, -1.1-width*.7);
      }

      const alpha = Math.min(1, dt * (mode === 'BATTLE' ? 8 : 4.2));
      camera.position.lerp(targetPos, alpha);
      currentLook.lerp(targetLook, alpha);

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
    }
  };
}
