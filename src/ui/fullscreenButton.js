export function createFullscreenButton(container) {
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;
  if (!enabled || !request || !exit || !matchMedia('(any-pointer: coarse)').matches) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-ghost';
  const active = () => document.fullscreenElement || document.webkitFullscreenElement;
  function update() {
    button.textContent = active() ? '⛶ Thoát Fullscreen' : '⛶ Fullscreen';
  }

  button.addEventListener('click', async () => {
    try {
      if (active()) await exit.call(document);
      else await request.call(root);
    } catch (error) {
      console.warn('Không thể chuyển chế độ toàn màn hình', error);
    }
  });
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('webkitfullscreenchange', update);
  update();
  container.append(button);
}
