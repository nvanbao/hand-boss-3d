import { AWAKENING_SKILLS, BEAST_ARTS } from '../core/beastMoveset.js';
import { createArtViewer } from './awakeningArt.js';
import '../styles/showcase.css';
import '../styles/hunt.css';
import { createShowcasePerformance } from '../scene3d/showcasePerformance.js';
import { createExhibition, signatureColor } from './exhibition.js';
import { createBossGallery } from './bossGallery.js';
import { heraldry } from './bossHeraldry.js';
import { playUISwitch, playExhibitionHit } from '../audio/uiSFX.js';
import { arts } from '../core/rageSystem.js';
import { heroes, stages, quick } from '../core/huntCampaign.js';

// The intro displays the actual combat rigs. Preview controls never call
// combat, request camera access or unlock encounters.
export function createCharacterShowcase(el, { playerRig, bossRig, cameraFX, campaign, environment, spirits, hud, graphics }) {
  const shell = el.closest('.app-shell');
  const stage = el.querySelector('.model-stage');
  const displayArt=createArtViewer(stage);
  const controls = el.querySelector('.model-controls');
  const name = el.querySelector('[data-character]');
  const number = el.querySelector('[data-number]');
  const action = el.querySelector('[data-preview]');
  const preview=el.querySelector('[data-spirit-preview]');
  const cast = [playerRig,bossRig];
  const headings = cast.map(rig => rig.group.rotation.y);
  const demo=createShowcasePerformance({
    playerRig,bossRig,spirits,cameraFX,graphics,onContact:playExhibitionHit
  });
  let selected = 0;
  let active = false;
  let transformed = false;
  let drag = null;
  let closeUp = false;
  const hint = stage.querySelector('span');
  function turntable(){return exhibition.actor || cast[selected].group;}
  function nearFace(){return exhibition.actor ? exhibition.closeUp : closeUp;}
  function rotate(yaw) {
    turntable().rotation.y = nearFace() ? Math.max(-.9,Math.min(.9,yaw)) : yaw;
  }
  const menu = el.querySelector('[data-stage]');
  const stagePills = el.querySelector('[data-stage-pills]');
  const stageLabel = el.querySelector('[data-stage-label]');
  const heroRoleEl = el.querySelector('[data-hero-role]');
  const heroSpiritEl = el.querySelector('[data-hero-spirit]');
  const statHpVal = el.querySelector('[data-stat-hp-val]');
  const statHpBar = el.querySelector('[data-stat-hp]');
  const statAtkVal = el.querySelector('[data-stat-atk-val]');
  const statAtkBar = el.querySelector('[data-stat-atk]');
  const statRngVal = el.querySelector('[data-stat-rng-val]');
  const statRngBar = el.querySelector('[data-stat-rng]');
  const enemy = el.querySelector('[data-enemy]');
  const gallery = createBossGallery(el,campaign,stage=>{
    demo.stop();
    bossRig.setBoss(stage);
    bossRig.playIntro?.();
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
  function selection(){
    const kind=selected ? 'boss' : transformed ? 'spirit' : 'hero';
    const stage=selected ? gallery.stage : campaign.stage;
    return {kind,stage,id:selected ? stage.id : campaign.hero.id,yaw:cast[selected].group.rotation.y};
  }
  function showActor(model){
    const {id,kind,stage}=selection();
    cameraFX.focusModel(model,closeUp ? bossRig.face : null);
    demo.show(model,id,kind,selected ? stage.color : signatureColor(id));
  }
  const exhibition=createExhibition(el,{
    playerRig,bossRig,spirits,cameraFX,environment,demo,selection,
    restore({kind,stage,yaw,id}){
      drag=null;
      playerRig.setHero(campaign.hero);
      bossRig.setBoss(stage);
      environment.setStage(stage,true);
      bossRig.setEnraged(!!selected && transformed);
      environment.setEnraged(!!selected && transformed);
      playerRig.group.visible=kind==='hero';
      bossRig.group.visible=kind==='boss';
      cast[selected].group.rotation.y=yaw;
      cast[selected].setState('idle');
      showActor(kind==='spirit' ? spirits.start({tier:3,hero:id},playerRig.group) : cast[selected].group);
    }
  });
  const query=new URLSearchParams(globalThis.location?.search);
  let requestedSpirit=query.get('spirit')==='flame';
  let requestedBoss=stages.find(stage=>stage.id===query.get('boss'));
  function refreshStages() {
    menu.replaceChildren();
    stagePills?.replaceChildren();
    for (const [i,encounter] of [...stages,quick].entries()) {
      const value = encounter === quick ? -1 : i;
      const locked = value>campaign.unlocked;
      const prefix = value<0 ? '' : (locked ? '🔒 ' : '')+'0'+(i+1)+' · ';
      const option = new Option(prefix+encounter.area+' / '+encounter.boss,String(value));
      option.disabled = locked;
      menu.add(option);

      if (stagePills) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'stage-pill';
        pill.disabled = locked;
        pill.setAttribute('aria-pressed', String(value === campaign.index));
        pill.title = `${encounter.area} · ${encounter.boss}${locked ? ' (Chưa mở)' : ''}`;
        const tint = value < 0 ? '#f43f5e' : heraldry[encounter.id]?.tint || '#64faff';
        pill.style.setProperty('--seal', tint);
        pill.innerHTML = value < 0
          ? '<span>⚡</span><small>Nhanh</small>'
          : `<span>${locked ? '🔒' : '0' + (i + 1)}</span><small>${encounter.boss.split(' ')[0]}</small>`;
        pill.onclick = () => {
          if (locked || value === campaign.index) return;
          playUISwitch();
          campaign.select(value);
          refreshStages();
          select(selected);
        };
        stagePills.appendChild(pill);
      }
    }
    menu.value = String(campaign.index);
    if (stageLabel) {
      const st = campaign.stage;
      stageLabel.innerHTML = `Đấu trường: <em>${st.area} · ${st.boss}</em>`;
    }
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

  function updateHeroSpec() {
    if (!heroRoleEl) return;
    const h = campaign.hero;
    const isFox = h.id === 'fox';
    const isFlame = h.id === 'flame';
    heroRoleEl.textContent = isFlame
      ? '🔥 ĐẤU SĨ · HỎA ĐẾ'
      : isFox
        ? '⚔️ CẬN CHIẾN · HỒ ẢNH'
        : '⚡ XẠ THỦ · LÔI KÍCH';
    heroSpiritEl.textContent = '✦ Linh Thú: ' + arts[h.id][2].name;
    statHpVal.textContent = String(h.maxHp);
    statHpBar.style.setProperty('--val', isFox ? '95%' : isFlame ? '82%' : '58%');
    statAtkVal.textContent = String(h.slashDmg);
    statAtkBar.style.setProperty('--val', isFlame ? '100%' : isFox ? '86%' : '68%');
    statRngVal.textContent = isFlame ? 'Trung' : isFox ? 'Gần' : 'Xa';
    statRngBar.style.setProperty('--val', isFlame ? '68%' : isFox ? '44%' : '96%');
  }

  function select(index) {
    demo.stop();
    spirits.hide();
    selected = index;
    const subject=index ? gallery.stage.id : campaign.hero.id;
    hud?.awakening?.reset();
    hud?.awakening?.prepare(subject);
    displayArt(subject);
    closeUp = false;
    hint.textContent='Kéo để xoay 360°';
    preview.setAttribute('aria-pressed','false');
    preview.textContent='✦ '+arts[campaign.hero.id][2].name;
    transformed = false;
    bossRig.setEnraged(false);
    environment.setEnraged(false);
    playerRig.setHero(campaign.hero);
    updateHeroSpec();
    const rig = cast[index];
    cast.forEach((actor,i) => {
      actor.group.visible = i === index;
      const yaw = actor.group.userData.hero==='flame' ? .16 : actor.group.userData.dragon ? -.34 : -.42;
      actor.group.rotation.y = i === index ? yaw : headings[i];
      actor.setState('idle');
    });
    showActor(rig.group);
    name.textContent = rig.group.name;
    el.querySelector('[data-lore]').textContent = campaign.hero.skill+' · '+campaign.hero.hint;
    number.textContent = index ? 'Boss' : campaign.hero.skill;
    controls.querySelectorAll('[data-cycle]').forEach((button,i)=>{
      button.setAttribute('aria-label',(index ? 'Boss' : 'Nhân vật')+(i ? ' tiếp theo' : ' trước'));
    });
    action.textContent = index ? 'Biến hình' : campaign.hero.id==='flame' ? 'Thử kích' : campaign.hero.id==='fox' ? 'Thử kiếm' : 'Thử nỏ';
    action.setAttribute('aria-pressed','false');
    el.classList.toggle('show-boss',Boolean(index));
    el.querySelector('.intro-content').scrollTop=0;
  }

  controls.querySelectorAll('[data-cycle]').forEach((button,i) => {
    button.addEventListener('click', () => {
      playUISwitch();
      if (selected) return gallery.cycle(i ? 1 : -1);
      campaign.pickHero((heroes.indexOf(campaign.hero)+(i ? 1 : -1)+heroes.length)%heroes.length);
      select(0);
    });
  });
  preview.onclick=()=>{
    if (selected || transformed) return select(0);
    demo.stop();
    transformed=true;
    const hero=campaign.hero.id;
    if(hero==='flame') playerRig.group.rotation.y=.32;
    const model=spirits.start({tier:3,hero},playerRig.group);
    playerRig.group.visible=false;
    showActor(model);
    hud?.triggerSkillCutIn?.({ heroId: hero, tier: 3, transform: true, preview: true, skillName: arts[hero][2].name });
    preview.textContent='Hoàn nguyên';
    preview.setAttribute('aria-pressed','true');
    number.textContent='Nộ III · '+arts[hero][2].duration+' giây';
    name.textContent=arts[hero][2].name;
    el.querySelector('[data-lore]').textContent=BEAST_ARTS[hero].map((art,i)=>
      ['I','II','III'][i]+' · '+art.name).join('  /  ')+'  ·  Ấn III miễn phí một lần sau khi hóa thân — '+AWAKENING_SKILLS[hero].name;
    action.textContent='Thử combo';
  };
  action.addEventListener('click', () => {
    if (selected) {
      transformed = !transformed;
      bossRig.setEnraged(transformed);
      environment.setEnraged(transformed);
      gallery.phase(transformed);
      if(transformed) {
        hud?.awakening?.play(gallery.stage.id);
        bossRig.previewAttack();
      } else {
        hud?.awakening?.reset();
        bossRig.setState('idle');
      }
      action.setAttribute('aria-pressed',String(transformed));
      action.textContent = transformed ? 'Hoàn nguyên' : 'Biến hình';
    } else {
      demo.play();
    }
  });

  stage.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, angle:turntable().rotation.y };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event => {
    if (drag?.id !== event.pointerId) return;
    rotate(drag.angle+(event.clientX-drag.x)*(nearFace() ? 2.5 : 6)/stage.clientWidth);
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  stage.addEventListener('keydown',event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(turntable().rotation.y+(event.key==='ArrowRight' ? .26 : -.26));
  });

  return {
    update(dt){
      if(!active) return;
      demo.update(dt);
      exhibition.update();
    },
    show() {
      if (active) return;
      active = true;
      playerRig.resetPreviewPose();
      shell.classList.add('showcase-active');
      refreshStages();
      if(requestedBoss){
        gallery.open(requestedBoss.id,query.get('view')==='face');
        requestedBoss=null;
      }else if(requestedSpirit){
        campaign.pickHero(heroes.findIndex(item=>item.id==='flame'));
        select(0);
        preview.click();
      }else select(0);
      requestedSpirit=false;
    },
    hide() {
      if (!active) return;
      active = false;
      hud?.awakening?.reset();
      displayArt(null);
      exhibition.exit();
      demo.hide();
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
