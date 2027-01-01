import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFlameQilin } from '../src/scene3d/characters/flameQilin.js';
import { createAbyssOverlord } from '../src/scene3d/characters/abyssOverlord.js';

const world = obj => obj.getWorldPosition(new THREE.Vector3());

test('both fire guardian eyes are exposed across the iris, not just the center', () => {
  const { root } = createFlameQilin(new THREE.Scene());
  root.updateMatrixWorld(true);
  const eyes = root.getObjectByName('spirit-irises');
  const mask = root.getObjectByName('flame-mask');
  const { position, uv } = eyes.geometry.attributes;
  const ray = new THREE.Raycaster();
  const samples = [0, 0];
  for (let i = 0; i < uv.count; i++) {
    if (Math.abs(uv.getX(i)) > .4 || Math.abs(uv.getY(i)) > .01) continue;
    const point = new THREE.Vector3().fromBufferAttribute(position, i);
    samples[Number(point.x > 0)]++;
    ray.set(eyes.localToWorld(point).add(new THREE.Vector3(0, 0, 2)), new THREE.Vector3(0, 0, -1));
    assert.equal(ray.intersectObjects([eyes, mask])[0]?.object.name, eyes.name);
  }
  assert.ok(samples.every(n => n >= 5));
});

test('draw fingers, bow tips and moving string meet until the release', () => {
  const rig=createFlameQilin(new THREE.Scene());
  const [draw,grip]=rig.strikes;
  const nock=grip.getObjectByName('bow-nock');
  const cords=grip.getObjectsByProperty('name','bowstring');
  assert.equal(cords.length,2);
  for(const mode of ['combo0','combo1','combo2','art1','art2','art3']){
    for(let i=0;i<=30;i++){
      const phase=i/15-1;
      rig.pose(1,1-Math.abs(phase),false,1,1,mode,phase);
      const target=world(nock);
      if(phase<-.12) assert.ok(target.distanceTo(world(draw))<1e-5);
      for(const cord of cords){
        assert.ok(cord.localToWorld(new THREE.Vector3(0,1,0)).distanceTo(target)<1e-5);
      }
    }
  }
});

test('both hands stay on one scythe through the entrance, wind-up and cut', () => {
  const rig=createAbyssOverlord(new THREE.Scene());
  const [front,rear]=rig.root.getObjectsByProperty('name','abyss-blade');
  assert.equal(rig.root.getObjectByName('thorn-saber'),undefined);
  const bracers=rig.root.getObjectByName('blood-vambraces');
  const matrix=new THREE.Matrix4(), point=new THREE.Vector3();
  const vertices=front.getObjectByName('crescent-scythe').geometry.attributes.position;
  for(const side of [-1,1]) for(let i=0;i<=120;i++){
    const hit=i>60 ? Math.sin((i-60)*Math.PI/60) : 0;
    const intro=i<=30 ? {swing:i/30,fold:1-i/30} : {};
    rig.update({time:i/60,dt:1/60,rage:Number(side>0),strike:hit>0,
      windup:i>30 && i<=60 ? (i-30)/30 : 0,action:{hit,side,intro}});
    rig.root.updateMatrixWorld(true);
    assert.ok(front.localToWorld(point.set(0,-1.06,0)).distanceTo(world(rear))<1e-5);
    for(const [j,hand] of [front,rear].entries()){
      const wrist=hand.getObjectByName('reaper-fist');
      const arm=world(hand).sub(world(hand.parent)).normalize();
      const palm=point.set(0,0,1).transformDirection(wrist.matrixWorld);
      assert.ok(arm.dot(palm)>.45);
      bracers.getMatrixAt(j,matrix);
      point.set(0,-.56,.179).applyMatrix4(matrix).applyMatrix4(bracers.matrixWorld);
      assert.ok(point.distanceTo(world(hand))<1e-5);
    }
    const head=world(rig.head);
    for(let j=0;j<vertices.count;j+=5){
      point.fromBufferAttribute(vertices,j).applyMatrix4(front.matrixWorld);
      assert.ok(point.distanceTo(head)>.5);
    }
  }
});

test('the drawing arm lines up with the arrow and the string clears the face', () => {
  const rig=createFlameQilin(new THREE.Scene());
  const [draw,grip]=rig.strikes;
  const nock=grip.getObjectByName('bow-nock');
  const fingers=draw.getObjectByName('string-fingers');
  const cords=grip.getObjectsByProperty('name','bowstring');
  const ray=new THREE.Raycaster();
  for(const preview of [false,true]) for(const mode of ['combo0','combo1','art3']){
    for(const phase of [-1,-.6,-.2,0,.2,1]){
      const force=Math.min(1,1.2-Math.abs(phase));
      rig.pose(1,force,false,1,1,mode,phase,1/60,preview);
      rig.root.updateMatrixWorld(true);
      for(const cord of cords){
        const origin=world(cord);
        const delta=world(nock).sub(origin);
        ray.far=delta.length();
        ray.set(origin,delta.normalize());
        assert.equal(ray.intersectObject(rig.head,true).length,0);
      }
      if(phase===-.2){
        const axis=new THREE.Vector3(1,0,0).transformDirection(grip.matrixWorld);
        const arm=world(draw).sub(world(draw.parent)).normalize();
        assert.ok(arm.dot(axis)>.85);
        assert.ok(world(grip).distanceTo(world(draw))>2);
        assert.equal(Math.abs(fingers.rotation.y),0);
      }else if(phase===.2){
        assert.ok(world(nock).distanceTo(world(draw))>1);
        assert.ok(Math.abs(fingers.rotation.y)>.9);
      }
    }
  }
});

test('both luminous pupils of the blood emperor are visible through the mask', () => {
  const {root}=createAbyssOverlord(new THREE.Scene());
  root.updateMatrixWorld(true);
  const mask=root.getObjectByName('sovereign-mask');
  const forward=new THREE.Vector3(0,0,-1).transformDirection(mask.matrixWorld);
  for(const side of [-1,1]){
    const origin=mask.localToWorld(new THREE.Vector3(.131*side,.057,.8));
    const [hit]=new THREE.Raycaster(origin,forward).intersectObject(mask,false);
    assert.equal(mask.geometry.attributes.energy.getX(hit.face.a),2);
  }
});
