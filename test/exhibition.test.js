import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { heroes,stages } from '../src/core/huntCampaign.js';
import { createPlayerRig } from '../src/scene3d/playerRig.js';
import { createBossRig } from '../src/scene3d/bossRig.js';
import { createCameraFX } from '../src/scene3d/cameraFX.js';
import { createSpiritForms } from '../src/scene3d/spiritForms.js';
import { createShowcasePerformance } from '../src/scene3d/showcasePerformance.js';

function setup(){
  const scene=new THREE.Scene();
  const playerRig=createPlayerRig(scene);
  const bossRig=createBossRig(scene);
  const spirits=createSpiritForms(scene);
  const camera=new THREE.PerspectiveCamera(50,1,.1,120);
  const cameraFX=createCameraFX(camera);
  const hits=[];
  const demo=createShowcasePerformance({playerRig,bossRig,spirits,cameraFX,
    onContact:(kind,id,step)=>hits.push([kind,id,step])});
  function tick(){
    demo.update(1/30);
    if(playerRig.group.visible) playerRig.update(1/30);
    if(bossRig.group.visible) bossRig.update(1/30);
  }
  function select(item,kind){
    demo.hide();
    spirits.hide();
    playerRig.group.visible=kind==='hero';
    bossRig.group.visible=kind==='boss';
    const actor=kind==='boss' ? bossRig.group : playerRig.group;
    if(kind==='boss'){
      bossRig.setBoss(item);
      bossRig.setEnraged(true);
    }else playerRig.setHero(item);
    actor.rotation.y=kind==='spirit' ? -.55 : -.32;
    const model=kind==='spirit' ? spirits.start({hero:item.id,tier:3},actor) : actor;
    demo.show(model,item.id,kind,item.color ?? 0x54efff);
    cameraFX.focusModel(model,null,true);
    return model;
  }
  return {scene,camera,cameraFX,playerRig,bossRig,demo,tick,select,hits};
}

test('flame selection fits the glaive and fire mantle through a turn and the preview combo',()=>{
  const {camera,cameraFX,playerRig,demo,tick,select}=setup();
  const hero=heroes.find(item=>item.id==='flame');
  const matrix=new THREE.Matrix4(), vertex=new THREE.Vector3();
  for(const kind of ['hero','spirit']){
    const model=select(hero,kind);
    cameraFX.focusModel(model);
    const inspect=()=>{
      model.updateMatrixWorld(true);
      for(const aspect of [.46,.68,1.1,1.5,16/9,1.98]){
        camera.aspect=aspect;
        camera.updateProjectionMatrix();
        cameraFX.update(1/30);
        camera.updateMatrixWorld();
        model.traverseVisible(part=>{
          if(!part.isMesh || (part.material.transparent && !part.geometry.attributes.phase)) return;
          matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(part.matrixWorld);
          const vertices=part.geometry.attributes.position;
          for(let i=0;i<vertices.count;i+=3){
            vertex.fromBufferAttribute(vertices,i).applyMatrix4(matrix);
            if(!(Math.abs(vertex.x)<1 && Math.abs(vertex.y)<1 && Math.abs(vertex.z)<1)){
              throw new Error(kind+' outside selection at '+aspect+' on '+part.parent.name);
            }
          }
        });
      }
    };
    for(let j=0;j<24;j++){
      playerRig.group.rotation.y=j*Math.PI/12;
      tick();
      inspect();
    }
    playerRig.group.rotation.y=kind==='hero' ? .16 : .32;
    demo.play();
    for(let j=0;j<82;j++){
      tick();
      if(j%3===0) inspect();
    }
  }
  cameraFX.setMode('BATTLE');
  assert.equal(camera.view.enabled,false);
  assert.equal(camera.near,.1);
});

test('blood emperor wing tips stay visible on a full turn in both phases',()=>{
  const {camera,cameraFX,bossRig,select,tick}=setup();
  const model=select(stages.find(stage=>stage.id==='abyss'),'boss');
  cameraFX.focusModel(model);
  const wings=model.getObjectsByProperty('name','abyss-wing-mesh');
  assert.equal(wings.length,2);
  const point=new THREE.Vector3();
  for(const rage of [false,true]){
    bossRig.setEnraged(rage);
    for(let j=0;j<45;j++) tick();
    for(let i=0;i<36;i++){
      model.rotation.y=i*Math.PI/18;
      tick();
      model.updateMatrixWorld(true);
      for(const aspect of [.46,.68,1.1,1.5,16/9,1.98]){
        camera.aspect=aspect;
        camera.updateProjectionMatrix();
        cameraFX.update(1/30);
        camera.updateMatrixWorld();
        for(const wing of wings){
          const vertices=wing.geometry.attributes.position;
          for(let j=0;j<vertices.count;j+=3){
            point.fromBufferAttribute(vertices,j);
            const tag=wing.geometry.attributes.energy.getX(j);
            if(tag===-2) point.y+=Math.abs(point.x)*(.062+.14*Number(rage));
            point.applyMatrix4(wing.matrixWorld).project(camera);
            assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1,
              'Wing clipped at aspect '+aspect+' frame '+i);
          }
        }
      }
    }
  }
});

test('all performances resolve once and keep the solid models in frame',()=>{
  const {camera,cameraFX,demo,tick,select,hits}=setup();
  const matrix=new THREE.Matrix4(), point=new THREE.Vector3();
  for(const kind of ['hero','spirit','boss']) for(const item of kind==='boss' ? stages : heroes){
    const model=select(item,kind);
    hits.length=0;
    demo.play();
    for(let i=0;i<85;i++){
      tick();
      if(i===12) demo.play(); // repeated clicks do not restart the combo
      if(i%4!==0) continue;
      model.updateMatrixWorld(true);
      for(const aspect of [.46,1,16/9]){
        camera.aspect=aspect;
        camera.updateProjectionMatrix();
        cameraFX.update(1/30);
        camera.updateMatrixWorld();
        model.traverseVisible(part=>{
          if(!part.isMesh || part.material.transparent) return;
          matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(part.matrixWorld);
          const vertices=part.geometry.attributes.position;
          for(let j=0;j<vertices.count;j+=9){
            point.fromBufferAttribute(vertices,j).applyMatrix4(matrix);
            if(!(Math.abs(point.x)<1 && Math.abs(point.y)<1 && Math.abs(point.z)<1)){
              throw new Error(kind+' '+item.id+' clipped at aspect '+aspect+' frame '+i);
            }
          }
        });
      }
    }
    assert.equal(demo.playing,false);
    const steps=kind==='boss' ? [0] : [0,1,2];
    assert.deepEqual(hits,steps.map(step=>[kind,item.id,step]));
  }
});

test('close-ups keep both spirit pupils visible head-on and the near pupil in profile',()=>{
  const {camera,cameraFX,playerRig,tick,select}=setup();
  for(const hero of heroes){
    const root=select(hero,'spirit');
    const eyes=root.getObjectByName('spirit-irises');
    const parts=root.getObjectsByProperty('isMesh',true).filter(m=>!m.material.transparent);
    const vertices=eyes.geometry.attributes.position;
    cameraFX.focusModel(root,eyes.parent,true);
    for(const angle of [0,.85,-.85]){
      playerRig.group.rotation.y=angle;
      tick();
      cameraFX.update(.04);
      camera.updateMatrixWorld();
      root.updateMatrixWorld(true);
      for(const side of [-1,1]){
        if(side*angle>0) continue;
        const index=Math.floor(vertices.count*(side<0 ? .25 : .75));
        const target=new THREE.Vector3().fromBufferAttribute(vertices,index).applyMatrix4(eyes.matrixWorld);
        const ndc=target.project(camera);
        assert.ok(Math.abs(ndc.x)<.96 && Math.abs(ndc.y)<.92);
        const ray=new THREE.Raycaster();
        ray.setFromCamera(ndc,camera);
        assert.equal(ray.intersectObjects(parts,false)[0]?.object.name,'spirit-irises');
      }
    }
  }
});

test('leaving mid-attack clears preview meshes and cannot queue another contact',()=>{
  const {scene,cameraFX,demo,tick,select,hits}=setup();
  const model=select(stages[1],'boss');
  demo.play();
  for(let i=0;i<14;i++) tick();
  demo.hide();
  for(let i=0;i<90;i++) tick();
  assert.equal(hits.length,0);
  assert.equal(scene.getObjectByName('celestial-stage').visible,false);
  assert.equal(scene.getObjectByName('exhibition-effects').visible,false);
  cameraFX.setCalm(true);
  demo.show(model,'frost','boss',stages[1].color);
  demo.play();
  for(let i=0;i<85;i++) tick();
  assert.equal(hits.length,1);
  assert.equal(scene.getObjectsByProperty('name','exhibition-effects').length,1);
  const floor=scene.getObjectByName('celestial-stage').children[0];
  assert.equal(floor.material.uniforms.pulse.value,0);
});

test('armor and cloth are reused and movement from the last battle is cleared',()=>{
  const {playerRig}=setup();
  for(const hero of heroes) playerRig.setHero(hero);
  const count=playerRig.group.getObjectsByProperty('isMesh',true).length;
  const cloth=playerRig.group.getObjectByName('brocade-streamers');
  for(const hero of heroes){
    playerRig.setHero(hero);
    playerRig.setMotion({x:4,z:-2,vx:5,vz:-1},{x:0,z:0});
    playerRig.setGuarding(true);
    playerRig.resetPreviewPose();
    playerRig.update(.05);
    assert.equal(playerRig.group.position.x,-.9);
    assert.equal(playerRig.group.getObjectsByProperty('isMesh',true).length,count);
    assert.equal(cloth.material.uniforms.styleId.value,hero.id==='flame' ? 2 : Number(hero.id==='hawk'));
    assert.ok(cloth.geometry.attributes.position.array.every(Number.isFinite));
  }
});
