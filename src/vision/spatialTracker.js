import { readArmPose } from './armPose.js';

const clamp = (v,min,max) => Math.max(min,Math.min(max,v));

// The V acts like a floating stick. Horizontal space is half a camera frame.
// Scale vertical travel to match physical displacement on a 4:3 feed.
export function createSpatialTracker() {
  let origin, since, x, z, ready, centeredAt;
  function reset() {
    origin = null;
    since = centeredAt = 0;
    x = z = 0;
    ready = true;
  }
  reset();

  function update(landmarks, hand, state, now, dt) {
    const arms = readArmPose(landmarks);
    const palm = hand?.[9];
    if (!palm || state !== 'VICTORY') {
      reset();
      return { arms, dash:false, move:null };
    }
    if (!origin) {
      origin = {x:palm.x,y:palm.y};
      since = now;
    }
    const dx = (origin.x-palm.x)/.135;
    const dz = (palm.y-origin.y)/.18;
    const length = Math.hypot(dx,dz);
    const usable = now-since >= 55;
    const dash = usable && ready && now-since <= 185 && length >= 1.08;
    if (length < .29) {
      centeredAt ||= now;
      if (now-centeredAt >= 100) {
        ready = true;
        since = now-55;
      }
    } else {
      centeredAt = 0;
      if (dash || now-since > 185) ready = false;
    }
    const gain = usable ? clamp((length-.26)/.65,0,1)/Math.max(.001,length) : 0;
    const smoothing = dash || !gain ? 1 : 1-Math.exp(-dt*24);
    x += (dx*gain-x)*smoothing;
    z += (dz*gain-z)*smoothing;
    return {
      arms, dash, origin,
      move: gain ? {x,z} : null
    };
  }
  return {reset,update};
}
