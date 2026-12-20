/**
 * Bảng Kho Skill (Cyber Armory) để người chơi xem Cores, mở khóa và trang bị skill mới.
 */
export function createSkillLoadoutPanel(containerEl, progression, { onClose } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'armory-overlay hidden';
  overlay.innerHTML = `
    <div class="armory-modal">
      <div class="armory-header">
        <div>
          <h2 class="armory-title">⚡ Cyber Armory</h2>
          <p class="armory-stats" data-armory-stats></p>
        </div>
        <button type="button" class="btn-cam-mini" data-close-btn>Đóng</button>
      </div>
      <div class="armory-grid" data-armory-grid></div>
    </div>
  `;
  containerEl.appendChild(overlay);

  const statsEl = overlay.querySelector('[data-armory-stats]');
  const gridEl = overlay.querySelector('[data-armory-grid]');
  const closeBtn = overlay.querySelector('[data-close-btn]');

  closeBtn.addEventListener('click', () => close());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  function render() {
    const progress = progression.getProgress();
    const catalog = progression.getSkillCatalog();
    statsEl.textContent = `💎 ${progress.cores} Cores • ☠️ ${progress.bossKills} Hạ Boss • 🛡️ ${progress.totalParries} Parry`;

    gridEl.innerHTML = '';
    for (const skill of catalog) {
      const unlocked = progress.unlockedIds.includes(skill.id);
      const equipped = progress.equipped[skill.slot] === skill.id;
      const canBuy = !unlocked && progress.cores >= skill.cost;

      const card = document.createElement('div');
      card.className = `skill-card${equipped ? ' equipped' : ''}${
        !unlocked ? ' locked' : ''
      }`;
      card.innerHTML = `
        <div class="skill-card-head">
          <span class="skill-card-icon">${skill.icon}</span>
          <span class="skill-slot-tag">${skill.slot.toUpperCase()}</span>
        </div>
        <div class="skill-card-name">${skill.name}</div>
        <div class="skill-card-desc">${skill.desc}</div>
        <div class="skill-card-hint">${unlocked ? 'Đã mở khóa' : skill.unlockHint}</div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'btn-cam-mini';
      if (equipped) {
        actionBtn.textContent = 'Đang dùng';
        actionBtn.disabled = true;
      } else if (unlocked) {
        actionBtn.textContent = 'Trang bị';
        actionBtn.addEventListener('click', () => {
          progression.equipSkill(skill.slot, skill.id);
          render();
        });
      } else {
        actionBtn.textContent = `Mở (${skill.cost} 💎)`;
        actionBtn.disabled = !canBuy;
        actionBtn.addEventListener('click', () => {
          if (progression.unlockWithCores(skill.id)) render();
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
