/**
 * Smooth Cinematic Boss Finisher Sequence:
 * - Holds the defeated Boss visibly staggering & glowing in the 3D arena (never hides it on frame 0!)
 * - Drives smooth cubic time-dilation (separate slow simDt for dramatic Boss motion & smooth vfxDt so
 *   3D rings, zenith beams, and sparks flow silkily at 60 FPS instead of freezing!)
 * - Fires staged 3D spectacle beats + final celestial supernova before handing off cleanly to VICTORY/LOOTING.
 */
const FINISHER_DURATION = 2.35;
const BEAT_TIMES = [0.16, 0.68, 1.24];
const SUPERNOVA_AT = 1.82;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function createBossFinisher({ bossRig, vfx, cameraFX, hud, finisherFX, playClashBurst, onComplete }) {
  let active = false;
  let elapsed = 0;
  let beatIdx = 0;
  let exploded = false;
  let heroId = 'fox';
  let skillName = 'KẾT LIỄU';

  function reset() {
    active = false;
    elapsed = 0;
    beatIdx = 0;
    exploded = false;
    finisherFX?.reset?.();
  }

  function start({ hero = 'fox', title = 'KẾT LIỄU', subtitle = 'KẾT LIỄU TỐI THƯỢNG' } = {}) {
    if (active) return;
    active = true;
    elapsed = 0;
    beatIdx = 0;
    exploded = false;
    heroId = hero;
    skillName = title;

    const center = bossRig.getAnchor('chest');
    bossRig.setState('defeat', 0);
    bossRig.flashHit?.();
    cameraFX.triggerFinisher?.(FINISHER_DURATION, center);
    cameraFX.triggerShake?.(0.32, 0.32);
    finisherFX?.trigger?.(skillName, heroId, Math.round(FINISHER_DURATION * 1000), subtitle);
    hud?.triggerFlash?.('ultimate');
    playClashBurst?.();
  }

  /**
   * Advances the finisher timeline in real wall-clock dt and returns smooth decoupled
   * simulation & VFX delta-times so animations stay cinematic and butter-smooth.
   */
  function update(dt) {
    if (!active) return null;
    const safeDt = Math.max(0, Math.min(0.08, dt));
    elapsed += safeDt;

    const u = Math.min(1, elapsed / FINISHER_DURATION);
    // Smooth time-dilation curve: 0.16x impact slow-mo -> 0.34x showcase -> ramps cleanly to 0.95x
    const simScale =
      u < 0.25
        ? 0.16 + 0.1 * smoothstep(0, 0.25, u)
        : u < 0.78
          ? 0.26 + 0.14 * smoothstep(0.25, 0.78, u)
          : 0.4 + 0.6 * smoothstep(0.78, 1.0, u);
    // Keep 3D VFX flowing silkily (~0.62x -> 1.0x) so viewers see lush dynamic beams, halos & sparks!
    const vfxScale = 0.62 + 0.38 * smoothstep(0.15, 0.95, u);

    const center = bossRig.getAnchor('chest');
    while (beatIdx < BEAT_TIMES.length && elapsed >= BEAT_TIMES[beatIdx]) {
      vfx.spawnFinisherBeat?.(beatIdx, center, heroId);
      bossRig.flashHit?.();
      cameraFX.triggerShake?.(0.22 + beatIdx * 0.08, 0.22);
      beatIdx += 1;
    }

    if (!exploded && elapsed >= SUPERNOVA_AT) {
      exploded = true;
      vfx.spawnFinisherSupernova?.(center, heroId);
      vfx.spawnBossExplosion?.(center);
      bossRig.flashHit?.();
      cameraFX.triggerShake?.(0.55, 0.42);
      hud?.triggerFlash?.('parry');
      playClashBurst?.();
    }

    const done = elapsed >= FINISHER_DURATION;
    if (done) {
      active = false;
      onComplete?.();
    }

    return {
      active: !done,
      progress: u,
      simDt: safeDt * simScale,
      vfxDt: safeDt * vfxScale
    };
  }

  return {
    start,
    update,
    reset,
    get active() {
      return active;
    },
    get progress() {
      return active ? Math.min(1, elapsed / FINISHER_DURATION) : 0;
    }
  };
}
