import '../styles/showcase.css';
import '../styles/hunt.css';
import { createBossGallery } from './bossGallery.js';
import { arts } from '../core/rageSystem.js';
import { heroes, stages, quick } from '../core/huntCampaign.js';

// The intro displays the actual combat rigs. Preview controls never call
// combat, request camera access or unlock encounters.
export function createCharacterShowcase(el, { playerRig, bossRig, cameraFX, campaign, environment, spirits }) {
  const shell = el.closest('.app-shell');
  const stage = el.querySelector('.model-stage');
  const controls = el.querySelector('.model-controls');
  const name = el.querySelector('[data-character]');
  const number = el.querySelector('[data-number]');
  const action = el.querySelector('[data-preview]');
  const preview=el.querySelector('[data-spirit-preview]');
  const cast = [playerRig,bossRig];
  const headings = cast.map(rig => rig.group.rotation.y);
  let selected = 0;
  let active = false;
  let transformed = false;
  let drag = null;
  let closeUp = false;
  const hint = stage.querySelector('span');
  function rotate(yaw) {
    cast[selected].group.rotation.y = closeUp ? Math.max(-.9,Math.min(.9,yaw)) : yaw;
  }
  const menu = el.querySelector('[data-stage]');
  const enemy = el.querySelector('[data-enemy]');
  const gallery = createBossGallery(el,campaign,stage=>{
    bossRig.setBoss(stage);
    environment.setStage(stage,true);
    select(1);
  },()=>{
    refreshStages();
    select(0);
    enemy.focus();
  },on=>{
    closeUp=on;
    hint.textContent=on ? 'Kéo để xem hai bên mặt' : 'Kéo để xoay 360°';
    const model=bossRig.group;
    if(on) rotate(-.1);
    cameraFX.focusModel(model,on ? model.getObjectByName('dragon-skull') : null);
  });
  const query=new URLSearchParams(globalThis.location?.search);
  let requestedBoss=stages.find(stage=>stage.id===query.get('boss'));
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
    environment.setStage(campaign.stage,true);
  }
  menu.onchange = () => {
    campaign.select(Number(menu.value));
    refreshStages();
    select(selected);
  };
  enemy.onclick = () => {
    gallery.open();
    el.querySelector('.seal-row [aria-pressed="true"]').focus();
  };

  function select(index) {
    spirits.hide();
    selected = index;
    closeUp = false;
    hint.textContent='Kéo để xoay 360°';
    preview.setAttribute('aria-pressed','false');
    preview.textContent='✦ '+arts[campaign.hero.id][2].name;
    transformed = false;
    bossRig.setEnraged(false);
    environment.setEnraged(false);
    playerRig.setHero(campaign.hero);
    const rig = cast[index];
    cast.forEach((actor,i) => {
      actor.group.visible = i === index;
      const yaw = actor.group.userData.dragon ? -.192 : -.32;
      actor.group.rotation.y = i === index ? yaw : headings[i];
      actor.setState('idle');
    });
    cameraFX.focusModel(rig.group);
    name.textContent = rig.group.name;
    el.querySelector('[data-lore]').textContent = campaign.hero.skill+' · '+campaign.hero.hint;
    number.textContent = index ? 'Boss' : campaign.hero.skill;
    controls.querySelectorAll('[data-cycle]').forEach((button,i)=>{
      button.setAttribute('aria-label',(index ? 'Boss' : 'Nhân vật')+(i ? ' tiếp theo' : ' trước'));
    });
    action.textContent = index ? 'Biến hình' : campaign.hero.id==='fox' ? 'Vung kiếm' : 'Giương nỏ';
    action.setAttribute('aria-pressed','false');
    el.classList.toggle('show-boss',Boolean(index));
    el.querySelector('.intro-content').scrollTop=0;
  }

  controls.querySelectorAll('[data-cycle]').forEach((button,i) => {
    button.addEventListener('click', () => {
      if (selected) return gallery.cycle(i ? 1 : -1);
      campaign.pickHero((heroes.indexOf(campaign.hero)+(i ? 1 : -1)+heroes.length)%heroes.length);
      select(0);
    });
  });
  preview.onclick=()=>{
    if (selected || transformed) return select(0);
    transformed=true;
    const hero=campaign.hero.id;
    const model=spirits.start({tier:3,hero},playerRig.group);
    playerRig.group.visible=false;
    cameraFX.focusModel(model);
    preview.textContent='Hoàn nguyên';
    preview.setAttribute('aria-pressed','true');
    number.textContent='Nộ III · 120 giây';
    name.textContent=arts[hero][2].name;
    el.querySelector('[data-lore]').textContent=arts[hero].map((art,i)=>
      ['I','II','III'][i]+' · '+art.name+' ('+art.hits.length+' đòn)').join('   /   ');
    action.textContent='Hoàn nguyên';
  };
  action.addEventListener('click', () => {
    if (!selected && transformed) return select(0);
    if (selected) {
      transformed = !transformed;
      bossRig.setEnraged(transformed);
      environment.setEnraged(transformed);
      gallery.phase(transformed);
      if(transformed) bossRig.previewAttack();
      else bossRig.setState('idle');
      action.setAttribute('aria-pressed',String(transformed));
      action.textContent = transformed ? 'Hoàn nguyên' : 'Biến hình';
    } else {
      playerRig.setState(campaign.hero.id==='fox' ? 'slash' : 'attack',.64);
    }
  });

  stage.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, angle:cast[selected].group.rotation.y };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event => {
    if (drag?.id !== event.pointerId) return;
    rotate(drag.angle+(event.clientX-drag.x)*(closeUp ? 2.5 : 6)/stage.clientWidth);
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  stage.addEventListener('keydown',event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(cast[selected].group.rotation.y+(event.key==='ArrowRight' ? .26 : -.26));
  });

  return {
    show() {
      if (active) return;
      active = true;
      shell.classList.add('showcase-active');
      refreshStages();
      if(requestedBoss){
        gallery.open(requestedBoss.id,query.get('view')==='face');
        requestedBoss=null;
      }else select(0);
    },
    hide() {
      if (!active) return;
      active = false;
      spirits.hide();
      drag = null;
      shell.classList.remove('showcase-active');
      cameraFX.focusModel(null);
      cast.forEach((rig,i) => {
        rig.group.visible = true;
        rig.group.rotation.y = headings[i];
        rig.setState('idle');
      });
      bossRig.setEnraged(false);
      if (selected) refreshStages();
    }
  };
}
