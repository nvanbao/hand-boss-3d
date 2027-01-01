import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandSealDetector } from '../src/vision/handSealDetector.js';
import { arts,createRageSystem } from '../src/core/rageSystem.js';
import { createSpiritArts } from '../src/core/spiritArts.js';
import { createRealmUltimate } from '../src/core/realmUltimate.js';
import { createPlayerMovement } from '../src/core/playerMovement.js';

function handAt(x, y, upBits) {
  const lm = Array.from({ length: 21 }, () => ({ x, y }));
  lm[0].y = y + 0.14;
  lm[9].y = y;
  lm[4].x -= 0.06;
  for (let i = 0; i < 4; i++) {
    lm[6 + i * 4].y = y - 0.02;
    lm[8 + i * 4].y = upBits & (1 << i) ? y - 0.15 : y + 0.04;
  }
  return lm;
}

test('open palms and fists far apart never spend rage', () => {
  const c = createHandSealDetector();
  let t = 0;
  for (const [a, b, gap] of [[0, 0, 0.2], [15, 15, 0.6], [1, 1, 0.6]]) {
    for (let i = 0; i < 12; i++) {
      const s = c.update(handAt(0.5 - gap / 2, 0.5, a), handAt(0.5 + gap / 2, 0.5, b), t += 50);
      assert.equal(s.seq, 0);
    }
  }
});

test('classic HORSE, RAM and BIRD seals trigger with their expected tier and cooldown', () => {
  const c = createHandSealDetector();
  let t = 0;
  // HORSE: both index fingers up and close together
  const horse = [handAt(0.45, 0.5, 1), handAt(0.55, 0.5, 1)];
  let res;
  for (let i = 0; i < 6; i++) res = c.update(horse[0], horse[1], t += 50);
  assert.equal(res.sign, 'HORSE');
  assert.equal(res.tier, 1);
  assert.equal(res.triggered, true);
  assert.equal(res.seq, 1);
  // Cooldown blocks immediate re-trigger
  assert.equal(c.update(horse[0], horse[1], t += 200).triggered, false);

  t += 4000;
  // RAM: one hand raises index+middle (bits 3), the other is closed/hugging
  const ram = [handAt(0.45, 0.5, 3), handAt(0.55, 0.5, 0)];
  for (let i = 0; i < 6; i++) res = c.update(ram[0], ram[1], t += 50);
  assert.equal(res.sign, 'RAM');
  assert.equal(res.tier, 2);
  assert.equal(res.triggered, true);
  assert.equal(res.seq, 2);

  t += 4000;
  // BIRD: both hands fully extended close together
  const bird = [handAt(0.45, 0.5, 15), handAt(0.55, 0.5, 15)];
  for (let i = 0; i < 6; i++) res = c.update(bird[0], bird[1], t += 50);
  assert.equal(res.sign, 'BIRD');
  assert.equal(res.tier, 3);
  assert.equal(res.triggered, true);
  assert.equal(res.seq, 3);
});

test('all six arts spend only their own cost, time their hits and restore the hero',t=>{
  globalThis.window={};
  t.after(()=>{delete globalThis.window;});
  const noop=()=>{};
  for(const hero of ['fox','hawk','flame']) for(const tier of [1,2,3]){
    const hits=[], rageSystem=createRageSystem();
    const playerRig={group:{visible:true},getAnchor:noop,setState:noop};
    const art=createSpiritArts({rageSystem,playerRig,heal:noop,deal:n=>hits.push(n),
      hud:{showBanner:noop},cameraFX:{triggerShake:noop},
      vfx:{spirits:{start:noop,animate:noop,hide:noop,origin:noop},
        spiritVolley:noop,spiritImpact:noop,spawnSlashArc:noop}});
    rageSystem.add(99);
    art.update(.01,{id:hero},tier,{});
    assert.equal(art.active,false);
    rageSystem.add(201);
    art.update(.01,{id:hero},tier,{});
    assert.equal(hits.length,0);
    for(let i=0;i<2420;i++){
      art.update(.05,{id:hero},i===2 ? 1 : 0,{});
      if(i===10) assert.equal(playerRig.group.visible,tier!==3);
    }
    assert.equal(rageSystem.getValue(),300-tier*100);
    assert.equal(hits.join(','),arts[hero][tier-1].hits.map(pair=>pair[1]).join(','));
    assert.ok(playerRig.group.visible && !art.active);
  }
});

test('realm warnings precede damage, immunity and cleanup apply to every realm',()=>{
  for(const id of ['sand','frost','storm','oni','void','abyss']){
    const r=createRealmUltimate();
    const p={x:0,z:1,invulnerable:true};
    let hits=0, warned=false, active=false;
    for(let i=0;i<158;i++){
      const field=r.update(.05,id,p,false,false,()=>hits++);
      if(field?.warning) warned=true;
      if(field && !field.warning) active=true;
    }
    assert.ok(warned && active);
    assert.equal(hits,0);
    r.reset();
    assert.equal(r.terrain(p),null);
    p.invulnerable=false;
    for(let i=0;i<150;i++){
      const field=r.update(.05,id,p,false,false,()=>hits++);
      if(field?.warning) assert.equal(hits,0);
    }
    assert.ok(hits>0 && hits<=5);
  }
});

test('ice preserves momentum, a dash breaks freezing, quicksand slows and gravity pulls',()=>{
  const m=createPlayerMovement({x:0,z:0});
  const step={move:{x:1,z:0}};
  const normal=m.update(.2,step).x;
  m.reset();
  assert.ok(m.update(.2,step,false,{slow:.47}).x<normal*.6);
  m.reset();
  m.update(.2,step);
  const ice={ice:true};
  assert.ok(m.update(.1,{},false,ice).vx>2);
  assert.equal(m.update(.1,step,false,{frozen:true}).vx,0);
  assert.ok(m.update(.1,{dash:true},false,{frozen:true}).dashing);
  m.reset();
  assert.ok(m.update(.15,{},false,{pullZ:1.84}).z>0);
});

test('keeping the same seal through transformation requires a release before the bonus',()=>{
  const hands=createHandSealDetector();
  const left=handAt(.45,.5,15),right=handAt(.55,.5,15);
  let seq=0;
  for(let t=0;t<=9200;t+=40) seq=hands.update(left,right,t).seq;
  assert.equal(seq,1);
  for(let t=9240;t<9750;t+=40) hands.update(null,null,t);
  for(let t=9760;t<=10100;t+=40) seq=hands.update(left,right,t).seq;
  assert.equal(seq,2);
});
