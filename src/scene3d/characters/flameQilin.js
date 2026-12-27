import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { addSpiritEyes } from './spiritEyes.js';
import { createSpiritAuraParticles } from './spiritMaterial.js';
import { createCrimsonSpirit, createCinderVeil, plumeBatch } from './crimsonSpirit.js';
import { createFireMantle, createFireSpiral } from './solarWings.js';
import { flameCrown, flameChest, flameShoulder, flameArm, flameHand, flameSword } from './crimsonSculpt.js';

export function createFlameQilin(scene) {
  const root=joint(scene,'flame-ashura');
  const body=createCrimsonSpirit();
  const veil=createCinderVeil(body.uniforms);
  const torso=joint(root,'ashura-torso',0,1.87,0);
  smoothMesh(torso,body,flameChest,'crimson-cuirass');
  const heart=joint(torso,'ember-heart',0,.898,.483);
  smoothMesh(heart,body,b=>{
    b.orb(0,0,0,.085,.166,.085,0xff722d,1);
    for(const side of [-1,1]){
      b.tube([[0,-.335,.008],[side*.147,-.035,.036],[side*.092,.204,0],[side*.179,.361,-.072]],
        [.004,.037,.026,.003],{radialSegs:7,tubularSegs:15,colorFn:()=>0xf93313,energyFn:t=>.45+.38*t});
    }
  },'heart-fire');
  const head=joint(torso,'qilin-crown',0,1.558,.09);
  smoothMesh(head,body,flameCrown,'flame-mask');
  addSpiritEyes(head,body,true,'ember');
  const mantle=createFireMantle(torso,veil);
  const spiral=createFireSpiral(root,veil);
  const aura=createSpiritAuraParticles(root,0xff2613,0xff9438,58);
  plumeBatch(head,veil,'crown-fire',7,(i,t)=>{
    const s=i/3-1;
    return [s*(.178+.49*t)+.07*Math.sin(t*7+i),.16+t*(.92-.28*Math.abs(s)),
      -.18-.64*t,.145*(1-t*t),.034*s,.032];
  });

  const arms=[-1,1].map(side=>{
    const shoulder=joint(torso,'ashura-shoulder',side*.844,1.054,0);
    const elbow=joint(shoulder,'ashura-elbow',side*.127,-.61,.05);
    const hand=joint(elbow,'ashura-hand',0,-.657,.164);
    smoothMesh(shoulder,body,b=>flameShoulder(b,side),'flame-pauldron');
    smoothMesh(elbow,body,b=>flameArm(b,side),'flame-bracer');
    smoothMesh(hand,body,b=>flameHand(b,side>0),'flame-claws');
    return {shoulder,elbow,hand,side};
  });

  const sword=joint(arms[1].hand,'firebrand',0,-.112,.052);
  sword.scale.y=.87;
  smoothMesh(sword,body,flameSword,'ember-blade');
  plumeBatch(sword,veil,'blade-fire',7,(i,t)=>{
    const y=.17+i*.258+t*.68;
    const x=.086*Math.sin(y*1.7)-.32*t*t;
    return [x,y,.044*Math.sin(i*2),.126*(1-t*t),.008,.052];
  });
  // The open palm carries a small orbiting fire seed. Its position follows
  // the articulated wrist, including during the second, off-hand strike.
  const seed=joint(arms[0].hand,'palm-fire',0,-.176,.365);
  smoothMesh(seed,body,b=>{
    b.orb(0,0,0,.118,.118,.118,0xffc872,1);
    for(let i=0;i<3;i++){
      const path=Array.from({length:11},(_,j)=>{
        const a=i*Math.PI*2/3+j*.273, r=.165+j*.018;
        return [r*Math.cos(a),r*Math.sin(a),.098*Math.sin(a*2)];
      });
      b.tube(path,[.004,.036,.022,.003],{radialSegs:6,tubularSegs:16,
        colorFn:()=>0xff4213,energyFn:t=>1-t*.64});
    }
  },'fire-seed');
  plumeBatch(seed,veil,'palm-trails',5,(i,t)=>{
    const a=i*1.257+2*t, r=.064+t*.325;
    return [r*Math.cos(a),r*Math.sin(a),t*.24,.105*(1-t),.052,.065*(1-t)];
  });

  const grip=new THREE.Quaternion();
  const target=new THREE.Quaternion();
  const bladeEuler=new THREE.Euler(0,0,0,'YXZ');

  function pose(time,pounce=0,burst=false,reach=0,claw=0,mode='idle'){
    const force=THREE.MathUtils.clamp(pounce,0,1);
    const power=burst ? 1 : force;
    const breath=Math.sin(time*2.12);
    const cross=mode==='combo1'||mode==='art2'||(mode==='idle'&&claw<0);
    const slam=mode==='combo2'||mode==='art3'||(mode==='idle'&&burst);
    const sweep=cross ? -force : force;
    const extension=Math.min(.22,reach*.07)*force;
    body.uniforms.uTime.value=time;
    body.uniforms.uMotion.value=power;
    torso.position.y=1.87+.066*breath+(slam ? .13 : -.078)*force;
    torso.position.z=extension;
    torso.rotation.set(.037+.017*breath+(slam ? .275 : .128)*force,
      -.086+.063*Math.sin(time*1.2)+sweep*.46, .026*Math.sin(time*1.48)-sweep*.08);
    head.rotation.x=-.027-.032*breath-.13*force;
    head.rotation.y=-torso.rotation.y*.61;
    heart.scale.setScalar(1+.065*Math.sin(time*4)+power*.25);
    mantle(time,power);
    spiral(time,power);
    aura.update(time,.29+.6*power);
    seed.rotation.z=-time*1.9-force*1.8;
    seed.rotation.x=.95+.18*breath;
    seed.scale.setScalar(.9+.047*breath+(cross ? .49 : .18)*force);

    for(const {shoulder,elbow,hand,side} of arms){
      const armed=side>0;
      const lead=armed!==cross;
      const drive=force*(lead ? 1 : .38);
      shoulder.rotation.set(
        (armed?-.18:-.39)+.035*breath-drive*(slam?1.56:1.15),
        side*(.135-.45*drive),
        side*(.31+.036*breath+(slam ? .21 : .11)*drive)
      );
      elbow.rotation.x=(armed?-.67:-1.07)+.43*drive;
      elbow.rotation.z=side*(.045+.072*breath);
      if(armed){
        // Rotate in torso space so elbow flex never sends the blade through the mask.
        bladeEuler.set(-.43-.91*force,-.27-1.15*sweep,-2.47+(slam?2.53:1.79)*force);
        target.setFromEuler(bladeEuler);
        grip.copy(shoulder.quaternion).multiply(elbow.quaternion).invert().multiply(target);
        hand.quaternion.copy(grip);
      }else hand.rotation.set(1.18-.4*force,.1-.34*drive,-.22);
    }
  }
  pose(0);
  return {root,head,source:head,strikes:[arms[1].hand,arms[0].hand],pose};
}
