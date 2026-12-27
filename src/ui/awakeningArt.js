// Shared by the showcase, HUD and combat clock. Start the clock only when
// the illustration is ready. Late network responses must never interrupt play.
const art={
  flame:{ src:'/art/susanoo.jpg',name:'Susanoo',subtitle:'Viêm Hoàng · Nộ III' },
  abyss:{ src:'/art/huyet-de.jpg',name:'Huyết Đế',subtitle:'Huyết nguyệt · Cuồng nộ' }
};

export function createAwakeningArt(panel){
  const images=new Map();
  const layer=document.createElement('div');
  layer.className='awakening-art';
  layer.setAttribute('role','group');
  layer.innerHTML=`
    <button type="button" class="awakening-skip">Bỏ qua ›</button>
    <div class="awakening-frame"></div>
    <div class="awakening-caption"><span></span><strong></strong></div>
  `;
  panel.appendChild(layer);
  const frame=layer.querySelector('.awakening-frame');
  const title=layer.querySelector('strong');
  const subtitle=layer.querySelector('span');
  let until=0, timer, paused=false, pending;
  const skip=layer.querySelector('button');
  skip.onclick=reset;

  function prepare(id){
    if(!art[id] || images.has(id)) return;
    const image=new Image();
    image.alt='';
    image.decoding='async';
    image.onerror=()=>images.delete(id);
    images.set(id,image);
    image.src=art[id].src;
    image.decode?.().catch(()=>{});
  }

  function reset(){
    clearTimeout(timer);
    if(pending) pending.onload=null;
    pending=null;
    paused=false;
    until=0;
    layer.classList.remove('is-playing');
    frame.replaceChildren();
  }

  function play(id,preview=false){
    prepare(id);
    const image=images.get(id);
    if(!image || panel.classList.contains('calm-effects') ||
       globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if(!image.complete || !image.naturalWidth){
      // Preview can wait for its first download. A late illustration in combat
      // would interrupt the next attack, so that case uses the short fallback.
      if(!preview || id!=='flame' || image.complete) return false;
      reset();
      pending=image;
      image.onload=()=>{ if(pending===image) play(id,true); };
      return true;
    }
    reset();
    paused=id==='flame';
    const duration=paused ? (preview ? 4000 : 3000) : 1100;
    layer.style.setProperty('--shot-duration',duration+'ms');
    layer.dataset.scene=id;
    layer.setAttribute('aria-label',art[id].name);
    skip.hidden=!paused;
    title.textContent=art[id].name;
    subtitle.textContent=art[id].subtitle;
    frame.appendChild(image);
    void layer.offsetWidth;
    layer.classList.add('is-playing');
    if(!paused) until=performance.now()+860;
    timer=setTimeout(reset,duration);
    return true;
  }

  return {prepare,play,reset,get paused(){return paused;},get rate(){return performance.now()<until ? .12 : 1;}};
}

// An untimed artwork view is independent of combat and available even in calm mode.
export function createArtViewer(stage){
  const button=document.createElement('button');
  button.type='button';
  button.className='awakening-view';
  button.textContent='Xem tranh';
  button.hidden=true;
  const dialog=document.createElement('dialog');
  dialog.className='awakening-gallery';
  dialog.innerHTML='<img alt=""><button type="button" autofocus>Đóng</button>';
  const image=dialog.querySelector('img');
  let current;
  button.onpointerdown=event=>event.stopPropagation();
  button.onclick=()=>{
    if(!current) return;
    image.src=current.src;
    image.alt=current.name;
    dialog.setAttribute('aria-label',current.name);
    dialog.showModal();
  };
  dialog.onclick=()=>dialog.close();
  stage.appendChild(button);
  stage.parentElement.appendChild(dialog);
  return id=>{
    if(dialog.open) dialog.close();
    current=art[id];
    button.hidden=!current;
    if(current) button.setAttribute('aria-label','Xem tranh '+current.name);
  };
}
