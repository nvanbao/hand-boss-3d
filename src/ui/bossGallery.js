import { stages } from '../core/huntCampaign.js';
import { heraldry,sealIcon } from './bossHeraldry.js';
import { playUISwitch } from '../audio/uiSFX.js';
import '../styles/bossGallery.css';

const THREAT_STARS = { sand: '★★☆☆☆', frost: '★★★☆☆', oni: '★★★★☆', storm: '★★★★☆', void: '★★★★★', abyss: '★★★★★+' };

export function createBossGallery(el,campaign,preview,back,focusFace) {
  const pane=document.createElement('section');
  pane.className='boss-gallery';
  pane.setAttribute('aria-label','Đồ giám Boss');
  pane.innerHTML=`
    <div class="seal-row" role="group" aria-label="Xem trước từng Boss"></div>
    <div class="realm-profile" aria-live="polite">
      <small></small><h2></h2>
      <div class="realm-threat" data-threat><span>ĐỘ KHÓ</span><i></i></div>
      <b></b>
      <p></p>
    </div>
    <div class="gallery-actions">
      <button type="button" data-back>Quay lại</button>
      <button type="button" data-detail hidden>Cận cảnh</button>
      <button type="button" data-choose></button>
    </div>`;
  el.querySelector('.intro-content').prepend(pane);
  const row=pane.querySelector('.seal-row');
  const choose=pane.querySelector('[data-choose]');
  const detail=pane.querySelector('[data-detail]');
  function zoom(on) {
    detail.setAttribute('aria-pressed',String(on));
    detail.textContent=on ? 'Toàn thân' : 'Cận cảnh';
    focusFace(on);
  }
  detail.onclick=()=>zoom(detail.getAttribute('aria-pressed')!=='true');
  let current;
  const buttons=stages.map((stage,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.title=stage.area+' · '+stage.boss;
    button.setAttribute('aria-label',button.title);
    button.style.setProperty('--seal',heraldry[stage.id].tint);
    button.innerHTML=sealIcon(stage.id)+'<span>0'+(i+1)+'</span>';
    button.onclick=()=>{ playUISwitch(); show(i); };
    row.appendChild(button);
    return button;
  });
  function show(index,closeUp=false) {
    current=(index+stages.length)%stages.length;
    const stage=stages[current], crest=heraldry[stage.id];
    const locked=current>campaign.unlocked;
    el.style.setProperty('--realm',crest.tint);
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
    pane.querySelector('small').textContent='0'+(current+1)+' / 0'+stages.length+'   ·   '+stage.area;
    pane.querySelector('h2').textContent=stage.boss.normalize('NFC');
    pane.querySelector('[data-threat] i').textContent=THREAT_STARS[stage.id]||'★★★☆☆';
    phase(false);
    choose.disabled=locked;
    choose.textContent=locked ? 'Hạ '+stages[current-1].boss+' để mở' : 'Chọn '+stage.area;
    preview(stage);
    detail.hidden=stage.id!=='frost';
    if(!detail.hidden) zoom(closeUp);
  }
  function phase(on) {
    const stage=stages[current], crest=heraldry[stage.id];
    const special={sand:'Sơn băng',frost:'Băng ngục',oni:'Hỏa ngục',storm:'Tam lôi',void:'Nhật thực',abyss:'Huyết nguyệt'};
    pane.classList.toggle('is-awake',on);
    pane.querySelector('b').textContent=on
      ? 'CUỒNG NỘ · 35% HP · '+special[stage.id]
      : crest.title+' · '+stage.hp+' HP · '+stage.count+' đợt';
    pane.querySelector('p').textContent=on
      ? 'Sát thương tăng 42%, thời gian nghỉ giữa hai chiêu giảm một nửa. '+crest.tip : crest.tip;
  }
  choose.onclick=()=>{
    if(current>campaign.unlocked) return;
    campaign.select(current);
    back();
  };
  pane.querySelector('[data-back]').onclick=back;
  return {
    phase,
    get stage(){return stages[current];},
    open:(id=campaign.stage.id,closeUp=false)=>show(stages.findIndex(s=>s.id===id),closeUp),
    cycle:direction=>show(current+direction)
  };
}
