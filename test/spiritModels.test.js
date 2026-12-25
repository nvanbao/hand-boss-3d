import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createVFXSystem } from '../src/scene3d/vfxSystem.js';
import { createRealmUltimate } from '../src/core/realmUltimate.js';
import { arts } from '../src/core/rageSystem.js';

test('animal forms animate, share preview geometry, and hide after the combo',()=>{
  const scene=new THREE.Scene();
  const vfx=createVFXSystem(scene);
  const player=new THREE.Group(), target=new THREE.Vector3(1,3,-5);
  for(const hero of ['hawk','fox']){
    const art={hero,tier:3,...arts[hero][2]};
    const model=vfx.spirits.start(art,player);
    vfx.spirits.preview(.05,player);
    const from=vfx.spirits.origin();
    vfx.spirits.animate(art,.74,player,target);
    assert.ok(from.distanceTo(vfx.spirits.origin())>.03);
    assert.equal(model.getObjectsByProperty('name',hero==='fox'?'comet-tail':'storm-wing').length,
      hero==='fox'?7:2);
    for(const mesh of model.getObjectsByProperty('isMesh',true)){
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    }
    vfx.spiritVolley(from,target,art,0);
    vfx.spiritImpact(target,hero==='fox',true);
    vfx.update(.35);
    vfx.spirits.hide();
    assert.equal(model.visible,false);
    assert.equal(vfx.spirits.start(art,player),model);
    vfx.spirits.hide();
  }
});

test('five elemental fields reuse the same finite geometry and clear between matches',()=>{
  const scene=new THREE.Scene(),vfx=createVFXSystem(scene);
  const group=scene.getObjectByName('realm-ultimate');
  const meshes=group.getObjectsByProperty('isMesh',true);
  for(const id of ['sand','frost','oni','storm','void']){
    const hazard=createRealmUltimate();
    for(let i=0;i<90;i++){
      const field=hazard.update(.1,id,{x:0,z:1,invulnerable:true},true,false,()=>{});
      vfx.drawRealm(field);
      assert.equal(group.visible,!!field);
    }
    for(const mesh of meshes) assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    vfx.drawRealm(null);
    assert.equal(group.visible,false);
    assert.equal(group.getObjectsByProperty('isMesh',true).length,6);
  }
});
