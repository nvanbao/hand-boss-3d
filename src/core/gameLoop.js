/**
 * Vòng lặp 60 FPS độc lập cho toàn bộ ứng dụng.
 */
export function createGameLoop() {
  const listeners = new Set();
  let rafId = null;
  let running = false;
  let lastTime = 0;
  let fps = 0;

  function tick(now) {
    if (!running) return;

    const rawDt = lastTime ? (now - lastTime) / 1000 : 1 / 60;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.1);
    lastTime = now;

    const instantFps = 1 / dt;
    fps = fps === 0 ? instantFps : fps * 0.9 + instantFps * 0.1;

    for (const callback of listeners) {
      callback({ dt, now, fps });
    }

    rafId = requestAnimationFrame(tick);
  }

  return {
    onTick(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    start() {
      if (running) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    getFPS() {
      return Math.round(fps);
    }
  };
}
