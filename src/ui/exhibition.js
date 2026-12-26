import { heroes, stages } from '../core/huntCampaign.js';
import { arts } from '../core/rageSystem.js';
import { playUISwitch } from '../audio/uiSFX.js';
import { heraldry } from './bossHeraldry.js';
import '../styles/exhibition.css';

const roster=[
  ...heroes.flatMap(hero=>[
    {id:hero.id,kind:'hero',name:hero.name,hero},
    {id:hero.id,kind:'spirit',name:arts[hero.id][2].name,hero}
  ]),
  ...stages.map(stage=>({id:stage.id,kind:'boss',name:stage.boss,stage}))
];
const labels={hero:'Chiến binh',spirit:'Linh thú',boss:'Boss'};

export function signatureColor(id) {
  return id==='flame' ? 0xff7a2e : id==='fox' ? 0x54efff : 0xc699ff;
}

// Browse the rigs without changing the campaign selection or its unlocks.
export function createExhibition(el,{playerRig,bossRig,spirits,cameraFX,environment,demo,selection,restore}){
  const enter=document.createElement('button');
  enter.type='button';
  enter.className='exhibition-entry';
  enter.innerHTML=`<svg aria-hidden="true" viewBox="0 0 28 28">
    <path d="M14 1 17 10 25 14 17 17 14 27 11 17 3 14 11 10Z"/>
    <path d="M20 4h5v5M8 24H3v-5M3 9V4h5m17 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.6"/>
    </svg>Diễn võ`;
  const ui=document.createElement('section');
  ui.className='exhibition';
  ui.setAttribute('aria-label','Diễn võ');
  ui.innerHTML=`
    <div class="exhibition-tools">
      <button type="button" data-return>‹ Quay lại</button>
      <span>Kéo để xoay</span>
      <button type="button" data-zoom aria-pressed="false">Cận cảnh</button>
    </div>
    <div class="exhibition-caption">
      <div class="exhibition-cycle">
        <button type="button" data-direction="-1" aria-label="Xem mẫu trước">‹</button>
        <div aria-live="polite"><small></small><strong></strong></div>
        <button type="button" data-direction="1" aria-label="Xem mẫu tiếp theo">›</button>
      </div>
      <button type="button" class="exhibition-play">
        <span aria-hidden="true">▶</span><b></b><i></i>
      </button>
    </div>`;
  el.append(enter,ui);
  const back=ui.querySelector('[data-return]');
  const detail=ui.querySelector('[data-zoom]');
  const play=ui.querySelector('.exhibition-play');
  const bar=play.querySelector('i');
  const caption=ui.querySelector('strong');
  const sub=ui.querySelector('small');
  const badge=play.querySelector('b');
  let index=-1, close=false, actor, model, face, snapshot;
  let wasPlaying=false;

  function focus(zoom){
    close=zoom;
    if(zoom){
      demo.stop();
      actor.rotation.y=-.14;
    }
    detail.setAttribute('aria-pressed',String(zoom));
    detail.textContent=zoom ? 'Toàn thân' : 'Cận cảnh';
    cameraFX.focusModel(model,zoom ? face : null,true);
  }

  function show(i){
    index=(i+roster.length)%roster.length;
    const {kind,id,hero,stage,name}=roster[index];
    const spirit=kind==='spirit';
    const color=stage?.color ?? signatureColor(id);
    const tint=stage ? heraldry[id].tint : '#'+color.toString(16);
    ui.style.setProperty('--ink',tint);
    demo.stop();
    spirits.hide();
    playerRig.group.visible=kind==='hero';
    bossRig.group.visible=!!stage;
    actor=stage ? bossRig.group : playerRig.group;
    actor.rotation.y=spirit ? -.55 : -.32;
    environment.setStage(stage || snapshot.stage,true);
    if(stage){
      bossRig.setBoss(stage);
      bossRig.setEnraged(true);
      environment.setEnraged(true);
      model=actor;
      face=bossRig.face;
    }else{
      playerRig.setHero(hero);
      playerRig.setState('idle');
      model=spirit ? spirits.start({tier:3,hero:id},actor) : actor;
      face=model.getObjectByName(spirit ? (id==='flame' ? 'qilin-crown' : id==='fox' ? 'fox-crown' : 'eagle-crest') : 'fox-mask');
    }
    demo.show(model,id,kind,color);
    focus(false);
    caption.textContent=name;
    const pad=n=>String(n).padStart(2,'0');
    sub.textContent=labels[kind]+'  ·  '+pad(index+1)+' / '+pad(roster.length);
    badge.textContent=demo.title;
    play.setAttribute('aria-label','Thi triển '+demo.title);
    if(!cameraFX.calm) demo.play();
  }
  function exit(){
    if(index<0) return;
    demo.stop();
    spirits.hide();
    index=-1;
    close=false;
    el.classList.remove('in-exhibition');
    restore(snapshot);
    enter.focus();
  }
  enter.onclick=()=>{
    snapshot=selection();
    playUISwitch();
    el.classList.add('in-exhibition');
    show(roster.findIndex(r=>r.kind===snapshot.kind && r.id===snapshot.id));
    back.focus();
  };
  detail.onclick=()=>{playUISwitch();focus(!close);};
  back.onclick=exit;
  play.onclick=()=>{
    if(demo.playing) return;
    if(close) focus(false);
    playUISwitch();
    demo.play();
  };
  for(const btn of ui.querySelectorAll('[data-direction]')){
    btn.onclick=()=>{playUISwitch();show(index+Number(btn.dataset.direction));};
  }
  el.addEventListener('keydown',event=>{
    if(index<0 || event.key!=='Escape') return;
    event.preventDefault();
    exit();
  });
  return {
    exit,
    get actor(){return index<0 ? null : actor;},
    get closeUp(){return close;},
    update(){
      if(index<0) return;
      if(wasPlaying!==demo.playing){
        wasPlaying=demo.playing;
        play.setAttribute('aria-disabled',String(wasPlaying));
      }
      if(demo.playing || bar.style.transform!=='scaleX(0)'){
        bar.style.transform='scaleX('+demo.progress.toFixed(3)+')';
      }
    }
  };
}
