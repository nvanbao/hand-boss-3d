import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { planAttack } from '../src/core/bossPatterns.js';
import { createDangerZones } from '../src/scene3d/dangerZones.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createRealmLighting } from '../src/scene3d/realmLighting.js';
import { renderRatio } from '../src/scene3d/renderBudget.js';

const from=new THREE.Vector3(-.4,1,3), to=new THREE.Vector3(0,1,-4);

function advance(vfx,frames=24) {
  for(let i=0;i<frames;i++) vfx.update(.025);
}

test('projectiles resolve exactly once even when the visual batch fills up',()=>{
  const scene=new THREE.Scene(), vfx=createVFXSystem(scene);
  const bolts=scene.getObjectByName('energy-bolts');
  let hits=0;
  for(let i=0;i<70;i++) vfx.spawnAttackBolt(from,to,()=>hits++);
  vfx.update(.04);
  assert.equal(bolts.geometry.instanceCount,48);
  assert.equal(hits,0);
  advance(vfx);
  assert.equal(hits,70);
  assert.equal(bolts.visible,false);
  vfx.spawnBossAttack(to,from,.42);
  vfx.update(.05);
  assert.equal(vfx.sliceBossProjectiles(),1);
  vfx.update(.02);
  assert.equal(bolts.visible,false);
  vfx.spawnBossAttack(to,from,.42);
  advance(vfx);
  assert.equal(vfx.sliceBossProjectiles(),0);
  assert.equal(hits,70);
});

test('spirit combos and overlapping claw strikes keep their own hit frames',()=>{
  const scene=new THREE.Scene(), vfx=createVFXSystem(scene);
  let hits=0;
  for(const hero of ['fox','hawk']){
    for(let i=0;i<3;i++){
      const previous=hits;
      vfx.spawnSpiritBasicAttack(from,to,hero,i===2,i,()=>hits++);
      assert.equal(hits,previous);
      advance(vfx);
      assert.equal(hits,previous+1);
    }
  }
  vfx.spawnSpiritBasicAttack(from,to,'fox',false,0,()=>hits++);
  vfx.update(.1);
  vfx.spawnSpiritBasicAttack(from,to,'fox',true,2,()=>hits++);
  vfx.update(.1);
  assert.equal(hits,7);
  advance(vfx);
  assert.equal(hits,8);
});

test('finishers reuse the same objects and all transient effects go dark',()=>{
  const scene=new THREE.Scene(), light=createRealmLighting(), vfx=createVFXSystem(scene,light);
  const count=scene.children.length;
  for(const hero of ['fox','hawk']){
    for(let i=0;i<3;i++) vfx.spawnFinisherBeat(i,to,hero);
    vfx.spawnFinisherSupernova(to,hero);
    vfx.spawnBossExplosion(to);
    vfx.spawnUltimateLaser(from,to);
    vfx.update(.02);
    assert.equal(scene.children.length,count);
    assert.equal(scene.getObjectByName('lightning-channels').visible,true);
    assert.ok(light.uniforms.impact.value.z>0);
    light.update(1);
    advance(vfx,80);
    assert.equal(light.uniforms.impact.value.z,0);
    const left=[];
    scene.traverseVisible(obj=>{
      if(obj.isMesh || obj.isLine || obj.isPoints) left.push(obj.name);
    });
    assert.deepEqual(left,[]);
  }
});

test('all warning bounds match the damage zones, including rotated lanes and circular strikes',()=>{
  const scene=new THREE.Scene(), danger=createDangerZones(scene);
  const group=scene.getObjectByName('boss-warnings');
  const ids=new Set();
  for(const boss of ['sand','frost','oni','storm','void']) for(const rage of [false,true]){
    for(let index=0;index<8;index++){
      const attack=planAttack(index,rage,from,boss);
      if(ids.has(attack.id)) continue;
      ids.add(attack.id);
      danger.warn(attack);
      danger.charge(.6);
      attack.zones.forEach((zone,i)=>{
        const mark=group.children[i*2];
        const bounds=new THREE.Box3().setFromObject(mark);
        const size=bounds.getSize(new THREE.Vector3());
        assert.ok(Math.abs(size.x-(zone.width ?? 2*zone.radius))<.0001);
        assert.ok(Math.abs(size.z-(zone.depth ?? 2*zone.radius))<.0001);
        assert.equal(mark.position.x,zone.x);
        assert.equal(mark.position.z,zone.z);
        assert.equal(mark.material.uniforms.progress.value,.6);
      });
      danger.launch();
      danger.update(attack.flight);
      danger.impact();
      danger.update(.12);
      assert.equal(group.visible,true);
      danger.update(.13);
      assert.equal(group.visible,false);
    }
  }
  assert.equal(ids.size,12);
  danger.warn({id:'scout',zones:[{x:1,z:1,radius:.8}],windup:.6,flight:.42});
  danger.update(.3);
  assert.equal(group.children[0].material.uniforms.progress.value,.5);
  danger.launch();
  danger.update(.2);
  assert.equal(group.children[1].visible,false);
});

test('quality reductions are reversible and preserve the shield and warnings',()=>{
  const scene=new THREE.Scene(), vfx=createVFXSystem(scene);
  const vortex=scene.getObjectByName('charge-vortex');
  vfx.updateChargeParticles(true,.7,from);
  vfx.setShieldActive(true,from);
  vfx.danger.warn(planAttack(0,true,from,'frost'));
  for(const eco of [true,false]){
    vfx.setReduced(eco);
    vfx.update(.02);
    assert.equal(vortex.geometry.drawRange.count,eco ? 12 : 24);
    assert.equal(scene.getObjectByName('aegis-shell').visible,true);
    assert.equal(scene.getObjectByName('boss-warnings').visible,true);
  }
  for(const [w,h] of [[390,844],[844,390],[3840,2160]]){
    const low=renderRatio(w,h,3,true), mid=renderRatio(w,h,3), high=renderRatio(w,h,3,false,true);
    assert.ok(low<mid && mid<high);
    assert.ok(w*h*high*high<=2470001);
    assert.ok(w*h*low*low<=850001);
  }
});

test('calm mode keeps the normal framing during shake and finisher requests',()=>{
  function frame(calm,effects){
    const camera=new THREE.PerspectiveCamera(50,16/9,.1,120);
    const fx=createCameraFX(camera);
    fx.setMode('BATTLE');
    fx.setCalm(calm);
    if(effects){
      fx.triggerShake(.75,.45);
      fx.triggerFinisher(2.3,to);
    }
    fx.update(.05);
    return [...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov];
  }
  assert.deepEqual(frame(true,true),frame(false,false));
  assert.notEqual(frame(false,true)[0],frame(true,true)[0]);
});
