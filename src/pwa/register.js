import { Capacitor } from '@capacitor/core';

if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(error => {
    console.warn('Không thể lưu giao diện ngoại tuyến', error);
  });
}
