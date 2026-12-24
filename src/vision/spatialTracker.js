import { readArmPose } from './armPose.js';

function axis(value) {
  return Math.sign(value)*Math.min(1, Math.max(0,(Math.abs(value)-.21)/.42));
}

// Mirrored half-frame joystick. The V must be released before the next dash.
export function createSpatialTracker() {
  let since, released, armed, x, z, previous;
  function reset() {
    since = released = null;
    armed = true;
    previous = '';
    x = z = 0;
  }
  reset();
  return {
    reset,
    update(landmarks, hand, state, swapped, now, dt) {
      const pose = state === 'VICTORY' ? 'dash' :
        state === 'OPEN_PALM' || state === 'POINT' ? 'walk' : '';
      const palm = hand?.[9];
      let dash = false;
      if (pose !== 'dash') {
        released ??= now;
        if (now-released >= 150) armed = true;
      } else released = null;
      if (pose !== previous) {
        previous = pose;
        since = now;
      }
      if (palm) {
        const smoothing = since === now ? 1 : 1-Math.exp(-dt*15);
        x += (((swapped ? .25 : .75)-palm.x)*3.8-x)*smoothing;
        z += ((palm.y-.5)*2-z)*smoothing;
        if (pose === 'dash' && armed && now-since >= 75) {
          dash = true;
          armed = false;
        }
      }
      const walk = pose === 'walk' && now-since >= 65;
      return {
        arms: readArmPose(landmarks), dash,
        move: walk || dash ? { x:axis(x), z:axis(z) } : null
      };
    }
  };
}
