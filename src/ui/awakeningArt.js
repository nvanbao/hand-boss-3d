// Shared by the showcase, HUD and combat clock. Start the clock only when
// the illustration is ready. Late network responses must never interrupt play.
const art={
  flame:{ src:'/art/viem-than.jpg',name:'Viêm Thần',subtitle:'Pháp thân · Hỏa Đế' },
  abyss:{ src:'/art/huyet-de.jpg',name:'Huyết Đế',subtitle:'Huyết nguyệt · Cuồng nộ' }
};

export function createAwakeningArt(panel){
  const images=new Map();
  const layer=document.createElement('div');
  layer.className='awakening-art';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML=`
    <div class="awakening-frame"></div>
    <div class="awakening-caption"><span></span><strong></strong></div>
  `;
  panel.appendChild(layer);
  const frame=layer.querySelector('.awakening-frame');
  const title=layer.querySelector('strong');
  const subtitle=layer.querySelector('span');
  let until=0, timer;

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
    until=0;
    layer.classList.remove('is-playing');
    frame.replaceChildren();
  }

  function play(id){
    prepare(id);
    const image=images.get(id);
    if(!image?.complete || !image.naturalWidth || panel.classList.contains('calm-effects') ||
       globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    reset();
    layer.dataset.scene=id;
    title.textContent=art[id].name;
    subtitle.textContent=art[id].subtitle;
    frame.appendChild(image);
    void layer.offsetWidth;
    layer.classList.add('is-playing');
    until=performance.now()+860;
    timer=setTimeout(reset,1100);
    return true;
  }

  return {prepare,play,reset,get rate(){return performance.now()<until ? .12 : 1;}};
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
