import * as THREE from 'three';
import { createSpiritFraming } from './spiritFraming.js';
import { exhibitionFrame } from './exhibitionFraming.js';
import { bloodFraming } from './bloodFraming.js';
import { flameFraming } from './flameFraming.js';
import { ARENA } from '../core/playerMovement.js';

/**
 * Điều khiển Camera Dynamic 3rd-Person, Camera Shake 3D, Hit-stop (~40ms)
 * và chiếu tọa độ 3D sang % màn hình cho Floating Damage.
 */
export function createCameraFX(camera) {
  let mode = 'INTRO';
  let elapsed = 0;
  let calm = false;
  let shakeIntensity = 0;
  let shakeDuration = 0;
  let shakeTimer = 0;
  let hitStopRemaining = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let model = null;
  let detail = null;
  let exhibition = false;
  let previewAction = 0;
  let lastViewKey = '';
  let finisherTimer = 0;
  let finisherDuration = 0;
  let finisherStartAngle = 0;
  let finisherStartRadius = 11.2;
  let finisherStartY = 4.2;
  const baseFov = camera.fov || 50;
  const baseNear = camera.near;
  const finisherCenter = new THREE.Vector3(0.35, 2.2, -4.5);
  const spiritView=createSpiritFraming(camera);

  const targetPos = new THREE.Vector3(0, 4.1, 10.6);
  const targetLook = new THREE.Vector3(0.2, 2.3, -4.6);
  const currentLook = targetLook.clone();
  const shakeOffset = new THREE.Vector3();

  camera.position.copy(targetPos);
  camera.lookAt(currentLook);

  function clearOffset() {
    camera.near = baseNear;
    if (camera.view?.enabled) camera.clearViewOffset();
    lastViewKey = '';
  }

  return {
    resize:spiritView.resize,
    frameSpirit:spiritView.follow,
    clearSpirit:spiritView.clear,
    get calm(){return calm;},
    setPreviewAction(amount){ previewAction=amount; },
    focusModel(group, anchor = null, centered = false) {
      exhibition = centered && !!group;
      model = group;
      detail = anchor;
      if (!group) clearOffset();
    },
    setMode(nextMode) {
      mode = nextMode;
      if(['INTRO','RESULT','CLASH'].includes(mode)) {
        spiritView.clear();
        if (mode !== 'RESULT') {
          finisherTimer = 0;
          if (Math.abs(camera.fov - baseFov) > 0.05) {
            camera.fov = baseFov;
            camera.updateProjectionMatrix();
          }
        }
      }
      if (nextMode !== 'INTRO') clearOffset();
    },
    setCalm(on) {
      calm=on;
      if(calm){
        shakeIntensity=shakeDuration=shakeTimer=finisherTimer=0;
        camera.fov=baseFov;
        camera.updateProjectionMatrix();
      }
    },
    triggerFinisher(duration = 2.35, center = null) {
      if(calm) return;
      finisherDuration = Math.max(0.6, duration);
      finisherTimer = finisherDuration;
      if (center) finisherCenter.copy(center);
      // Capture exact live camera polar coordinates so the orbit begins with ZERO snap/jump!
      const dx = camera.position.x - finisherCenter.x;
      const dz = camera.position.z - finisherCenter.z;
      finisherStartAngle = Math.atan2(dx, dz);
      finisherStartRadius = THREE.MathUtils.clamp(Math.hypot(dx, dz), 7.8, 15.5);
      finisherStartY = THREE.MathUtils.clamp(camera.position.y, 2.4, 8.2);
      clearOffset();
    },
    setParallax(nx = 0, ny = 0) {
      parallaxX = Math.max(-1, Math.min(1, nx));
      parallaxY = Math.max(-1, Math.min(1, ny));
    },
    triggerShake(intensity = 0.24, duration = 0.2) {
      if(calm) return;
      shakeIntensity = Math.max(shakeIntensity, Math.min(0.85, intensity));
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
      if (!worldVec) return { xPct: 50, yPct: 50, visible: false };
      const projected = worldVec.clone().project(camera);
      const visible = Number.isFinite(projected.x) && Number.isFinite(projected.y) &&
        projected.z >= -1 && projected.z <= 1;
      return {
        xPct: THREE.MathUtils.clamp((projected.x * 0.5 + 0.5) * 100, -15, 115),
        yPct: THREE.MathUtils.clamp((-projected.y * 0.5 + 0.5) * 100, -15, 115),
        visible
      };
    },
    update(dt) {
      const safeDt = Math.max(0, dt);
      elapsed += safeDt;
      const aspect = Math.max(0.35, camera.aspect || 1);

      if (model && mode === 'INTRO') {
        // Shift projection cleanly without tilting the lens away from the face/crown.
        const portrait = aspect <= 1;
        const scale = Math.max(0.01, model.scale.y);
        const spirit = model.userData.spirit;
        const wingspan = spirit === 'hawk' ? 11.8 : 8.4;
        const dragon=model.userData.dragon;
        const bossWide=model.userData.celestial;
        // A wingtip swings towards the lens on side views. Leave extra
        // perspective clearance there while keeping the frontal pose large.
        const sideView = dragon ? Math.sin(model.rotation.y)**2 : 0;
        const customFrame = !exhibition && !detail && (
          flameFraming(model,aspect,previewAction) ?? bloodFraming(model,aspect,previewAction)
        );
        const framing=exhibition ? exhibitionFrame(model,!!detail,aspect) : customFrame;
        let height = framing
          ? framing.height
          : detail
          ? Math.max(portrait ? 4.2 : 2.8, (portrait ? 2.95 : 5.1) / aspect)
          : spirit
          ? Math.max(portrait ? 11.4 : 8.5, wingspan * (portrait ? 1.18 : 1.78) / aspect)
          : dragon
          ? Math.max(portrait ? 11.96 : 7.46 + sideView*2.35, (portrait ? 9.87 : 16.44) / aspect)
          : bossWide
          ? (portrait ? Math.max(9.2, 6.2 / aspect) : Math.max(6.4, 10.6 / aspect))
          : (portrait ? Math.max(6.2, (model.userData.hero==='fox' ? 4.58 : 3.8) / aspect) :
            Math.max(4.15, 5.65 / aspect));
        if(!detail && !exhibition && model.userData.boss==='oni') height*=1.11;
        if(!detail && !exhibition && model.userData.arrivalZoom){
          height*=1+model.userData.arrivalZoom;
        }
        const action = !customFrame && !exhibition && !detail && !calm ? previewAction : 0;
        const actionFrame=action>0 && exhibitionFrame(model,false,
          aspect/(portrait ? 1 : 1.76),portrait ? 1.57 : 1.06);
        if(actionFrame){
          height=THREE.MathUtils.lerp(height,Math.max(height,actionFrame.height),action);
        }
        const centerX = customFrame ? customFrame.centerX : exhibition || portrait ? 0.5 : dragon && !detail ? .682 : .694;
        // A longer lens keeps the near wing and the glaive from ballooning
        // when the model is turned. The offset is cleared on entering battle.
        const lens = customFrame ? customFrame.lens : 1;
        const centerY = exhibition ? .465 : portrait ? 0.319 : 0.458;
        if (detail) {
          detail.getWorldPosition(targetLook);
          targetLook.y += scale * (exhibition && !dragon ? .055 : .1);
        } else {
          targetLook.copy(model.position);
          const center=framing ? framing.center : spirit ? (spirit === 'hawk' ? 2.55 : 2.15) :
            dragon ? 2.565 : bossWide ? 1.62 : 1.35;
          targetLook.y += scale * (actionFrame ? THREE.MathUtils.lerp(center,actionFrame.center,action) : center);
        }
        camera.position.copy(targetLook);
        const distance = lens * scale * height / (2 * Math.tan(camera.fov * Math.PI / 360));
        camera.position.z += distance;
        camera.position.y += scale * (detail ? .15 : dragon ? .51 : .32);
        currentLook.copy(targetLook);
        camera.lookAt(currentLook);
        // Keep foreground rocks and ice spires out of the longer portrait shot.
        // Quantize to avoid updating the projection on every small change in yaw.
        camera.near = customFrame ? Math.max(baseNear,Math.floor(distance-5*scale)) : baseNear;
        const viewKey = `${aspect.toFixed(3)}:${centerX}:${centerY}:${lens}:${camera.near}`;
        if (lastViewKey !== viewKey) {
          camera.setViewOffset(aspect*lens, lens, aspect * (lens*.5 - centerX), lens*.5 - centerY, aspect, 1);
          lastViewKey = viewKey;
        }
        return;
      }

      // Guarantee no stale INTRO projection offset survives into battle/hunt/clash.
      clearOffset();

      if (finisherTimer > 0) {
        finisherTimer = Math.max(0, finisherTimer - safeDt);
        const u = 1 - finisherTimer / Math.max(0.01, finisherDuration);
        // Smooth S-curve easeInOutCubic sweeping a majestic ~275 deg heroic orbit around the Boss!
        const easedOrbit = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const sweepAngle = Math.PI * 1.52;
        const angle = finisherStartAngle + easedOrbit * sweepAngle;

        // Smooth dolly-in during impact & showcase, then graceful dramatic pull-back on supernova!
        const zoomBell = Math.sin(u * Math.PI);
        const targetRadius = THREE.MathUtils.lerp(
          finisherStartRadius,
          Math.max(8.4, 9.6 / Math.min(1, aspect)),
          THREE.MathUtils.smoothstep(u, 0, 0.28)
        ) - zoomBell * 1.45 + THREE.MathUtils.smoothstep(u, 0.72, 1.0) * 2.1;

        const heroicY = finisherCenter.y + 0.55 + Math.sin(u * Math.PI) * 1.95 - (1 - u) * 0.35;
        const camY = THREE.MathUtils.lerp(finisherStartY, Math.max(2.1, heroicY), THREE.MathUtils.smoothstep(u, 0, 0.35));

        targetPos.set(
          finisherCenter.x + Math.sin(angle) * targetRadius,
          camY,
          finisherCenter.z + Math.cos(angle) * targetRadius
        );
        targetLook.set(
          finisherCenter.x,
          finisherCenter.y + 0.18 + Math.sin(u * Math.PI) * 0.25,
          finisherCenter.z
        );

        // Frame-rate-independent butter-smooth exponential damping + subtle dynamic cinema FOV zoom.
        const posAlpha = 1 - Math.exp(-9.5 * safeDt);
        const lookAlpha = 1 - Math.exp(-12.5 * safeDt);
        camera.position.lerp(targetPos, posAlpha);
        currentLook.lerp(targetLook, lookAlpha);

        const desiredFov = baseFov - zoomBell * 7.5 + THREE.MathUtils.smoothstep(u, 0.76, 1.0) * 2.5;
        if (Math.abs(camera.fov - desiredFov) > 0.04) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, 1 - Math.exp(-8 * safeDt));
          camera.updateProjectionMatrix();
        }

        // Smooth harmonic shake integrated cleanly during finisher beats (never fighting the orbit).
        shakeOffset.set(0, 0, 0);
        if (shakeTimer > 0) {
          shakeTimer = Math.max(0, shakeTimer - safeDt);
          const falloff = shakeDuration > 0 ? Math.pow(shakeTimer / shakeDuration, 1.6) : 0;
          const mag = shakeIntensity * falloff * 0.65;
          shakeOffset.set(
            Math.sin(elapsed * 52) * mag,
            Math.cos(elapsed * 45) * mag * 0.8,
            0
          );
        }

        camera.lookAt(
          currentLook.x + shakeOffset.x,
          currentLook.y + shakeOffset.y,
          currentLook.z
        );

        if (finisherTimer === 0 && Math.abs(camera.fov - baseFov) > 0.05) {
          camera.fov = baseFov;
          camera.updateProjectionMatrix();
        }
        return;
      }

      if (Math.abs(camera.fov - baseFov) > 0.06) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, baseFov, 1 - Math.exp(-7 * safeDt));
        camera.updateProjectionMatrix();
      }

      if (mode === 'INTRO') {
        targetPos.set(
          Math.sin(elapsed * 0.25) * 4.8,
          4.15 + Math.sin(elapsed * 0.5) * 0.22,
          10.6
        );
        targetLook.set(0.2, 2.4, -4.6);
      } else if (mode === 'HUNT') {
        const back = Math.max(11.8, 13.6 / aspect);
        const x = parallaxX * 2.4, z = parallaxY * 3.2;
        targetPos.set(x, back * 0.62, back + z);
        targetLook.set(x, 0.6, z);
      } else if (mode === 'CLASH') {
        const dx = parallaxX * ARENA.radius - 0.35, dz = parallaxY * ARENA.radius + 5;
        const length = Math.max(0.25, Math.hypot(dx, dz));
        const arm = Math.max(11.5, (length + 2.9) * 1.32 / aspect);
        targetLook.set(0.35 + dx * 0.5, 2.55, -5 + dz * 0.5);
        targetPos.set(targetLook.x + arm * dz / length, 3.8, targetLook.z - arm * dx / length);
      } else if (mode === 'ULTIMATE') {
        targetPos.set(parallaxX * 4 - 1.15, 6, Math.max(13, 13 / aspect) + parallaxY * 2.4);
        targetLook.set(parallaxX * 2, 1.4, -1.4 + parallaxY * 1.8);
      } else if (mode === 'RESULT') {
        targetPos.set(-3.8, 3.8, 9.2);
        targetLook.set(0.2, 2.0, -2.8);
      } else {
        const width = THREE.MathUtils.smoothstep(aspect, 0.58, 1.72);
        targetPos.set(
          width * 1.35 + parallaxX * 4.1,
          (6.1 - width * 0.5),
          Math.max(14 - width, 13.6 / aspect) + parallaxY * 2.4
        );
        targetLook.set(parallaxX * 2, 1.25 + width * 0.38, -1.2 + parallaxY * 1.8);
      }

      spiritView.frame(targetPos,targetLook,mode);

      // Frame-rate-independent exponential damping eliminates stutter on FPS dips.
      const smoothSpeed = mode === 'BATTLE' ? 8.5 : 5.2;
      const alpha = 1 - Math.exp(-smoothSpeed * safeDt);
      camera.position.lerp(targetPos, alpha);
      camera.position.y = Math.max(1.55, camera.position.y);
      currentLook.lerp(targetLook, alpha);

      // Smooth harmonic sinusoidal shake (no harsh random frame strobe).
      shakeOffset.set(0, 0, 0);
      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - safeDt);
        const falloff = shakeDuration > 0 ? Math.pow(shakeTimer / shakeDuration, 1.5) : 0;
        const mag = shakeIntensity * falloff;
        shakeOffset.set(
          Math.sin(elapsed * 58) * mag,
          Math.cos(elapsed * 49) * mag * 0.85,
          Math.sin(elapsed * 37) * mag * 0.4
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
