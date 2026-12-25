import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandControls } from '../src/vision/handControls.js';
import { arts,createRageSystem } from '../src/core/rageSystem.js';
import { createSpiritArts } from '../src/core/spiritArts.js';
import { createRealmUltimate } from '../src/core/realmUltimate.js';
import { createPlayerMovement } from '../src/core/playerMovement.js';

function fingers(x,mask) {
  const lm=Array.from({length:21},()=>({x,y:.5}));
  lm[0].y=.62;
  lm[4].x-=.088;
  for(let i=0;i<4;i++){
    lm[6+i*4].y=.45;
    lm[8+i*4].y=mask&(1<<i) ? .32 : .52;
  }
  return lm;
}

test('proximity, V, open palms, fists and mismatched signs never spend rage',()=>{
  const c=createHandControls();
  let t=0;
  for(const [a,b,dist] of [[1,1,.12],[9,9,.12],[7,7,.12],[3,3,.5],[3,0,.5],
    [15,15,.5],[0,0,.5],[1,7,.5],[7,9,.5]]){
    for(let i=0;i<20;i++){
      const sample=c.update([fingers(.5+dist/2,a),fingers(.5-dist/2,b)],t+=50);
      assert.equal(sample.seal.seq,0);
    }
  }
});

test('each single seal fires once, survives detector reordering and requires release',()=>{
  const c=createHandControls();
  let t=0;
  for(const [i,mask] of [1,9,7].entries()){
    const hands=[fingers(.77,mask),fingers(.23,mask)];
    let events=0;
    for(let k=0;k<32;k++){
      const {vision,seal}=c.update(hands.reverse(),t+=50);
      if(seal.triggered) events++;
      if(k<6) assert.ok(!seal.triggered);
      assert.equal(vision.activeGesture,'NONE');
      assert.equal(seal.tier,i+1);
    }
    assert.equal(events,1);
    c.update([],t+=350);
    for(let k=0;k<11;k++) assert.equal(c.update(hands,t+=50).seal.seq,i+1);
    for(let k=0;k<5;k++) c.update([fingers(.77,0),fingers(.23,0)],t+=50);
  }
});

test('all six arts spend only their own cost, time their hits and restore the hero',t=>{
  globalThis.window={};
  t.after(()=>{delete globalThis.window;});
  const noop=()=>{};
  for(const hero of ['fox','hawk']) for(const tier of [1,2,3]){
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
    for(let i=0;i<95;i++){
      art.update(.05,{id:hero},i===2 ? 1 : 0,{});
      if(i===10) assert.equal(playerRig.group.visible,tier!==3);
    }
    assert.equal(rageSystem.getValue(),300-tier*100);
    assert.equal(hits.join(','),arts[hero][tier-1].hits.map(pair=>pair[1]).join(','));
    assert.ok(playerRig.group.visible && !art.active);
  }
});

test('realm warnings precede damage, immunity and cleanup apply to every realm',()=>{
  for(const id of ['sand','frost','storm','oni','void']){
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
