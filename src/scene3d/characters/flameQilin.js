import { weaponGrip, cuppedHand } from './weaponGrip.js';
import { createSwordTrail } from './swordTrail.js';
import { createInnerFlame } from './innerFlame.js';
import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { addSpiritEyes } from './spiritEyes.js';
import { createSpiritAuraParticles } from './spiritMaterial.js';
import { createCrimsonSpirit, createCinderVeil, plumeBatch } from './crimsonSpirit.js';
import { createFireMantle, createFireSpiral } from './solarWings.js';
import { flameCrown, flameChest, flameShoulder, flameArm, flameSword, flameLeg } from './crimsonSculpt.js';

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
  const head=joint(torso,'qilin-crown',0,1.454,.146);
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
    smoothMesh(hand,body,side<0 ? b=>weaponGrip(b,side,true) : cuppedHand,'flame-claws');
    return {shoulder,elbow,hand,side};
  });

  const sword=joint(arms[0].hand,'firebrand');
  sword.scale.set(1.02,1.015,1);
  smoothMesh(sword,body,flameSword,'ember-blade');
  plumeBatch(sword,veil,'blade-fire',7,(i,t)=>{
    const y=.29+i*.242+t*.68;
    const x=.191-.021*y*y+.19*t*t;
    return [x,y,.044*Math.sin(i*2),.126*(1-t*t),.008,.052];
  });
  // The open palm carries a small orbiting fire seed. Its position follows
  // the articulated wrist, including during the second, off-hand strike.
  const seed=joint(arms[1].hand,'palm-fire',0,-.264,.275);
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

  const trail=createSwordTrail(root,sword,2.707,-.192);
  const tip=joint(sword,'ember-edge',-.107,2.14,0);
  const grip=new THREE.Quaternion();
  const target=new THREE.Quaternion();
  const bladeEuler=new THREE.Euler(0,0,0,'YXZ');

  function pose(time,pounce=0,burst=false,reach=0,claw=0,mode='idle',phase=0,dt=1/60){
    const force=THREE.MathUtils.clamp(pounce,0,1);
    const power=burst ? 1 : force;
    const breath=Math.sin(time*2.12);
    const cross=mode==='combo1'||mode==='art2'||(mode==='idle'&&claw<0);
    const slam=mode==='combo2'||mode==='art3'||(mode==='idle'&&burst);
    // Signed time separates loading the shoulder from the follow-through.
    // The weapon crosses the target at zero, even during the eight-hit opener.
    const load=force*THREE.MathUtils.smoothstep(-phase,0,.56);
    const follow=force*THREE.MathUtils.smoothstep(phase,0,.52);
    const thrust=force-load-follow;
    const sweep=(cross ? -1 : 1)*(.27*thrust-.72*load+.84*follow);
    const extension=Math.min(.39,reach*.12)*(thrust+.3*follow)-.12*load;
    body.uniforms.uTime.value=time;
    body.uniforms.uMotion.value=power;
    torso.position.y=2.17+.066*breath+(slam ? .28*load-.18*follow : -.078*thrust);
    torso.position.z=extension;
    torso.rotation.set(.273+.028*breath+(slam ? .29 : .15)*thrust-.23*load+.19*follow,
      -.086+.063*Math.sin(time*1.2)+sweep*.79, -.073+.035*Math.sin(time*1.48)-sweep*.08);
    head.rotation.x=-.113-.032*breath-.13*force;
    head.rotation.y=-torso.rotation.y*.61;
    for(const {leg,side} of legs){
      leg.rotation.x=(side<0 ? .36 : -.36)+.052*breath+.33*force-side*.115*(thrust-load);
      leg.rotation.z=side*(.129+.06*force);
    }
    pilot(time,power);
    mantle(time,power);
    spiral(time,power);
    aura.update(time,.29+.6*power);
    seed.rotation.z=-time*1.9-force*1.8;
    seed.rotation.x=.95+.18*breath;
    seed.scale.setScalar(.59+.047*breath+(cross ? .82 : .21)*force);

    for(const {shoulder,elbow,hand,side} of arms){
      const armed=side<0;
      const lead=armed!==cross;
      const drive=(thrust+.68*follow)*(lead ? 1 : .24);
      const draw=lead ? load : 0;
      shoulder.rotation.set(
        (armed ? -.61 : -.22)+.035*breath-drive*(slam ? 1.08 : .94)+draw*(slam ? -1.53 : .44),
        side*(.135-.41*drive+.66*draw-.79*follow),
        side*((armed ? .38 : .56)+.036*breath+(slam ? .21 : .11)*drive+.59*draw)
      );
      elbow.rotation.x=-.83+.68*drive-.53*draw;
      elbow.rotation.z=side*(.045+.072*breath);
      if(armed){
        // Rotate in torso space so elbow flex never sends the blade through the mask.
        // Pitch the edge through a vertical chop or fan it horizontally.
        // Keep the left-hand burst separate from the sword swing.
        const pitch=cross ? -.64+.23*force : slam ? -.64-.86*thrust-2.32*load-.33*follow :
          -.64-.77*thrust-.98*load-.66*follow;
        const yaw=cross ? -.1-.64*force : -.06+.61*thrust-1.36*load+1.26*follow;
        bladeEuler.set(pitch,yaw,2.69+.47*force);
        target.setFromEuler(bladeEuler);
        grip.copy(shoulder.quaternion).multiply(elbow.quaternion).invert().multiply(target);
        hand.quaternion.copy(grip);
      }else hand.rotation.set(-1.12+.94*drive,.17-.41*drive,-.15);
    }
    trail(!cross && force>.15,dt,2);
  }
  pose(0);
  return {
    root,head,source:head,strikes:[arms[0].hand,arms[1].hand],edges:[tip,seed],pose,
    resetTrail:()=>trail(false,1)
  };
}
