import { createSolarBow } from './solarBow.js';
import { createInnerFlame } from './innerFlame.js';
import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { addSpiritEyes } from './spiritEyes.js';
import { createSpiritAuraParticles } from './spiritMaterial.js';
import { createCrimsonSpirit, createCinderVeil, plumeBatch } from './crimsonSpirit.js';
import { createFireMantle, createFireSpiral } from './solarWings.js';
import { flameCrown, flameChest, flameShoulder, flameArm, flameLeg, flameMantlet } from './crimsonSculpt.js';

export function createFlameQilin(scene) {
  const root=joint(scene,'flame-ashura');
  const body=createCrimsonSpirit();
  const veil=createCinderVeil(body.uniforms);
  const torso=joint(root,'ashura-torso',0,2.17,0);
  const shell=body.clone();
  shell.uniforms=body.uniforms;
  shell.defines.SPIRIT_SHELL=1;
  smoothMesh(torso,shell,flameChest,'crimson-cuirass');
  const pilot=createInnerFlame(torso,body);
  const legs=[-1,1].map(side=>{
    const leg=joint(torso,'flight-leg',.215*side,0,0);
    smoothMesh(leg,body,b=>flameLeg(b,side),'fire-greave');
    return {leg,side};
  });
  const head=joint(torso,'qilin-crown',0,1.454,.066);
  head.scale.setScalar(1.08);
  smoothMesh(head,body,flameCrown,'flame-mask');
  addSpiritEyes(head,body,true,'ember');
  const mantle=createFireMantle(torso,body,veil);
  const spiral=createFireSpiral(root,veil);
  const aura=createSpiritAuraParticles(root,0xff2613,0xff9438,58);
  plumeBatch(head,veil,'crown-fire',7,(i,t)=>{
    const s=i/3-1;
    return [s*(.178+.49*t)+.07*Math.sin(t*7+i),.16+t*(.92-.28*Math.abs(s)),
      -.18-.64*t,.145*(1-t*t),.034*s,.032];
  });

  const arms=[-1,1].map(side=>{
    const shoulder=joint(torso,'ashura-shoulder',side*.714,.948,0);
    const elbow=joint(shoulder,'ashura-elbow',side*.127,-.61,.05);
    const hand=joint(elbow,'ashura-hand',0,-.657,.164);
    smoothMesh(shoulder,body,b=>flameShoulder(b,side),'flame-pauldron');
    smoothMesh(elbow,body,b=>flameArm(b,side),'flame-bracer');
    const pad=joint(torso,'sun-mantlet',side*.714,.948,0);
    smoothMesh(pad,body,b=>flameMantlet(b,side),'sun-plates');
    return {shoulder,elbow,hand,side};
  });

  const bow=createSolarBow(arms,body);
  const rest=arms[1].hand.getObjectByName('arrow-rest');

  function pose(time,pounce=0,burst=false,reach=0,claw=0,mode='idle',phase=0,dt=1/60,preview=false,drop=0){
    const force=THREE.MathUtils.clamp(pounce,0,1);
    const power=burst ? 1 : force;
    const breath=Math.sin(time*2.12);
    const draw=force*(1-THREE.MathUtils.smoothstep(phase,-.14,.12));
    body.uniforms.uTime.value=time;
    body.uniforms.uMotion.value=power;
    torso.position.y=2.17+.066*breath+.096*draw;
    torso.position.z=.1*force;
    // Turn side-on and hold alignment through the release. A lighter
    // basic shot must still point at the same target as a full draw.
    const align=THREE.MathUtils.smoothstep(force,0,1);
    const bank=preview ? .37*force : 1.28*align;
    const slope=mode==='combo1' || mode==='art2' ? 0 : drop;
    torso.rotation.set(.095+.018*breath+slope*align,-.12-bank,.035*breath-.04*draw);
    head.rotation.x=-.085-.032*breath+.093*draw;
    head.rotation.y=.359+(preview ? .289 : .84)*force;
    for(const {leg,side} of legs){
      leg.rotation.x=(side<0 ? .36 : -.36)+.052*breath+.33*force-side*.115*(force-draw);
      leg.rotation.z=side*(.129+.06*force);
    }
    pilot(time,power);
    mantle(time,power);
    spiral(time,power);
    aura.update(time,.29+.6*power);
    bow(time,force,phase,mode);
  }
  pose(0);
  return {
    root,head,source:rest,strikes:[arms[0].hand,arms[1].hand],edges:[rest,rest],pose
  };
}
