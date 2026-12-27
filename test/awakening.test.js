import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createAwakeningArt } from '../src/ui/awakeningArt.js';
import { createSpiritForms } from '../src/scene3d/spiritForms.js';
import { createAbyssOverlord } from '../src/scene3d/characters/abyssOverlord.js';

test('Susanoo pauses combat only while visible, supports skip and waits for preview art',t=>{
  const originalDocument=globalThis.document, originalImage=globalThis.Image;
  const images=[];
  let calm=false;
  const node={
    dataset:{}, style:{setProperty(key,value){node[key]=value;}}, classList:{add(){},remove(){},contains(){return calm;}},
    querySelector:()=>node, setAttribute(){}, replaceChildren(){}, appendChild(){}
  };
  globalThis.document={createElement:()=>node};
  globalThis.Image=class {constructor(){images.push(this);}};
  const art=createAwakeningArt(node);
  t.after(()=>{
    art.reset();
    globalThis.document=originalDocument;
    globalThis.Image=originalImage;
  });
  art.prepare('fox');
  assert.equal(images.length,0);
  art.prepare('flame');
  assert.equal(art.play('flame'),false);
  assert.equal(art.rate,1);
  assert.equal(images.length,1);
  assert.equal(art.paused,false);
  assert.equal(images[0].src,'/art/susanoo.jpg');
  assert.equal(art.play('flame',true),true);
  assert.equal(art.paused,false);
  art.reset();
  assert.equal(images[0].onload,null);
  art.play('flame',true);
  Object.assign(images[0],{naturalWidth:2000,complete:true});
  images[0].onload();
  assert.equal(node['--shot-duration'],'4000ms');
  assert.equal(art.paused,true);
  node.onclick();
  assert.equal(art.paused,false);
  assert.equal(art.play('flame'),true);
  assert.equal(node['--shot-duration'],'3000ms');
  assert.equal(art.paused,true);
  art.reset();
  assert.equal(art.paused,false);
  art.prepare('abyss');
  Object.assign(images[1],{naturalWidth:1672,complete:true});
  assert.ok(art.play('abyss'));
  assert.ok(art.rate>0 && art.rate<1);
  assert.equal(art.paused,false);
  art.reset();
  assert.equal(art.rate,1);
  calm=true;
  assert.equal(art.play('flame'),false);
  assert.equal(art.rate,1);
});

test('ignition stays fixed while dashing and clears on an interrupted transformation',()=>{
  const scene=new THREE.Scene();
  const forms=createSpiritForms(scene);
  const actor=new THREE.Group();
  const art={hero:'flame',tier:3,duration:120,hits:[[.82,130]]};
  actor.position.set(2,0,3);
  const spirit=forms.start(art,actor);
  const ground=scene.getObjectByName('awakening-rift');
  assert.ok(spirit.getObjectByName('spirit-window').material.transparent);
  actor.position.x=-3;
  forms.animate(art,.44,actor,null,.02);
  assert.equal(ground.position.x,2);
  assert.ok(ground.visible);
  forms.hide();
  assert.equal(ground.visible,false);
  forms.start(art,actor);
  forms.animate(art,2,actor,null,.02);
  assert.equal(ground.visible,false);
  assert.equal(scene.getObjectsByProperty('name','awakening-rift').length,1);
});

test('six wing fans share two meshes and the mask resets after rage',()=>{
  const boss=createAbyssOverlord(new THREE.Scene());
  const mask=boss.root.getObjectByName('sovereign-mask');
  const panels=mask.geometry.attributes.energy.array;
  assert.ok(panels.includes(-9) && panels.includes(-16));
  const wings=boss.root.getObjectsByProperty('name','abyss-wing-mesh');
  assert.equal(wings.length,2);
  for(const wing of wings){
    for(const tag of [-2,-3,-4]) assert.ok(wing.geometry.attributes.energy.array.includes(tag));
  }
  for(const rage of [0,1,0]){
    boss.update({time:1,dt:.05,rage,windup:0,action:{side:1,hit:0}});
    assert.equal(mask.material.uniforms.phase.value,rage);
  }
});
