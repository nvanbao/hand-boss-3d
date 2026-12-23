export function enableBattleWakeLock(stateManager) {
  if (!navigator.wakeLock?.request) return;

  let lock = null;
  let pending = false;
  const needed = () => stateManager.getState() === 'BATTLE' && !document.hidden;

  function release() {
    const previous = lock;
    lock = null;
    previous?.release().catch(error => console.warn('Không thể nhả khóa màn hình', error));
  }

  async function sync() {
    if (!needed()) return release();
    if (pending || lock) return;
    pending = true;
    try {
      const acquired = await navigator.wakeLock.request('screen');
      lock = acquired;
      // The battle can end or the tab can disappear before request() resolves.
      if (!needed()) return release();
      acquired.addEventListener('release', () => {
        if (lock === acquired) lock = null;
      }, { once: true });
    } catch (error) {
      console.warn('Không thể giữ màn hình sáng', error);
    } finally {
      pending = false;
    }
  }

  stateManager.onChange(sync);
  document.addEventListener('visibilitychange', sync);
}
