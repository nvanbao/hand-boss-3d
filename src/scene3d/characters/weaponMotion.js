import { MathUtils } from 'three';

// Smooth anticipation, explosive strike acceleration, wrist lag and natural follow-through.
export function weaponMotion(progress, style) {
  const t = MathUtils.clamp(progress, 0, 1);
  const load = MathUtils.smoothstep(t, 0, 0.2);
  // Faster, punchier release curve across the impact window (0.2 -> 0.66)
  const rawSwing = MathUtils.smoothstep(t, 0.16, 0.68);
  const swing = rawSwing * rawSwing * (3 - 2 * rawSwing);
  const recover = 1 - MathUtils.smoothstep(t, 0.66, 1);
  // Secondary wrist follow-through lags slightly behind the shoulder swing
  const wristLag = MathUtils.smoothstep(t, 0.24, 0.78);
  const cut = Math.sin(Math.PI * swing);
  const backhand = style === 1;
  const overhead = style === 2;
  const sign = backhand ? -1 : 1;
  const angle = sign * (swing - 0.5) * 2.68;
  const recoil = MathUtils.smoothstep(t, 0.22, 0.38) * (1 - MathUtils.smoothstep(t, 0.38, 0.92));
  const weight = Math.sin(Math.PI * t) * 0.35 + load * recover * 0.65;
  return {
    recoil,
    cut,
    weight,
    yaw: sign * (0.94 * load - 1.78 * swing) * recover,
    lift: overhead
      ? -2.48 + 1.72 * swing
      : -1.02 - 0.52 * cut - (backhand ? 0.12 : 0),
    turn: overhead
      ? -0.4 + 1.06 * wristLag
      : sign * (-1.3 + 2.45 * wristLag),
    wrist: overhead
      ? 0.28 * cut
      : sign * (0.42 * cut - 0.2 * load),
    aim: overhead
      ? [0.16 - 0.34 * swing, Math.cos(swing * 2.7), Math.sin(swing * 2.7) + 0.14]
      : [Math.sin(angle), backhand ? 0.04 + 0.48 * Math.sin(angle) : 0.14 - 0.78 * Math.sin(angle), Math.cos(angle)]
  };
}
