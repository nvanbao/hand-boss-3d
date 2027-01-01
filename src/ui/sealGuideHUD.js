import { arts } from '../core/rageSystem.js';
import { BEAST_ARTS } from '../core/beastMoveset.js';
import '../styles/spirit.css';

// Clear two-hand Naruto 3-tier seal diagrams matching handSealDetector.js exactly.
// Left hand = cyan (#72f3ff), Right hand = gold (#ffd166), Contact point = glowing pulse dot.
const SEAL_META = [
  {
    sign: 'HORSE',
    roman: 'I',
    label: 'HORSE (Ngọ)',
    hint: '2 ngón trỏ chụm đỉnh ▲ · 3 ngón sau gập',
    left: 'Trái: Dựng 1 ngón trỏ, gập 3 ngón',
    right: 'Phải: Chụm đỉnh ngón trỏ vào tay trái',
    fx: 'Bùng nổ nhanh',
    svg: `
      <g stroke="#72f3ff" stroke-width="2.1" fill="rgba(114,243,255,0.14)">
        <path d="M16 49 L19 31 L39 10" stroke-width="3.2"/>
        <rect x="13" y="34" width="23" height="17" rx="5"/>
        <path d="M23 39 H37 M23 44 H37 M23 49 H36" stroke-width="1.6"/>
      </g>
      <g stroke="#ffd166" stroke-width="2.1" fill="rgba(255,209,102,0.14)">
        <path d="M64 49 L61 31 L41 10" stroke-width="3.2"/>
        <rect x="44" y="34" width="23" height="17" rx="5"/>
        <path d="M43 39 H57 M43 44 H57 M44 49 H57" stroke-width="1.6"/>
      </g>
      <circle cx="40" cy="9" r="3.8" fill="#ffffff" stroke="#72f3ff" stroke-width="1.5"/>
    `
  },
  {
    sign: 'RAM',
    roman: 'II',
    label: 'RAM (Mùi)',
    hint: '1 tay dựng 2 ngón (trỏ + giữa) · 1 tay nắm ôm sát',
    left: 'Trái: Dựng thẳng ngón trỏ + giữa',
    right: 'Phải: Nắm tay ôm sát ngang dưới (hoặc đổi bên)',
    fx: 'Phá giáp + liên kích',
    svg: `
      <g stroke="#72f3ff" stroke-width="2.1" fill="rgba(114,243,255,0.16)">
        <path d="M35 32 V9" stroke-width="3.2"/>
        <path d="M43 32 V9" stroke-width="3.2"/>
        <rect x="29" y="29" width="20" height="21" rx="5"/>
      </g>
      <g stroke="#ffd166" stroke-width="2.1" fill="rgba(255,209,102,0.22)">
        <rect x="19" y="36" width="42" height="14" rx="6.5"/>
        <path d="M30 43 H50" stroke-width="1.7" opacity="0.85"/>
      </g>
      <circle cx="39" cy="8.5" r="3.2" fill="#ffd166" stroke="#ffffff" stroke-width="1.1"/>
    `
  },
  {
    sign: 'BIRD',
    roman: 'III',
    label: 'BIRD (Dậu)',
    hint: '2 bàn tay xòe thẳng 4 ngón chụm chóp ▲',
    left: 'Trái: Xòe thẳng cả 4 ngón hướng lên',
    right: 'Phải: Xòe 4 ngón áp sát chóp tay trái',
    fx: 'Biến hình Linh Thú 120s',
    svg: `
      <g stroke="#72f3ff" stroke-width="2.1" fill="rgba(114,243,255,0.14)">
        <path d="M12 49 L25 27 L39 9"/>
        <path d="M18 49 L29 30 L39 14" opacity="0.9"/>
        <path d="M24 49 L32 33 L39 20" opacity="0.8"/>
        <path d="M30 49 L35 37 L39 27" opacity="0.7"/>
      </g>
      <g stroke="#ffd166" stroke-width="2.1" fill="rgba(255,209,102,0.14)">
        <path d="M68 49 L55 27 L41 9"/>
        <path d="M62 49 L51 30 L41 14" opacity="0.9"/>
        <path d="M56 49 L48 33 L41 20" opacity="0.8"/>
        <path d="M50 49 L45 37 L41 27" opacity="0.7"/>
      </g>
      <circle cx="40" cy="8.5" r="4" fill="#f69eff" stroke="#ffffff" stroke-width="1.3"/>
    `
  }
];

function createSealSvg(markup) {
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 80 56');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = markup;
  return icon;
}

export function createSealGuideHUD(hud, campaign, bindings) {
  const strip = document.createElement('div');
  strip.className = 'spirit-keys';

  const card = document.createElement('div');
  card.className = 'seal-guide-card';
  const cardIcon = createSealSvg(SEAL_META[0].svg);
  const cardBody = document.createElement('div');
  cardBody.className = 'seal-guide-body';
  const cardTitle = document.createElement('strong');
  const cardLeft = document.createElement('span');
  cardLeft.className = 'seal-hand-left';
  const cardRight = document.createElement('span');
  cardRight.className = 'seal-hand-right';
  const cardSkill = document.createElement('em');
  cardBody.append(cardTitle, cardLeft, cardRight, cardSkill);
  card.append(cardIcon, cardBody);

  const note = document.createElement('small');
  note.className = 'spirit-hint';
  hud.querySelector('.player-hp-wrap').append(card, strip, note);

  const status = document.createElement('div');
  status.className = 'spirit-status';
  status.innerHTML = '<b></b><span></span>';
  hud.append(status);
  const [hazard, cast] = status.children;
  let tap = 0;
  let lastCardTier = 0;

  const buttons = [1, 2, 3].map(tier => {
    const meta = SEAL_META[tier - 1];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.tier = meta.roman;
    btn.onclick = () => { tap = tier; btn.blur(); };
    const textWrap = document.createElement('div');
    textWrap.className = 'seal-btn-copy';
    const topLine = document.createElement('span');
    const subLine = document.createElement('small');
    subLine.textContent = meta.fx;
    textWrap.append(topLine, subLine);
    btn.append(createSealSvg(meta.svg), textWrap);
    btn.title = meta.label + ' · ' + meta.hint + ' → ' + meta.fx;
    strip.append(btn);
    return { btn, topLine, subLine };
  });

  function label(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }

  return {
    read() { const value = tap; tap = 0; return value; },
    reset() { tap = 0; },
    update(combat, hands) {
      const heroId = campaign.hero.id;
      const inBeastForm = Boolean(combat.spiritActive && combat.channel?.form);
      const bonus = inBeastForm && combat.channel.bonus;
      const base = inBeastForm ? BEAST_ARTS[heroId] : arts[heroId];
      const list = bonus ? [base[0],base[1],bonus] : base;
      const rage = combat.rage || 0;
      const { channel, selection, realm } = combat;
      const tier = selection?.tier;

      for (const [i, item] of buttons.entries()) {
        const meta = SEAL_META[i];
        const key = hands ? meta.roman + '·' + meta.sign : bindings.name('RAGE' + (i + 1));
        label(item.topLine, key + ' · ' + list[i].name);
        const name = list[i].name;
        const aria = meta.roman + ' · ' + name + (hands ? ' · ' + meta.hint : '') + (bonus===list[i] ? ' · Miễn phí' : '');
        if (item.btn.getAttribute('aria-label') !== aria) {
          item.btn.dataset.skill = name;
          item.btn.setAttribute('aria-label', aria);
        }
        label(item.subLine, inBeastForm ? list[i].fx : meta.fx);
        const free = i===2 && Boolean(bonus);
        item.btn.disabled = !combat.canCast || (!free && rage < (i + 1) * 100);
        item.btn.classList.toggle('free-seal',free);
        const hint=meta.label+' · '+meta.hint+' → '+name+' · '+(inBeastForm ? list[i].fx : meta.fx);
        if(item.btn.title!==hint) item.btn.title=hint;
        item.btn.classList.toggle('focused', tier === i + 1 || (channel?.castingBeastArt && channel?.tier === i + 1) || (!inBeastForm && channel?.tier === i + 1));
      }

      const unlockedTier = Math.min(3, Math.floor(rage / 100));
      const guideTier = tier || (bonus ? 3 : unlockedTier || 1);
      // Show the detailed 2-hand seal card whenever a tier is unlocked or held (including in free-roam Beast Form!).
      const showCard = hands && combat.canCast && (!channel || channel.form) && (bonus || unlockedTier > 0 || Boolean(tier));
      card.hidden = !showCard;
      card.dataset.tier = String(guideTier);
      const freeGuide=guideTier===3 && Boolean(bonus);
      card.classList.toggle('ready', freeGuide || unlockedTier >= guideTier);
      if (showCard && lastCardTier !== guideTier) {
        lastCardTier = guideTier;
        const meta = SEAL_META[guideTier - 1];
        cardIcon.innerHTML = meta.svg;
      }
      if (showCard) {
        const meta = SEAL_META[guideTier - 1];
        const readyTag = freeGuide ? 'MIỄN PHÍ' : unlockedTier >= guideTier ? 'SẴN SÀNG' : 'CẦN ' + (guideTier * 100) + ' NỘ';
        const modePrefix = inBeastForm ? 'Linh Thú · Ấn ' : 'Ấn ';
        label(cardTitle, modePrefix + meta.roman + ' · ' + meta.label + ' [' + readyTag + ']');
        label(cardLeft, meta.left);
        label(cardRight, meta.right);
        label(cardSkill, '→ ' + list[guideTier - 1].name + ' · ' + (inBeastForm ? list[guideTier - 1].fx : meta.fx));
      }

      label(note, hands && unlockedTier > 0 && combat.canCast
        ? (inBeastForm
          ? 'Dạng Linh Thú: Kết ấn để tung Chiêu Độc Bản! · Giữ 0.22s'
          : 'Xanh = Tay trái · Vàng = Tay phải · Giữ 0.22s để tung chiêu')
        : '');
      label(hazard, realm || '');

      let message = '';
      if (channel) {
        message = channel.castingBeastArt
          ? '✦ ' + channel.name + ' · ' + channel.hits + '/' + channel.total + ' đòn · Linh Thú còn ' + channel.left.toFixed(1) + 's'
          : channel.form
            ? channel.name + ' · ' + channel.left.toFixed(1) + 's · ' + list.map(art=>art.name).join(' / ')
            : channel.name + ' · ' + channel.hits + '/' + channel.total + ' đòn · ' + channel.left.toFixed(1) + 's';
      } else if (tier && combat.canCast) {
        const sign = SEAL_META[tier - 1].sign;
        message = sign + ' · ' + list[tier - 1].name + ' · ' + (rage < 100 * tier ? 'Thiếu nộ' :
          selection.cdSec > 0 ? 'Hồi ' + selection.cdSec.toFixed(1) + 's' : 'Giữ ' + Math.round(selection.progress * 100) + '%');
      }
      label(cast, message);
      const compact = bonus ? 'III · '+bonus.name+' miễn phí' : channel ? channel.name + ' · ' + channel.left.toFixed(1) + 's' : message;
      if (cast.dataset.compact !== compact) cast.dataset.compact = compact;
      const progress = channel
        ? (channel.form ? Math.min(1, channel.left / 120) : channel.hits / channel.total)
        : selection?.progress || 0;
      cast.style.setProperty('--progress', Math.round(progress * 100) + '%');
    }
  };
}
