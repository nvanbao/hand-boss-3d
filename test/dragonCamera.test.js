import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { stages } from '../src/core/huntCampaign.js';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { arts } from '../src/core/rageSystem.js';

test('ice dragon flies with moving wings and a travelling tail, with the head framed through a full turn',()=>{
  const scene=new THREE.Scene(), rig=createBossRig(scene);
  rig.setBoss(stages[1]);
  const model=rig.group;
  const wings=model.getObjectsByProperty('name','frost-wing');
  assert.equal(wings.length,2);
  const tail=model.getObjectByName('wave-tail').geometry.attributes.position;
  const x=tail.getX(tail.count-1), flap=wings[1].rotation.z;
  rig.setEnraged(true);
  for(let k=0;k<12;k++) rig.update(.05);
  assert.ok(Math.abs(tail.getX(tail.count-1)-x)>.01);
  assert.ok(Math.abs(wings[1].rotation.z-flap)>.05);
  assert.ok(model.getObjectByName('ascension-frost').visible);
  const camera=new THREE.PerspectiveCamera(50,1,.1,120);
  const fx=createCameraFX(camera);
  fx.focusModel(model);
  const point=new THREE.Vector3();
  const bounds=[...model.getObjectsByProperty('name','aurora-sail'),model.getObjectByName('wave-tail')];
  for(const ratio of [.45,.82,1,1.04,1.74,1.98,2.2,2.65]){
    camera.aspect=ratio;
    camera.updateProjectionMatrix();
    for(let j=0;j<20;j++){
      model.rotation.y=j*Math.PI/10;
      rig.update(.1);
      fx.update(.1);
      camera.updateMatrixWorld();
      const head=rig.getAnchor('head').project(camera);
      assert.ok(Math.abs(head.x)<.98 && Math.abs(head.y)<.91);
      for(const mesh of bounds){
        const p=mesh.geometry.attributes.position;
        mesh.updateWorldMatrix(true,false);
        for(let k=0;k<p.count;k+=10){
          point.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld).project(camera);
          assert.ok(Math.abs(point.x)<1 && Math.abs(point.y)<1,mesh.name+' outside viewport '+ratio);
        }
      }
    }
  }
});

test('airborne dragon hides foot contacts and grounded bosses get them back',()=>{
  const rig=createBossRig(new THREE.Scene());
  const shadows=rig.group.getObjectsByProperty('name','foot-shadow');
  assert.equal(shadows.length,2);
  rig.setBoss(stages[1]);
  assert.ok(shadows.every(s=>!s.visible));
  assert.ok(rig.group.getObjectByName('cast-shadow').visible);
  rig.setBoss(stages[0]);
  assert.ok(shadows.every(s=>s.visible));
});

test('dragon pupils stay visible in front and side views and change with rage',()=>{
  const rig=createBossRig(new THREE.Scene());
  rig.setBoss(stages[1]);
  const model=rig.group;
  const head=model.getObjectByName('dragon-skull');
  const eyes=head.getObjectsByProperty('name','frost-iris');
  assert.equal(eyes.length,2);
  const camera=new THREE.PerspectiveCamera(50,1,.1,120);
  const fx=createCameraFX(camera), ray=new THREE.Raycaster();
  const parts=[];
  model.traverseVisible(node=>{ if(node.isMesh) parts.push(node); });
  assert.equal(eyes[0].material.uniforms.fury.value,0);
  for(const detail of [true,false]){
    fx.focusModel(model,detail ? head : null);
    for(const ratio of [.48,1.98]){
      camera.aspect=ratio;
      camera.updateProjectionMatrix();
      for(const yaw of [-.9,-.1,.9]){
        model.rotation.y=yaw;
        for(let i=0;i<8;i++){
          rig.update(.17);
          fx.update(.17);
          camera.updateMatrixWorld();
          model.updateMatrixWorld(true);
          for(const eye of eyes){
            if(Math.sign(eye.position.x)*yaw>.1) continue;
            const pupil=eye.localToWorld(new THREE.Vector3(0,0,.062));
            ray.set(camera.position,pupil.clone().sub(camera.position).normalize());
            assert.ok(ray.intersectObjects(parts,false)[0]?.object===eye,'occluded pupil');
            pupil.project(camera);
            assert.ok(Math.abs(pupil.x)<.95 && Math.abs(pupil.y)<.9);
          }
        }
      }
    }
  }
  rig.setEnraged(true);
  for(let i=0;i<12;i++) rig.update(.1);
  for(const eye of eyes) assert.ok(eye.material.uniforms.fury.value>.9);
});

test('compact view adjusts on rotation, exposes distinct attacks and restores the usual camera',()=>{
  const scene=new THREE.Scene(), vfx=createVFXSystem(scene);
  const player=new THREE.Group(), target=new THREE.Vector3(.35,3.36,-5);
  const camera=new THREE.PerspectiveCamera(50,1,.1,120);
  const fx=createCameraFX(camera);
  fx.setMode('BATTLE');
  player.position.set(-.9,0,2.65);
  player.rotation.y=Math.PI;
  const settle=()=>{
    for(let i=0;i<100;i++) fx.update(.025);
    camera.updateMatrixWorld();
  };
  for(const hero of ['fox','hawk']){
    const art={hero,tier:3,...arts[hero][2]};
    const model=vfx.spirits.start(art,player);
    for(const [width,height] of [[390,620],[844,390],[1731,800]]){
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      fx.resize(width,height);
      settle();
      const baseline=camera.position.clone();
      const frame=fx.frameSpirit(hero,player.position,target);
      if(height<500 || width<500) assert.ok(frame<.6);
      else assert.ok(frame>.85);
      settle();
      assert.ok(camera.position.y>baseline.y);
      for(const pos of [target,player.position]){
        const p=pos.clone().project(camera);
        assert.ok(Math.abs(p.x)<.95 && Math.abs(p.y)<.95);
      }
      vfx.spirits.pulseAttack(1,1);
      vfx.spirits.animate(art,10,player,target,.12,frame);
      assert.ok(model.visible);
      const a=vfx.spirits.origin(0), b=vfx.spirits.origin(1);
      assert.ok(a.distanceTo(b)>.4);
      let hits=0;
      vfx.spawnSpiritBasicAttack(b,target,hero,false,1,()=>hits++);
      if(hero==='fox') assert.ok(scene.getObjectByName('spirit-claws').visible);
      for(let i=0;i<30;i++)vfx.update(.025);
      assert.equal(hits,1);
      assert.equal(scene.getObjectByName('spirit-claws').visible,false);
      fx.clearSpirit();
      settle();
      assert.ok(camera.position.distanceTo(baseline)<.001);
    }
    vfx.spirits.hide();
    assert.equal(vfx.spirits.origin(),null);
  }
});
