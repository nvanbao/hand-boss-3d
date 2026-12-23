// Camera preview is mirrored. In the hero's local frame, negative X is the
// sword arm and appears on the right when seen from behind.
export function readArmPose(landmarks) {
  const a = landmarks?.[0]?.[9];
  const b = landmarks?.[1]?.[9];
  if (!a || !b) return null;
  const center = (a.x+b.x)/2;
  const clamp = x => Math.min(1,Math.max(0,x));
  const sample = point => ({
    height: clamp((.83-point.y)/.67),
    reach: clamp(Math.abs(point.x-center)*2.72)
  });
  return a.x <= b.x ? [sample(a),sample(b)] : [sample(b),sample(a)];
}
