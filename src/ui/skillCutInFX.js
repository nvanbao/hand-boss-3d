import { playCutInSlash, playTransformAwaken } from '../audio/uiSFX.js';

/**
 * Stylized Cyber-Anime SVG Face Masks for Thiên Hồ (Kitsune) & Thiên Ưng (Storm Valkyrie).
 * Vector-crisp at any resolution, animated via CSS glow/pulse/strike-flash.
 */
const HERO_PORTRAITS = {
  fox: {
    code: 'THIÊN HỒ // CỬU VĨ THỨC TỈNH',
    short: 'THIÊN HỒ',
    sub: 'Cửu Vĩ Linh Thú · 120s',
    svg: `
      <svg viewBox="0 0 180 150" aria-hidden="true">
        <defs>
          <linearGradient id="foxFur" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fbff"/>
            <stop offset="55%" stop-color="#b9dcff"/>
            <stop offset="100%" stop-color="#4e58a8"/>
          </linearGradient>
          <linearGradient id="foxGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#38f2ff"/>
            <stop offset="50%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#f43f5e"/>
          </linearGradient>
        </defs>
        <!-- Sweeping Kitsune Spirit Ears -->
        <path d="M48 64 L16 8 L76 42 Z" fill="url(#foxFur)" stroke="#72f3ff" stroke-width="2.2"/>
        <path d="M132 64 L164 8 L104 42 Z" fill="url(#foxFur)" stroke="#72f3ff" stroke-width="2.2"/>
        <path d="M44 54 L26 22 L66 44 Z" fill="#ff3366" opacity="0.88"/>
        <path d="M136 54 L154 22 L114 44 Z" fill="#ff3366" opacity="0.88"/>
        <!-- Celestial Golden Crown Horns -->
        <path d="M68 42 L58 14 L78 36 Z" fill="#fbbf24"/>
        <path d="M112 42 L122 14 L102 36 Z" fill="#fbbf24"/>
        <!-- Sculpted Fierce Kitsune Face Mask -->
        <path d="M36 62 L58 38 L90 32 L122 38 L144 62 L134 102 L90 140 L46 102 Z" fill="url(#foxFur)" stroke="#0f172a" stroke-width="2.6"/>
        <!-- Cheek Fur Blades -->
        <path d="M36 62 L10 78 L34 86 L16 102 L48 104 Z" fill="#dcebff" stroke="#38f2ff" stroke-width="1.4"/>
        <path d="M144 62 L170 78 L146 86 L164 102 L132 104 Z" fill="#dcebff" stroke="#38f2ff" stroke-width="1.4"/>
        <!-- Dark Shadow Brow & Fierce Slanted Glowing Eyes -->
        <path d="M46 66 L82 78 L78 88 L50 78 Z" fill="#090d22"/>
        <path d="M134 66 L98 78 L102 88 L130 78 Z" fill="#090d22"/>
        <path class="portrait-eye" d="M51 70 L79 80 L74 84 L54 76 Z" fill="url(#foxGlow)"/>
        <path class="portrait-eye" d="M129 70 L101 80 L106 84 L126 76 Z" fill="url(#foxGlow)"/>
        <!-- Sacred Forehead Seal & Crimson Kitsune Markings -->
        <polygon points="90,42 97,56 90,68 83,56" fill="#38f2ff" stroke="#fbbf24" stroke-width="1.8"/>
        <path d="M48 88 L74 96 L52 100 Z" fill="#f43f5e"/>
        <path d="M132 88 L106 96 L128 100 Z" fill="#f43f5e"/>
        <!-- Sharp Vulpine Snout & Predator Fangs -->
        <polygon points="90,104 97,112 90,118 83,112" fill="#0f172a"/>
        <path d="M72 122 L80 132 L85 124 L90 128 L95 124 L100 132 L108 122" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>
    `
  },
  hawk: {
    code: 'THIÊN ƯNG // THIÊN LÔI GIÁNG THẾ',
    short: 'THIÊN ƯNG',
    sub: 'Lôi Điểu Linh Thú · 120s',
    svg: `
      <svg viewBox="0 0 180 150" aria-hidden="true">
        <defs>
          <linearGradient id="hawkMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="50%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#090d24"/>
          </linearGradient>
          <linearGradient id="hawkBolt" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#67e8f9"/>
            <stop offset="50%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
        </defs>
        <!-- Swept Lightning Wing-Crest Plumes -->
        <path d="M52 54 L6 16 L40 62 L14 78 L54 78 Z" fill="#4f46e5" stroke="#67e8f9" stroke-width="2"/>
        <path d="M128 54 L174 16 L140 62 L166 78 L126 78 Z" fill="#4f46e5" stroke="#67e8f9" stroke-width="2"/>
        <path d="M64 42 L34 6 L78 34 Z" fill="#fbbf24"/>
        <path d="M116 42 L146 6 L102 34 Z" fill="#fbbf24"/>
        <!-- Armored Valkyrie Raptor Helm -->
        <path d="M40 58 L66 30 L90 20 L114 30 L140 58 L126 106 L90 142 L54 106 Z" fill="url(#hawkMetal)" stroke="#fbbf24" stroke-width="2.4"/>
        <!-- Golden Serrated Visor Brow -->
        <path d="M42 58 L90 74 L138 58 L130 46 L90 60 L50 46 Z" fill="#fbbf24"/>
        <!-- Piercing Electric Storm Eyes -->
        <path d="M48 66 L84 78 L78 90 L52 80 Z" fill="#040714"/>
        <path d="M132 66 L96 78 L102 90 L128 80 Z" fill="#040714"/>
        <path class="portrait-eye" d="M53 71 L81 80 L76 86 L56 78 Z" fill="url(#hawkBolt)"/>
        <path class="portrait-eye" d="M127 71 L99 80 L104 86 L124 78 Z" fill="url(#hawkBolt)"/>
        <!-- Forehead Thunder Gem & Hooked Golden Beak -->
        <polygon points="90,28 98,46 90,58 82,46" fill="#67e8f9" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M74 96 L90 88 L106 96 L90 138 Z" fill="#fbbf24" stroke="#090d24" stroke-width="2.2"/>
        <path d="M90 92 L90 132" stroke="#67e8f9" stroke-width="2.4"/>
        <!-- Crackling Lightning Sparks -->
        <path d="M22 108 L40 98 L34 114 L52 104" fill="none" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M158 108 L140 98 L146 114 L128 104" fill="none" stroke="#c084fc" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `
  },
  flame: {
    code: 'VIÊM THẦN // PHÁP THÂN CHIẾN THẦN',
    short: 'VIÊM THẦN',
    sub: 'Pháp Thân Hỏa Đế · 120s',
    svg: `
      <svg viewBox="0 0 180 150" aria-hidden="true">
        <defs>
          <linearGradient id="flameMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2c1018"/>
            <stop offset="55%" stop-color="#140910"/>
            <stop offset="100%" stop-color="#07040a"/>
          </linearGradient>
          <linearGradient id="flameEye" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff2846"/>
            <stop offset="50%" stop-color="#ff9a2e"/>
            <stop offset="100%" stop-color="#fff4b8"/>
          </linearGradient>
        </defs>
        <!-- Blazing Qilin Dragon Horns & Lion Flame Mane -->
        <path d="M58 46 L26 6 L68 32 L46 28 L76 42 Z" fill="#f59e0b" stroke="#fff4b8" stroke-width="1.6"/>
        <path d="M122 46 L154 6 L112 32 L134 28 L104 42 Z" fill="#f59e0b" stroke="#fff4b8" stroke-width="1.6"/>
        <path d="M38 62 L8 50 L30 78 L6 96 L46 108 Z" fill="#dc2626" stroke="#fb923c" stroke-width="1.8"/>
        <path d="M142 62 L172 50 L150 78 L174 96 L134 108 Z" fill="#dc2626" stroke="#fb923c" stroke-width="1.8"/>
        <!-- Armored Obsidian Qilin Face -->
        <path d="M38 58 L64 32 L90 24 L116 32 L142 58 L130 106 L90 142 L50 106 Z" fill="url(#flameMetal)" stroke="#f59e0b" stroke-width="2.5"/>
        <!-- Heavy Golden Brow & Predator Fire Slit Eyes -->
        <path d="M44 62 L84 76 L78 88 L48 76 Z" fill="#050308"/>
        <path d="M136 62 L96 76 L102 88 L132 76 Z" fill="#050308"/>
        <path class="portrait-eye" d="M50 68 L80 78 L75 84 L54 75 Z" fill="url(#flameEye)"/>
        <path class="portrait-eye" d="M130 68 L100 78 L105 84 L126 75 Z" fill="url(#flameEye)"/>
        <!-- Solar Forehead Gem & Molten Fangs -->
        <polygon points="90,34 99,52 90,66 81,52" fill="#ff9a2e" stroke="#fff4b8" stroke-width="1.8"/>
        <path d="M68 114 L78 134 L86 118 L94 118 L102 134 L112 114" fill="#fde68a" stroke="#0b0509" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>
    `
  }
};

/**
 * Anime Signature Skill Cut-In (Persona 5 / HSR / ZZZ style)
 * + Persistent Side Face Plate Dock during the 120s Spirit Beast Transformation.
 * Safe in Node tests where `document` is undefined.
 */
export function createSkillCutInFX(parentEl) {
  if (typeof document === 'undefined' || !parentEl) {
    return {
      triggerCutIn() {},
      updateBeastDock() {},
      pulseStrike() {},
      reset() {}
    };
  }

  // 1. Diagonal Anime Skill / Transformation Cut-In Overlay
  const cutIn = document.createElement('div');
  cutIn.className = 'skill-cutin';
  cutIn.setAttribute('aria-hidden', 'true');
  cutIn.innerHTML = `
    <div class="cutin-flash"></div>
    <div class="cutin-ribbon">
      <div class="cutin-speed"></div>
      <div class="cutin-face" data-cutin-face></div>
      <div class="cutin-copy">
        <span class="cutin-kicker" data-cutin-kicker>ẤN NỘ III · LINH THÚ THỨC TỈNH</span>
        <strong class="cutin-title" data-cutin-title>THIÊN HỒ</strong>
        <em class="cutin-sub" data-cutin-sub>CỬU VĨ LINH THÚ · 120s</em>
      </div>
    </div>
  `;
  parentEl.appendChild(cutIn);

  // 2. Persistent Live Side Portrait Plate while transformed into Thiên Hồ / Thiên Ưng
  const dock = document.createElement('aside');
  dock.className = 'beast-face-dock hidden';
  dock.setAttribute('aria-live', 'polite');
  dock.innerHTML = `
    <div class="beast-dock-aura"></div>
    <div class="beast-dock-portrait" data-dock-face></div>
    <div class="beast-dock-info">
      <span class="beast-dock-tag">LINH THÚ</span>
      <strong class="beast-dock-name" data-dock-name>THIÊN HỒ</strong>
      <div class="beast-dock-bar"><div class="beast-dock-fill" data-dock-fill></div></div>
      <span class="beast-dock-time" data-dock-time>120.0s</span>
    </div>
  `;
  parentEl.appendChild(dock);

  const cutInFace = cutIn.querySelector('[data-cutin-face]');
  const cutInKicker = cutIn.querySelector('[data-cutin-kicker]');
  const cutInTitle = cutIn.querySelector('[data-cutin-title]');
  const cutInSub = cutIn.querySelector('[data-cutin-sub]');

  const dockFace = dock.querySelector('[data-dock-face]');
  const dockName = dock.querySelector('[data-dock-name]');
  const dockFill = dock.querySelector('[data-dock-fill]');
  const dockTime = dock.querySelector('[data-dock-time]');

  let cutInTimer = null;
  let strikeTimer = null;
  let activeDockHero = '';

  return {
    reset() {
      clearTimeout(cutInTimer);
      clearTimeout(strikeTimer);
      cutIn.classList.remove('active', 'is-transform', 'hero-fox', 'hero-hawk', 'hero-flame');
      dock.classList.add('hidden');
      dock.classList.remove('strike-flash', 'hero-fox', 'hero-hawk', 'hero-flame');
      activeDockHero = '';
    },
    triggerCutIn({ heroId = 'fox', tier = 3, transform = false, skillName = 'THIÊN HỒ' } = {}) {
      const hero = HERO_PORTRAITS[heroId] ? heroId : 'fox';
      const meta = HERO_PORTRAITS[hero];
      const isTransform = transform && tier === 3;
      clearTimeout(cutInTimer);

      cutInFace.innerHTML = meta.svg;
      cutInKicker.textContent = isTransform
        ? meta.code
        : `ẤN NỘ ${['I', 'II', 'III'][tier - 1]} · ${meta.short}`;
      cutInTitle.textContent = String(skillName || meta.short).toUpperCase();
      cutInSub.textContent = isTransform
        ? 'BIẾN HÌNH LINH THÚ · SỨC MẠNH CỰC ĐẠI'
        : ['BÙNG NỔ LINH LỰC', 'PHÁ GIÁP · LIÊN HOÀN ĐÒN', 'TUYỆT KỸ LINH THÚ'][tier - 1];

      cutIn.classList.remove('active', 'is-transform', 'hero-fox', 'hero-hawk', 'hero-flame');
      void cutIn.offsetWidth;
      cutIn.classList.add('active', `hero-${hero}`);
      if (isTransform) {
        cutIn.classList.add('is-transform');
        playTransformAwaken();
      } else {
        playCutInSlash();
      }

      cutInTimer = setTimeout(() => {
        cutIn.classList.remove('active', 'is-transform');
      }, isTransform ? 1050 : 920);
    },
    updateBeastDock({ active = false, heroId = 'fox', left = 0, duration = 120 } = {}) {
      if (!active) {
        if (!dock.classList.contains('hidden')) {
          dock.classList.add('hidden');
          activeDockHero = '';
        }
        return;
      }
      const hero = HERO_PORTRAITS[heroId] ? heroId : 'fox';
      if (activeDockHero !== hero) {
        activeDockHero = hero;
        const meta = HERO_PORTRAITS[hero];
        // The banner and the dock can share the screen. Keep gradient IDs distinct.
        dockFace.innerHTML = meta.svg.replace(/(id="|url\(#)/g, '$1dock-');
        dockName.textContent = meta.short;
        dock.classList.remove('hero-fox', 'hero-hawk', 'hero-flame');
        dock.classList.add(`hero-${hero}`);
      }
      dock.classList.remove('hidden');
      const pct = Math.max(0, Math.min(100, (left / Math.max(1, duration)) * 100));
      const time = `${Math.max(0, left).toFixed(1)}s`;
      if (dockTime.textContent !== time) {
        dockFill.style.transform = `scaleX(${pct / 100})`;
        dockTime.textContent = time;
      }
    },
    pulseStrike() {
      if (dock.classList.contains('hidden')) return;
      clearTimeout(strikeTimer);
      dock.classList.remove('strike-flash');
      void dock.offsetWidth;
      dock.classList.add('strike-flash');
      strikeTimer = setTimeout(() => dock.classList.remove('strike-flash'), 260);
    }
  };
}
