import { readArmPose } from './armPose.js';
import { createPalmAnchor, joystick, palmCenter } from './palmCenter.js';

const clamp = (v,min,max) => Math.max(min,Math.min(max,v));

// Anchor the joystick once per camera session. Releasing the V only brakes.
export function createSpatialTracker() {
  const anchor = createPalmAnchor();
  let x, z, ready, centeredAt, started, lastV;
  function brake() {
    x = z = 0;
    lastV = started = centeredAt = null;
    ready = false;
  }
  function reset(keepCenter = false) {
    if (!keepCenter) anchor.reset();
    brake();
  }
  reset();

  function update(landmarks, hand, state, now, dt) {
    const arms = readArmPose(landmarks);
    const palm = palmCenter(hand);
    const origin = anchor.sample(palm,now);
    if (!origin) {
      brake();
      return { arms, palm, origin:null, dash:false, move:null };
    }
    // Tolerate a short uncertain frame, but stop immediately on a closed hand.
    if (state === 'VICTORY') lastV = now;
    if (!palm || lastV === null || now-lastV > 90 || state === 'FIST' || state === 'OPEN_PALM') {
      brake();
      return { arms, palm, origin, dash:false, move:null };
    }
    const dx = (origin.x-palm.x)/joystick.x;
    const dz = (palm.y-origin.y)/joystick.y;
    const length = Math.hypot(dx,dz);
    if (started === null) {
      started = now;
      ready = length < .34;
    }
    if (length < .34) {
      centeredAt ??= now;
      if (now-centeredAt >= 70) ready = true;
    } else centeredAt = null;
    // Flicks must depart from rest. Returning to an offset V cannot cause a dash.
    const dash = ready && now-started <= 180 && length >= 1.14;
    if (dash || (length >= .34 && now-started > 180)) ready = false;
    if (ready && length < .34) started = now;
    const gain = clamp((length-joystick.deadZone)/.65,0,1)/Math.max(.001,length);
    const smoothing = dash || !gain ? 1 : 1-Math.exp(-dt*26);
    x += (dx*gain-x)*smoothing;
    z += (dz*gain-z)*smoothing;
    return { arms, palm, dash, origin, move:gain ? {x,z} : null };
  }
  return {reset,update};
}
