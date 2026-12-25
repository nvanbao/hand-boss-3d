import { arts } from '../core/rageSystem.js';
import '../styles/spirit.css';

// Restore the classic Naruto 3-tier seal icons & hints while keeping direct 1/2/3 buttons.
const SEAL_META = [
  {
    sign: 'HORSE',
    label: 'HORSE (Ngọ)',
    hint: '2 ngón trỏ chụm đỉnh ▲',
    svg: '<path d="M18 48 L24 30 L40 8 L56 30 L62 48" /><path d="M24 38 H56 M28 45 H52" opacity="0.65"/><circle cx="40" cy="8" r="3" fill="currentColor"/>'
  },
  {
    sign: 'RAM',
    label: 'RAM (Mùi)',
    hint: '1 tay dựng 2 ngón | 1 tay ôm',
    svg: '<path d="M36 46 V10 M44 46 V10" /><rect x="24" y="30" width="32" height="18" rx="6" fill="rgba(251,191,36,0.2)"/><circle cx="40" cy="9" r="3" fill="currentColor"/>'
  },
  {
    sign: 'BIRD',
    label: 'BIRD (Dậu)',
    hint: '2 bàn tay duỗi chụm chóp',
    svg: '<path d="M12 46 L40 8 L68 46" /><path d="M22 46 L40 16 L58 46" opacity="0.78"/><path d="M30 46 L40 26 L50 46" opacity="0.55"/><circle cx="40" cy="8" r="3.5" fill="currentColor"/>'
  }
];

export function createSealGuideHUD(hud, campaign, bindings) {
  const strip = document.createElement('div');
  strip.className = 'spirit-keys';
  const note = document.createElement('small');
  note.className = 'spirit-hint';
  hud.querySelector('.player-hp-wrap').append(strip, note);
  const status = document.createElement('div');
  status.className = 'spirit-status';
  status.innerHTML = '<b></b><span></span>';
  hud.append(status);
  const [hazard, cast] = status.children;
  let tap = 0;
  const buttons = [1, 2, 3].map(tier => {
    const meta = SEAL_META[tier - 1];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.onclick = () => { tap = tier; btn.blur(); };
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 80 56');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = meta.svg;
    btn.append(icon, document.createElement('span'));
    btn.title = meta.label + ' · ' + meta.hint;
    strip.append(btn);
    return btn;
  });
  function label(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  return {
    read() { const value = tap; tap = 0; return value; },
    reset() { tap = 0; },
    update(combat, hands) {
      const list = arts[campaign.hero.id];
      const rage = combat.rage || 0;
      const { channel, selection, realm } = combat;
      const tier = selection?.tier;
      for (const [i, btn] of buttons.entries()) {
        const key = hands ? SEAL_META[i].sign : bindings.name('RAGE' + (i + 1));
        label(btn.lastElementChild, key + ' · ' + list[i].name);
        btn.disabled = !combat.canCast || rage < (i + 1) * 100;
        btn.classList.toggle('focused', tier === i + 1 || channel?.tier === i + 1);
      }
      const nextTier = Math.min(3, Math.floor(rage / 100));
      label(note, hands && nextTier > 0
        ? SEAL_META[nextTier - 1].label + ' · ' + SEAL_META[nextTier - 1].hint
        : '');
      label(hazard, realm || '');
      let message = '';
      if (channel) {
        message = channel.name + ' · ' + channel.hits + '/' + channel.total + ' đòn · ' + channel.left.toFixed(1) + 's';
      } else if (tier && combat.canCast) {
        const sign = SEAL_META[tier - 1].sign;
        message = sign + ' · ' + list[tier - 1].name + ' · ' + (rage < 100 * tier ? 'Thiếu nộ' :
          selection.cdSec > 0 ? 'Hồi ' + selection.cdSec.toFixed(1) + 's' : 'Giữ ' + Math.round(selection.progress * 100) + '%');
      }
      label(cast, message);
      const progress = channel ? channel.hits / channel.total : selection?.progress || 0;
      cast.style.setProperty('--progress', Math.round(progress * 100) + '%');
    }
  };
}
