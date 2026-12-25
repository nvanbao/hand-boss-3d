// Match the gold tick marks on the valley floor. Keep clear of the boss at z=-5.
export const ARENA = { radius: 6.3, bossFront: -2.65 };
export const DASH_COOLDOWN = 1.6;
const DASH_TIME = 0.18;
const DASH_DISTANCE = 2.3;
const STEP_SPEED = 3.7;
const ACCEL_RATE = 22;
const DECEL_RATE = 16;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

export function createPlayerMovement(spawn) {
  const { x: startX, z: startZ } = spawn;
  const pose = {};
  let dashLeft, dashX, dashZ, safeLeft;
  let velX = 0, velZ = 0;

  function stop() {
    dashLeft = safeLeft = dashX = dashZ = 0;
    velX = velZ = 0;
    pose.vx = pose.vz = 0;
    pose.dashing = pose.invulnerable = pose.started = false;
  }

  function reset() {
    stop();
    pose.x = startX;
    pose.z = startZ;
    pose.cooldown = 0;
    return pose;
  }
  reset();

  function update(dt, spatial = {}, hunting = false, terrain = null) {
    let x = spatial.move?.x || 0;
    let z = spatial.move?.z || 0;
    const length = Math.hypot(x, z);
    x /= Math.max(length, 1);
    z /= Math.max(length, 1);

    pose.cooldown = Math.max(0, pose.cooldown - dt);
    safeLeft = Math.max(0, safeLeft - dt);
    pose.started = Boolean(spatial.dash && pose.cooldown === 0);
    if (pose.started) {
      // With no directional input, evade sideways towards open space.
      const magnitude = Math.hypot(x, z);
      dashX = magnitude ? x / magnitude : (pose.x > 0 ? -1 : 1);
      dashZ = magnitude ? z / magnitude : 0;
      dashLeft = DASH_TIME;
      safeLeft = 0.25;
      pose.cooldown = DASH_COOLDOWN;
    }

    const burst = Math.min(dt, dashLeft);
    dashLeft -= burst;
    const distance = burst * DASH_DISTANCE / DASH_TIME;

    // Smooth acceleration/deceleration for normal movement so turns & stops never snap.
    const speed=STEP_SPEED*(terrain?.slow ?? 1);
    const targetVx = x*speed+(terrain?.pullX || 0);
    const targetVz = z*speed+(terrain?.pullZ || 0);
    const hasInput = Math.hypot(x, z) > 0.001;
    const rate=terrain?.ice ? (hasInput ? 6.1 : 2.1) : (hasInput ? ACCEL_RATE : DECEL_RATE);
    const blend = 1 - Math.exp(-dt*rate);
    velX += (targetVx - velX) * blend;
    velZ += (targetVz - velZ) * blend;
    if (!hasInput && Math.hypot(velX, velZ) < 0.04) velX = velZ = 0;

    if(terrain?.frozen && !pose.started) velX=velZ=0;
    const walkDt = dt - burst;
    const radius = ARENA.radius;
    const x1 = pose.x + velX * walkDt + dashX * distance;
    const z1 = clamp(
      pose.z + velZ * walkDt + dashZ * distance,
      hunting ? -radius : ARENA.bossFront,
      radius
    );
    const scale = radius / Math.max(radius, Math.hypot(x1, z1));
    const nextX = x1 * scale;
    const nextZ = z1 * scale;
    pose.vx = (nextX - pose.x) / Math.max(dt, 0.001);
    pose.vz = (nextZ - pose.z) / Math.max(dt, 0.001);
    pose.x = nextX;
    pose.z = nextZ;
    pose.dashing = burst > 0;
    pose.invulnerable = safeLeft > 0;
    return pose;
  }

  return { pose, reset, stop, update };
}
