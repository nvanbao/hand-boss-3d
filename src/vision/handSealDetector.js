// Each seal is one symmetrical pose, distinct from scissors, rock and paper.
// Finger bits, from low to high: index, middle, ring and little finger.
const signs={1:1,9:2,7:3};
const holdMs=260;

function pose(hand) {
  if(hand?.length!==21) return 0;
  const scale=Math.hypot(hand[0].x-hand[9].x,hand[0].y-hand[9].y);
  if(scale<.027 || hand[0].y-hand[9].y<scale*.32) return 0;
  let mask=0;
  for(let i=0;i<4;i++) {
    const tip=8+i*4;
    const extension=(hand[tip-2].y-hand[tip].y)/scale;
    if(extension>.23 && hand[tip].y<hand[tip-3].y) mask|=1<<i;
    else if(extension>.055) return 0;
  }
  return signs[mask] || 0;
}

export function createHandSealDetector() {
  let tier=0, since=0, last=0, seq=0, latched=false, released=null;
  function reset() {
    tier=since=0;
    latched=false;
    released=null;
  }
  function update(move,attack,now) {
    if(now-last>220 || now<last) tier=0;
    last=now;
    const next=pose(move);
    const separate=move && attack && Math.abs(move[9].x-attack[9].x)>=.17;
    if(!separate || !next || next!==pose(attack)) {
      tier=0;
      // A tracking dropout cannot re-arm a held seal.
      if(separate) released ??= now;
      else released=null;
      if(released!==null && now-released>=110) latched=false;
      return {active:false,seq};
    }
    released=null;
    if(next!==tier) { tier=next; since=now; }
    const progress=Math.min(1,(now-since)/holdMs);
    const triggered=!latched && progress===1;
    if(triggered){ latched=true; seq++; }
    return {active:true,tier,progress,triggered,seq,latched};
  }
  return {reset,update};
}
