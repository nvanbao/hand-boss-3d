import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createHeroAttack } from '../src/core/heroAttack.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { heroes } from '../src/core/huntCampaign.js';
import { createRageSystem } from '../src/core/rageSystem.js';
import { createSpiritArts } from '../src/core/spiritArts.js';
import { createSpiritForms } from '../src/scene3d/spiritForms.js';
import { createSolarVolley } from '../src/scene3d/solarVolley.js';
import { AWAKENING_SKILLS, BEAST_ARTS } from '../src/core/beastMoveset.js';

function battle(t,id){
  const saved=globalThis.window;
  globalThis.window={};
  t.after(()=>{ if(saved===undefined) delete globalThis.window; else globalThis.window=saved; });
  const noop=()=>{}, damage=[],shots=[],ticks=[],healing=[];
  const rageSystem=createRageSystem();
  const art=createSpiritArts({
    rageSystem,playerRig:{group:{},setState:noop,getAnchor:noop},
    vfx:{spirits:{start:noop,animate:noop,origin:noop,hide:noop},
      spiritImpact:noop,spiritVolley:noop,spawnSlashArc:noop,
      spawnBeastArtHit:(...args)=>shots.push(args[6]),
      blackFireTick:(_,last)=>ticks.push(last)},
    hud:{showBanner:noop},cameraFX:{triggerShake:noop},
    heal:n=>healing.push(n),deal:n=>damage.push(n)
  });
  function run(seconds,tier=0){
    for(let i=0;i<Math.round(seconds*50);i++) art.update(.02,{id},i===0 ? tier : 0,{});
  }
  function transform(){
    rageSystem.add(300);
    run(8.4,3);
    assert.equal(art.inFreeForm,true);
    damage.length=shots.length=ticks.length=healing.length=0;
  }
  transform();
  return {art,run,transform,damage,shots,ticks,healing,rageSystem};
}

for(const id of ['fox','hawk','flame']){
  test(id+' has a manual once-per-transformation follow-up',t=>{
    const {art,run,transform,damage,shots,ticks,healing,rageSystem}=battle(t,id);
    const skill=AWAKENING_SKILLS[id];
    assert.equal(art.status.bonus,skill);
    rageSystem.add(53);
    run(.6);
    assert.equal(shots.length,0);
    run(.1,3);
    assert.equal(art.activeSkillName,skill.name);
    assert.equal(art.status.bonus,null);
    run(2);
    assert.deepEqual(damage,skill.hits.map(h=>h[1]));
    assert.deepEqual(shots,Array(skill.burnFrom ?? skill.hits.length).fill(skill.mode));
    assert.deepEqual(healing,id==='fox' ? [8,8] : []);
    assert.deepEqual(ticks,id==='flame' ? [false,false,true] : []);
    assert.equal(rageSystem.getValue(),id==='hawk' ? 93 : 53);
    run(.1,3);
    assert.equal(art.inFreeForm,true);
    art.reset();
    transform();
    assert.equal(art.status.bonus,skill);
    rageSystem.add(300);
    assert.equal(art.status.bonus,null);
    run(.1,3);
    assert.equal(art.activeSkillName,BEAST_ARTS[id][2].name);
    run(3);
    assert.equal(art.status.bonus,skill);
  });
}

test('Amaterasu draws once, releases on the projectile beat, and pools the black fire',()=>{
  const scene=new THREE.Scene(), actor=new THREE.Group();
  const forms=createSpiritForms(scene);
  const art={hero:'flame',tier:3,hits:[[1,50]],duration:120};
  const root=forms.start(art,actor);
  const arrow=root.getObjectByName('nocked-arrow');
  const fire=root.getObjectByName('blackfire-draw');
  const cast={...AWAKENING_SKILLS.flame,elapsed:0};
  const pose=t=>{
    cast.elapsed=t;
    forms.animate(art,9+t,actor,null,0,1,cast);
    return -arrow.position.x;
  };
  const rest=pose(0);
  const held=pose(.42);
  assert.ok(held-rest>.72);
  assert.equal(fire.visible,true);
  assert.equal(arrow.visible,true);
  assert.ok(pose(.53)<1);
  assert.equal(arrow.visible,false);
  for(const time of [.96,1.3,1.64]){
    assert.equal(pose(time),rest);
    assert.equal(fire.visible,false);
  }
  const arrows=createSolarVolley(scene);
  const from=forms.origin(),target=new THREE.Vector3(0,1,6);
  for(let i=0;i<3;i++){
    arrows.shoot(from,target,1,.16,null,true);
    arrows.update(.08);
    assert.ok(scene.getObjectByName('blackfire-tail').visible);
    arrows.update(.09);
    assert.ok(scene.getObjectByName('blackfire-impact').visible);
    arrows.update(1);
    assert.equal(scene.getObjectByName('blackfire-impact').visible,false);
  }
  arrows.shoot(from,target,1,.16);
  assert.equal(scene.getObjectByName('blackfire-tail').visible,false);
  assert.equal(scene.getObjectsByProperty('name','blackfire-impact').length,1);
});

test('transformed ultimate waits for release and reset cancels overdue hits',t=>{
  const {art,run,shots}=battle(t,'flame');
  let dealt=0;
  const fire=()=>art.ultimate(3,'Táng Nhật',495,n=>{dealt+=n;});
  fire();
  run(.26);
  assert.equal(shots.length,0);
  run(.09);
  assert.deepEqual(shots,['art3']);
  assert.equal(dealt,0);
  run(.5);
  assert.equal(dealt,495);
  fire();
  run(.32);
  art.reset();
  run(.4);
  assert.equal(dealt,495);
});

test('the three weapons and forms each land three contacts in a sustained combo',t=>{
  const saved=globalThis.window;
  globalThis.window={};
  t.after(()=>{ if(saved===undefined) delete globalThis.window; else globalThis.window=saved; });
  const scene=new THREE.Scene(), playerRig=createPlayerRig(scene),vfx=createVFXSystem(scene);
  const target=new THREE.Vector3(-.9,1.8,-.15);
  for(const hero of heroes) for(const beast of [null,hero.id]){
    playerRig.setHero(hero);
    playerRig.setState('idle');
    const weapon=createHeroAttack({playerRig,vfx,skills:{shot:(_,amount)=>amount}});
    const art={hero:hero.id,tier:3,hits:[[1,0]],duration:120};
    const root=beast && vfx.spirits.start(art,playerRig.group);
    const hits=[];
    let shots=0;
    const args={hero,target,anchor:()=>target,range:()=>2.8,reach:3.65,
      equipped:{attack:{}},beast,valid:()=>true,impact:value=>hits.push(value),
      onBeastStrike:(...args)=>{ shots++; vfx.spirits.pulseAttack(...args); }};
    for(let frame=0;frame<125;frame++){
      const dt=1/60;
      if(beast) vfx.spirits.animate(art,10+frame*dt,playerRig.group,target,dt);
      const active=frame*dt<hero.shotCd*(beast ? 1.96 : 2.4);
      weapon.update(dt,{...args,active:active ? 'DOUBLE_PINCH' : 'NONE'});
      playerRig.update(dt);
      vfx.update(dt);
    }
    assert.equal(hits.length,3,hero.id+' '+beast);
    if(root){
      assert.equal(shots,3);
      assert.ok(hits[2]>hits[0]);
      const mode=AWAKENING_SKILLS[hero.id].mode;
      for(let i=0;i<2;i++){
        vfx.spawnBeastArtHit(vfx.spirits.origin(i),target,hero.id,3,i,true,mode);
        vfx.update(.2);
      }
      vfx.spirits.hide();
    }
  }
});
