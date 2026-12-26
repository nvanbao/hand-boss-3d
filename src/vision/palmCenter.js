// Shared normalized radii for motion and the ring drawn on the camera feed.
export const joystick = { x: .115, y: .155, deadZone: .26, releaseZone: .20 };

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

// Scale joystick sensitivity to the visible palm size (wrist -> middle MCP)
// so steering feels consistent whether the player sits close or far away.
export function joystickRadii(hand) {
  if (!hand?.[0] || !hand[9]) return { x: joystick.x, y: joystick.y };
  const palmSize = Math.hypot(hand[0].x - hand[9].x, hand[0].y - hand[9].y);
  if (palmSize < 0.02) return { x: joystick.x, y: joystick.y };
  const scale = clamp(palmSize / 0.12, 0.72, 1.45);
  return { x: joystick.x * scale, y: joystick.y * scale };
}

// Wrist and the four knuckles stay stable when the fingers open or close.
// Use camera coordinates throughout. The canvas and video are mirrored by CSS.
export function palmCenter(hand) {
  if (!hand?.[0] || !hand[5] || !hand[9] || !hand[13] || !hand[17]) return null;
  const center = {x:0,y:0};
  for (const i of [0,5,9,13,17]) {
    const weight = i===0 ? .32 : .17;
    center.x += hand[i].x*weight;
    center.y += hand[i].y*weight;
  }
  return center;
}

// Wait until the hand settles. Never snap the anchor to a screen column.
// Wider settle radius (0.055) prevents natural mid-air hand tremor from aborting lock-on.
export function createPalmAnchor() {
  let fixed = null, candidate = null, first, start;
  function clampAnchor(p) {
    return {
      x: clamp(p.x, 0.14, 0.86),
      y: clamp(p.y, 0.16, 0.84)
    };
  }
  return {
    reset() { fixed = candidate = null; },
    recenter(palm) {
      if (!palm) return fixed;
      fixed = clampAnchor(palm);
      candidate = { ...fixed };
      return fixed;
    },
    sample(palm, now) {
      if (fixed) return fixed;
      if (!palm) {
        candidate = null;
        return null;
      }
      if (!candidate || Math.hypot(palm.x - first.x, palm.y - first.y) > 0.055) {
        start = now;
        first = palm;
        candidate = { ...palm };
      } else {
        candidate.x += (palm.x - candidate.x) * 0.4;
        candidate.y += (palm.y - candidate.y) * 0.4;
        if (now - start >= 180) {
          // Keep the locked center inside the visible frame so the ring is never clipped.
          fixed = clampAnchor(candidate);
        }
      }
      return fixed;
    }
  };
}
