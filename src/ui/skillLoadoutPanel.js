import { playAchievementPing, playUISwitch } from '../audio/uiSFX.js';

const FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'attack', label: '⚔️ Tấn công' },
  { id: 'guard', label: '🛡️ Phòng thủ' },
  { id: 'ultimate', label: '⚡ Tuyệt chiêu' }
];

const SKILL_META = {
  plasma_bolt: { tier: 'base', tag: 'MẶC ĐỊNH', pwr: 64 },
  thunder_barrage: { tier: 'rare', tag: 'HIẾM', pwr: 88 },
  hex_parry: { tier: 'base', tag: 'MẶC ĐỊNH', pwr: 68 },
  aegis_nova: { tier: 'rare', tag: 'HIẾM', pwr: 92 },
  hyper_laser: { tier: 'base', tag: 'MẶC ĐỊNH', pwr: 78 },
  meteor_storm: { tier: 'mythic', tag: 'THẦN THOẠI', pwr: 100 }
};

/**
 * Bảng Kho Skill (Cyber Armory) để người chơi xem Cores, lọc theo hệ, mở khóa và trang bị skill mới.
 */
export function createSkillLoadoutPanel(containerEl, progression, { onClose } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'armory-overlay hidden';
  overlay.innerHTML = `
    <div class="armory-modal">
      <div class="armory-header">
        <div>
          <h2 class="armory-title">⚡ CYBER ARMORY</h2>
          <p class="armory-stats" data-armory-stats></p>
        </div>
        <button type="button" class="btn-cam-mini" data-close-btn>Đóng</button>
      </div>
      <div class="armory-tabs" role="tablist" data-armory-tabs></div>
      <div class="armory-grid" data-armory-grid></div>
    </div>
  `;
  containerEl.appendChild(overlay);

  const statsEl = overlay.querySelector('[data-armory-stats]');
  const tabsEl = overlay.querySelector('[data-armory-tabs]');
  const gridEl = overlay.querySelector('[data-armory-grid]');
  const closeBtn = overlay.querySelector('[data-close-btn]');
  let activeSlot = 'all';

  for (const tab of FILTER_TABS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'armory-tab';
    btn.setAttribute('role', 'tab');
    btn.dataset.slot = tab.id;
    btn.textContent = tab.label;
    btn.addEventListener('click', () => {
      if (activeSlot === tab.id) return;
      activeSlot = tab.id;
      playUISwitch();
      render();
    });
    tabsEl.appendChild(btn);
  }

  closeBtn.addEventListener('click', () => close());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  function render() {
    const progress = progression.getProgress();
    const catalog = progression.getSkillCatalog();
    statsEl.textContent = `💎 ${progress.cores} Cores • ☠️ ${progress.bossKills} Hạ Boss • 🛡️ ${progress.totalParries} Parry`;

    for (const btn of tabsEl.children) {
      btn.setAttribute('aria-selected', String(btn.dataset.slot === activeSlot));
    }

    gridEl.innerHTML = '';
    const visibleSkills = activeSlot === 'all' ? catalog : catalog.filter((s) => s.slot === activeSlot);
    for (const skill of visibleSkills) {
      const unlocked = progress.unlockedIds.includes(skill.id);
      const equipped = progress.equipped[skill.slot] === skill.id;
      const canBuy = !unlocked && progress.cores >= skill.cost;
      const meta = SKILL_META[skill.id] || { tier: 'base', tag: 'SKILL', pwr: 70 };

      const card = document.createElement('div');
      card.className = `skill-card${equipped ? ' equipped' : ''}${
        !unlocked ? ' locked' : ''
      }`;
      card.innerHTML = `
        <div class="skill-card-head">
          <span class="skill-card-icon">${skill.icon}</span>
          <span class="skill-rarity tier-${meta.tier}">${meta.tag}</span>
        </div>
        <div class="skill-card-name">${skill.name}</div>
        <div class="skill-power-bar" title="Sức mạnh ${meta.pwr}%"><span style="--pwr:${meta.pwr}%"></span></div>
        <div class="skill-card-desc">${skill.desc}</div>
        <div class="skill-card-hint">${unlocked ? '✓ Đã mở khóa' : skill.unlockHint}</div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'btn-cam-mini';
      if (equipped) {
        actionBtn.textContent = '✓ Đang dùng';
        actionBtn.disabled = true;
      } else if (unlocked) {
        actionBtn.textContent = 'Trang bị';
        actionBtn.addEventListener('click', () => {
          progression.equipSkill(skill.slot, skill.id);
          playUISwitch();
          render();
        });
      } else {
        actionBtn.textContent = `Mở (${skill.cost} 💎)`;
        actionBtn.disabled = !canBuy;
        actionBtn.addEventListener('click', () => {
          if (progression.unlockWithCores(skill.id)) {
            playAchievementPing();
            render();
          }
        });
      }

      card.appendChild(actionBtn);
      gridEl.appendChild(card);
    }
  }

  function open() {
    render();
    overlay.classList.remove('hidden');
  }

  function close() {
    overlay.classList.add('hidden');
    if (typeof onClose === 'function') onClose();
  }

  progression.onChange(() => {
    if (!overlay.classList.contains('hidden')) render();
  });

  return { open, close, refresh: render };
}
