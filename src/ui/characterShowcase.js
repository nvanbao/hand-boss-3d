import '../styles/showcase.css';
import '../styles/hunt.css';
import { heroes, stages, quick } from '../core/huntCampaign.js';

// The intro displays the actual combat rigs. Preview controls never call
// combat, request camera access, spend currency or touch the save file.
export function createCharacterShowcase(el, { playerRig, bossRig, cameraFX, campaign, environment }) {
  const shell = el.closest('.app-shell');
  const stage = el.querySelector('.model-stage');
  const controls = el.querySelector('.model-controls');
  const name = el.querySelector('[data-character]');
  const number = el.querySelector('[data-number]');
  const action = el.querySelector('[data-preview]');
  const cast = [playerRig,bossRig];
  const headings = cast.map(rig => rig.group.rotation.y);
  let selected = 0;
  let active = false;
  let transformed = false;
  let drag = null;
  const menu = el.querySelector('[data-stage]');
  const enemy = el.querySelector('[data-enemy]');
  function refreshStages() {
    menu.replaceChildren();
    for (const [i,encounter] of [...stages,quick].entries()) {
      const value = encounter === quick ? -1 : i;
      const locked = value>campaign.unlocked;
      const prefix = value<0 ? '' : (locked ? '🔒 ' : '')+'0'+(i+1)+' · ';
      const option = new Option(prefix+encounter.area+' / '+encounter.boss,String(value));
      option.disabled = locked;
      menu.add(option);
    }
    menu.value = String(campaign.index);
    bossRig.setBoss(campaign.stage);
    environment.setStage(campaign.stage);
  }
  menu.onchange = () => {
    campaign.select(Number(menu.value));
    refreshStages();
    select(selected);
  };
  enemy.onclick = () => select(1-selected);

  function select(index) {
    selected = index;
    transformed = false;
    bossRig.setEnraged(false);
    playerRig.setHero(campaign.hero);
    const rig = cast[index];
    cast.forEach((actor,i) => {
      actor.group.visible = i === index;
      actor.group.rotation.y = i === index ? -.32 : headings[i];
      actor.setState('idle');
    });
    cameraFX.focusModel(rig.group);
    name.textContent = rig.group.name;
    el.querySelector('[data-lore]').textContent = index
      ? campaign.stage.boss+' · '+campaign.stage.hp+' HP · '+(campaign.stage.count ? campaign.stage.count+' đợt quái' : 'Đấu nhanh')+' · '+campaign.hero.name
      : campaign.hero.skill+' · '+campaign.hero.hint;
    number.textContent = index ? 'Boss' : campaign.hero.skill;
    enemy.textContent = index ? 'Về '+campaign.hero.name : 'Xem Boss';
    action.textContent = index ? 'Biến hình' : 'Vung kiếm';
    el.classList.toggle('show-boss',Boolean(index));
  }

  controls.querySelectorAll('[data-cycle]').forEach((button,i) => {
    button.addEventListener('click', () => {
      campaign.pickHero((heroes.indexOf(campaign.hero)+(i ? 1 : -1)+heroes.length)%heroes.length);
      select(0);
    });
  });
  action.addEventListener('click', () => {
    if (selected) {
      transformed = !transformed;
      bossRig.setEnraged(transformed);
      action.textContent = transformed ? 'Hoàn nguyên' : 'Biến hình';
    } else {
      playerRig.setState('slash',.77);
    }
  });

  stage.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, angle:cast[selected].group.rotation.y };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event => {
    if (drag?.id !== event.pointerId) return;
    cast[selected].group.rotation.y = drag.angle+(event.clientX-drag.x)*6/stage.clientWidth;
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  stage.addEventListener('keydown',event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    cast[selected].group.rotation.y += event.key==='ArrowRight' ? .26 : -.26;
  });

  return {
    show() {
      if (active) return;
      active = true;
      shell.classList.add('showcase-active');
      refreshStages();
      select(0);
    },
    hide() {
      if (!active) return;
      active = false;
      drag = null;
      shell.classList.remove('showcase-active');
      cameraFX.focusModel(null);
      cast.forEach((rig,i) => {
        rig.group.visible = true;
        rig.group.rotation.y = headings[i];
        rig.setState('idle');
      });
      bossRig.setEnraged(false);
    }
  };
}
