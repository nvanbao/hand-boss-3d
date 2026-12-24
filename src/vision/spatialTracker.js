import { readArmPose } from './armPose.js';
import { createPalmAnchor, joystick, joystickRadii, palmCenter } from './palmCenter.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const DROP_GRACE_MS = 200;
const DASH_RETURN_ZONE = 0.36;
const DASH_WINDOW_MS = 260;
const DASH_TRIGGER = 1.02;

// Anchor the joystick once per camera session.
// Any open/relaxed palm moves smoothly relative to the anchor; FIST brakes immediately.
export function createSpatialTracker() {
  const anchor = createPalmAnchor();
  let x = 0, z = 0;
  let smoothPalm = null;
  let moving = false;
  let ready = false;
  let centeredAt = null;
  let started = null;
  let lastSeenAt = null;

  function brake() {
    x = z = 0;
    moving = false;
    smoothPalm = null;
    lastSeenAt = started = centeredAt = null;
    ready = false;
  }

  function reset(keepCenter = false) {
    if (!keepCenter) anchor.reset();
    brake();
  }

  reset();

  function update(landmarks, hand, state, now, dt = 0.016) {
    const safeDt = clamp(dt || 0.016, 0.001, 0.1);
    const arms = readArmPose(landmarks);
    const rawPalm = palmCenter(hand);
    const origin = anchor.sample(rawPalm, now);

    if (!origin) {
      brake();
      return { arms, palm: rawPalm, origin: null, dash: false, move: null };
    }

    // Immediate brake when the player deliberately closes the steering hand.
    if (state === 'FIST') {
      brake();
      return { arms, palm: rawPalm, origin, dash: false, move: null };
    }

    // Brief dropout grace so a single lost camera frame doesn't slam the brakes.
    if (!rawPalm) {
      if (lastSeenAt !== null && now - lastSeenAt <= DROP_GRACE_MS && moving) {
        return { arms, palm: smoothPalm, origin, dash: false, move: { x, z } };
      }
      brake();
      return { arms, palm: null, origin, dash: false, move: null };
    }

    lastSeenAt = now;

    // Light EMA smoothing on the palm center to suppress camera micro-jitter.
    if (!smoothPalm) {
      smoothPalm = { ...rawPalm };
    } else {
      const palmAlpha = 1 - Math.exp(-safeDt * 22);
      smoothPalm.x += (rawPalm.x - smoothPalm.x) * palmAlpha;
      smoothPalm.y += (rawPalm.y - smoothPalm.y) * palmAlpha;
    }

    const radii = joystickRadii(hand);
    const dx = (origin.x - smoothPalm.x) / radii.x;
    const dz = (smoothPalm.y - origin.y) / radii.y;
    const length = Math.hypot(dx, dz);

    if (started === null) {
      started = now;
      ready = length < DASH_RETURN_ZONE;
    }
    if (length < DASH_RETURN_ZONE) {
      centeredAt ??= now;
      if (now - centeredAt >= 55) ready = true;
    } else {
      centeredAt = null;
    }

    // Flicks must depart from rest. Returning to an offset hand cannot cause a dash.
    const dash = ready && now - started <= DASH_WINDOW_MS && length >= DASH_TRIGGER;
    if (dash || (length >= DASH_RETURN_ZONE && now - started > DASH_WINDOW_MS)) ready = false;
    if (ready && length < DASH_RETURN_ZONE) started = now;

    // Hysteresis around the dead zone prevents rapid on/off chatter.
    const threshold = moving ? joystick.releaseZone : joystick.deadZone;
    moving = length > threshold;

    if (!moving && !dash) {
      const stopAlpha = 1 - Math.exp(-safeDt * 18);
      x *= 1 - stopAlpha;
      z *= 1 - stopAlpha;
      if (Math.hypot(x, z) < 0.04) x = z = 0;
      return { arms, palm: smoothPalm, dash: false, origin, radii, move: null };
    }

    const gain = clamp((length - joystick.releaseZone) / 0.65, 0, 1) / Math.max(0.001, length);
    const smoothing = dash ? 1 : 1 - Math.exp(-safeDt * 20);
    x += (dx * gain - x) * smoothing;
    z += (dz * gain - z) * smoothing;

    return { arms, palm: smoothPalm, dash, origin, radii, move: { x, z } };
  }

  return { reset, update };
}
