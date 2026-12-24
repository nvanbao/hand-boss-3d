export const ARENA = { left: -3.6, right: 3.6, front: -.6, back: 3.45 };
export const DASH_COOLDOWN = 1.6;
const DASH_TIME = .18;
const DASH_DISTANCE = 2.3;
const STEP_SPEED = 3.7;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

// A resting pair of hands should not slowly drift around the arena.
function axis(n) {
  return Math.sign(n) * clamp((Math.abs(n) - .23) / .48, 0, 1);
}

export function createPlayerMovement(spawn) {
  const { x: startX, z: startZ } = spawn;
  const pose = {};
  let dashLeft, dashX, dashZ, safeLeft, armed;

  function stop() {
    dashLeft = safeLeft = dashX = dashZ = 0;
    pose.vx = pose.vz = 0;
    pose.dashing = pose.invulnerable = pose.started = false;
  }

  function reset() {
    stop();
    pose.x = startX;
    pose.z = startZ;
    pose.cooldown = 0;
    armed = true;
    return pose;
  }
  reset();

  function update(dt, spatial = {}) {
    const hands = !!spatial.arms;
    const tilt = hands ? spatial.x : 0;
    const manual = spatial.move;
    let x = manual ? manual.x : axis(tilt);
    let z = manual ? manual.z : axis(hands ? spatial.y : 0);
    const length = Math.hypot(x,z);
    x /= Math.max(length,1);
    z /= Math.max(length,1);
    if (Math.abs(tilt) < .32) armed = true;
    const flick = !manual && armed && Math.abs(tilt) > .72;
    if (flick) armed = false;

    pose.cooldown = Math.max(0, pose.cooldown-dt);
    safeLeft = Math.max(0, safeLeft-dt);
    pose.started = Boolean((spatial.dash || flick) && pose.cooldown === 0);
    if (pose.started) {
      // With no directional input, evade sideways towards open space.
      const magnitude = Math.hypot(x,z);
      dashX = magnitude ? x/magnitude : (pose.x > 0 ? -1 : 1);
      dashZ = magnitude ? z/magnitude : 0;
      dashLeft = DASH_TIME;
      safeLeft = .25;
      pose.cooldown = DASH_COOLDOWN;
    }
    const burst = Math.min(dt, dashLeft);
    dashLeft -= burst;
    const distance = burst * DASH_DISTANCE / DASH_TIME;
    const step = (dt-burst) * STEP_SPEED;
    const nextX = clamp(pose.x+x*step+dashX*distance, ARENA.left, ARENA.right);
    const nextZ = clamp(pose.z+z*step+dashZ*distance, ARENA.front, ARENA.back);
    pose.vx = (nextX-pose.x)/Math.max(dt,.001);
    pose.vz = (nextZ-pose.z)/Math.max(dt,.001);
    pose.x = nextX;
    pose.z = nextZ;
    pose.dashing = burst > 0;
    pose.invulnerable = safeLeft > 0;
    return pose;
  }

  return { pose, reset, stop, update };
}
