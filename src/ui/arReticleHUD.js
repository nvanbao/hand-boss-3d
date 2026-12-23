/**
 * VR-AR Target Lock-On Reticle bám trực tiếp tọa độ 3D của Boss + thanh AI COMMS.
 */
export function createARReticleHUD(containerEl) {
  const reticle = document.createElement('div');
  reticle.className = 'ar-reticle hidden';
  reticle.innerHTML = `
    <div class="reticle-ring"></div>
    <div class="reticle-core"></div>
    <div class="reticle-tag" data-reticle-tag>LOCKED • 7.6m</div>
  `;
  containerEl.appendChild(reticle);

  const comms = document.createElement('div');
  comms.className = 'ai-comms-bar hidden';
  comms.innerHTML = `<span class="ai-comms-dot"></span><span data-comms-text>AI ONLINE</span>`;
  containerEl.appendChild(comms);

  const tagEl = reticle.querySelector('[data-reticle-tag]');
  const commsText = comms.querySelector('[data-comms-text]');
  let commsTimer = null;

  return {
    showMessage(text, variant = 'info', durationMs = 3200) {
      if (commsTimer) clearTimeout(commsTimer);
      comms.className = `ai-comms-bar ${variant}`;
      commsText.textContent = text;
      commsTimer = setTimeout(() => {
        comms.classList.add('hidden');
      }, durationMs);
    },
    update({ visible, xPct, yPct, mode = 'normal', distance = 7.6 }) {
      reticle.classList.toggle('hidden', !visible);
      if (!visible) return;
      reticle.style.left = `${Math.min(86, Math.max(14, xPct))}%`;
      reticle.style.top = `${Math.min(72, Math.max(18, yPct))}%`;
      reticle.classList.toggle('shielded', mode === 'shielded');
      reticle.classList.toggle('crit', mode === 'crit');

      if (mode === 'shielded') {
        tagEl.textContent = 'SHIELDED • CHÉM!';
      } else if (mode === 'crit') {
        tagEl.textContent = 'CRIT WINDOW!';
      } else {
        tagEl.textContent = `LOCKED • ${distance.toFixed(1)}m`;
      }
    },
    hide() {
      reticle.classList.add('hidden');
    }
  };
}
