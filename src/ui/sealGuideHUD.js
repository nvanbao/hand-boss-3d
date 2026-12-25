import { arts } from '../core/rageSystem.js';
import '../styles/spirit.css';

export function createSealGuideHUD(hud,campaign,bindings) {
  const strip=document.createElement('div');
  strip.className='spirit-keys';
  const note=document.createElement('small');
  note.className='spirit-hint';
  hud.querySelector('.player-hp-wrap').append(strip,note);
  const status=document.createElement('div');
  status.className='spirit-status';
  status.innerHTML='<b></b><span></span>';
  hud.append(status);
  const [hazard,cast]=status.children;
  let tap=0;
  const buttons=[1,2,3].map(tier=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.onclick=()=>{ tap=tier; btn.blur(); };
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 32 32');
    icon.setAttribute('aria-hidden','true');
    const heights=[[5,15,15,16],[5,15,15,7],[5,2,5,16]][tier-1];
    icon.innerHTML='<path d="M9 15V23L5 19Q1 16 2 21L9 29H23Q28 27 28 20V16" />'+
      heights.map((h,i)=>'<path d="M'+(9+i*4.75)+' 18V'+h+'q2.3 -4 4.6 0V18"/>').join('');
    btn.append(icon,document.createElement('span'));
    btn.title=['Hai tay giơ ngón trỏ','Hai tay giơ trỏ và út','Hai tay giơ trỏ, giữa và áp út'][tier-1];
    strip.append(btn);
    return btn;
  });
  function label(node,value) {
    if (node.textContent!==value) node.textContent=value;
  }
  return {
    read(){ const value=tap; tap=0; return value; },
    reset(){ tap=0; },
    update(combat,hands){
      const list=arts[campaign.hero.id], rage=combat.rage || 0;
      const {channel,selection,realm}=combat;
      const tier=selection?.tier;
      for(const [i,btn] of buttons.entries()) {
        const key=hands ? i+1 : bindings.name('RAGE'+(i+1));
        label(btn.lastElementChild,key+' · '+list[i].name);
        btn.disabled=!combat.canCast || rage<(i+1)*100;
        btn.classList.toggle('focused',tier===i+1 || channel?.tier===i+1);
      }
      label(note,hands && rage>=100 ? 'Hai tay cùng thế ấn · Giữ 0,26 giây' : '');
      label(hazard,realm || '');
      let message='';
      if (channel) {
        message=channel.name+' · '+channel.hits+'/'+channel.total+' đòn · '+channel.left.toFixed(1)+'s';
      } else if (tier && combat.canCast) {
        message=list[tier-1].name+' · '+(rage<100*tier ? 'Thiếu nộ' :
          selection.latched ? 'Thả ấn' : 'Giữ '+Math.round(selection.progress*100)+'%');
      }
      label(cast,message);
      const progress=channel ? channel.hits/channel.total : selection?.progress || 0;
      cast.style.setProperty('--progress',Math.round(progress*100)+'%');
    }
  };
}
