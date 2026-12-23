import { Capacitor } from '@capacitor/core';
import { createFullscreenButton } from './fullscreenButton.js';

export function createInstallPrompt(container) {
  if (Capacitor.isNativePlatform()) return;
  createFullscreenButton(container);

  const standalone = window.matchMedia('(display-mode: standalone)');
  if (standalone.matches || navigator.standalone) return;

  const install = document.createElement('button');
  install.type = 'button';
  install.className = 'btn-ghost';
  install.textContent = '📲 Cài App';
  let pending;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
    container.prepend(install);
  });

  function reset() {
    pending = null;
    install.remove();
  }

  window.addEventListener('appinstalled', reset);
  install.addEventListener('click', async () => {
    const prompt = pending;
    reset();
    try {
      await prompt.prompt();
    } catch (error) {
      console.warn('Không thể mở hộp thoại cài đặt', error);
    }
  });
}
