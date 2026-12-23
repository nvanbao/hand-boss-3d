const WINDOW_MS = 3000;
const MIN_FPS = 45;

export function monitorPerformance(loop, reduceQuality) {
  // Hardware hints are optional. Unknown devices start at normal quality.
  if (navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2) {
    reduceQuality();
    return;
  }

  // Count real RAF intervals, independent of the game's capped simulation delta.
  const frames = [];
  const reset = () => { frames.length = 0; };
  document.addEventListener('visibilitychange', reset);
  const unsubscribe = loop.onTick(({ now }) => {
    if (document.hidden) return;
    frames.push(now);
    while (frames.length > 1 && now - frames[1] >= WINDOW_MS) frames.shift();
    const elapsed = now - frames[0];
    if (elapsed < WINDOW_MS) return;
    if ((frames.length - 1) * 1000 / elapsed < MIN_FPS) {
      unsubscribe();
      document.removeEventListener('visibilitychange', reset);
      reduceQuality();
    }
  });
}
