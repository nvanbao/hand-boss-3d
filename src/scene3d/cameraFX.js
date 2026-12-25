import * as THREE from 'three';
import { ARENA } from '../core/playerMovement.js';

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
        const spirit=model.userData.spirit;
        const wingspan=spirit==='hawk' ? 11.4 : 8.2;
        const height = spirit ? Math.max(portrait ? 11.2 : 8.2,wingspan*(portrait ? 1.18 : 1.78)/aspect)
          : model.userData.celestial
          ? (portrait ? Math.max(6.5,4.35/aspect) : Math.max(4.32,7.32/aspect))
          : (portrait ? Math.max(5.12,3.15/aspect) : Math.max(3.33,4.76/aspect));
        const centerX = portrait ? .5 : .694;
        const centerY = portrait ? .319 : .458;
        targetLook.copy(model.position);
        targetLook.y += scale * (spirit ? (spirit==='hawk' ? 2.55 : 2.15) : model.userData.celestial ? 1.72 : 1.315);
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
        // Follow the hero part way, keeping the wave and floor markings visible.
        const back = Math.max(11.8,13.6/camera.aspect);
        const x = parallaxX*2.4, z = parallaxY*3.2;
        targetPos.set(x,back*.62,back+z);
        targetLook.set(x,.6,z);
      } else if (mode === 'CLASH') {
        // Look across the beam at its midpoint, including when the player is at the rim.
        const dx = parallaxX*ARENA.radius-.35, dz = parallaxY*ARENA.radius+5;
        const length = Math.max(.01,Math.hypot(dx,dz));
        const arm = Math.max(11.5,(length+2.9)*1.32/camera.aspect);
        targetLook.set(.35+dx*.5,2.55,-5+dz*.5);
        targetPos.set(targetLook.x+arm*dz/length,3.8,targetLook.z-arm*dx/length);
      } else if (mode === 'ULTIMATE') {
        targetPos.set(parallaxX*4-1.15, 6, Math.max(13,13/camera.aspect)+parallaxY*2.4);
        targetLook.set(parallaxX*2, 1.32, -1.4+parallaxY*1.8);
      } else if (mode === 'RESULT') {
        targetPos.set(-3.8, 3.8, 9.2);
        targetLook.set(0.2, 2.0, -2.8);
      } else {
        // Keep the floor warnings and both combatants in view at the arena edges.
        const width = THREE.MathUtils.smoothstep(camera.aspect,.58,1.72);
        targetPos.set(width*1.35 + parallaxX*4.1, 6.1-width*.5,
          Math.max(14-width,13.6/camera.aspect)+parallaxY*2.4);
        targetLook.set(parallaxX*2, 1.25+width*.38, -1.2+parallaxY*1.8);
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
