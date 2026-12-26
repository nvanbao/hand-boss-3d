import { monitorPerformance } from '../core/performanceMonitor.js';
import '../styles/graphics.css';

const storageKey='handboss.graphics.v1';
const modes=['auto','eco','high'];

export function mountGraphicsSettings(panel,loop,arena,vfx) {
  const controls=document.createElement('div');
  controls.className='graphics-settings';
  controls.innerHTML=`
    <div class="settings-ux-row">
      <span>Đồ họa</span>
      <div class="settings-seg" role="group" aria-label="Chất lượng đồ họa">
        <button type="button" data-quality="auto">Tự động</button>
        <button type="button" data-quality="eco">Mượt</button>
        <button type="button" data-quality="high">Nét</button>
      </div>
    </div>
    <small aria-live="polite"></small>
    <div class="settings-ux-row">
      <span>Giảm rung và chớp sáng</span>
      <div class="settings-seg" role="group" aria-label="Giảm rung và chớp sáng">
        <button type="button" data-calm="1">Bật</button>
        <button type="button" data-calm="0">Tắt</button>
      </div>
    </div>`;
  panel.querySelector('.settings-ux-section').prepend(controls);
  const description=controls.querySelector('small');
  let mode='auto', calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let slow=false, applied=null;
  try {
    const saved=JSON.parse(globalThis.localStorage?.getItem(storageKey) || '{}');
    if(modes.includes(saved.mode)) mode=saved.mode;
    if(typeof saved.calm==='boolean') calm=saved.calm;
  } catch { /* A session can run without local storage. */ }

  function apply(){
    const effective=mode==='auto' ? (slow ? 'eco' : 'balanced') : mode;
    if(effective!==applied){
      arena.setQuality(effective);
      vfx.setReduced(effective==='eco');
      applied=effective;
    }
    panel.classList.toggle('calm-effects',calm);
    arena.cameraFX.setCalm(calm);
    description.textContent=mode==='auto'
      ? (slow ? 'Đã giảm hiệu ứng để giữ nhịp khung hình.' : 'Tự giảm tải khi tốc độ dưới 45 FPS trong 3 giây.')
      : mode==='eco' ? 'Giảm độ phân giải và mật độ hạt. Giữ đủ cảnh báo né.'
      : 'Ưu tiên chi tiết hình ảnh. Có thể tốn pin hơn.';
    for(const button of controls.querySelectorAll('button')){
      const pressed=button.dataset.quality ? mode===button.dataset.quality :
        calm===(button.dataset.calm==='1');
      button.setAttribute('aria-pressed',String(pressed));
    }
  }
  for(const button of controls.querySelectorAll('button')){
    button.onclick=()=>{
      if(button.dataset.quality) mode=button.dataset.quality;
      else calm=button.dataset.calm==='1';
      try { globalThis.localStorage?.setItem(storageKey,JSON.stringify({mode,calm})); } catch { /* Session only. */ }
      apply();
    };
  }
  monitorPerformance(loop,()=>{slow=true; apply();});
  apply();
  return {get reduced(){return applied==='eco';}};
}
