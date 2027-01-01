import { createSolarVolley } from './solarVolley.js';
import * as THREE from 'three';
import { planAttack } from '../core/bossPatterns.js';
import { createShowcaseStage } from './showcaseStage.js';
import { createImpactWaves } from './impactWaves.js';
import { createLightningChannels } from './lightningChannels.js';
import { createCombatParticles } from './combatParticles.js';
import { createSpiritClaws } from './spiritClaws.js';
import { createElementalStrikes } from './elementalStrikes.js';

// Isolated from the battle clock, hit callbacks, AI, and the player's inventory.
// A single simulation timeline drives both the attack pose and the visible impact.
export function createShowcasePerformance({playerRig,bossRig,spirits,cameraFX,graphics,onContact}) {
  const scene=playerRig.group.parent;
  const stage=createShowcaseStage(scene);
  const fx=new THREE.Group();
  fx.name='exhibition-effects';
  fx.visible=false;
  scene.add(fx);
  const arrows=createSolarVolley(fx);
  let waves,lightning,particles,claws,strikes,columns;
  let actor=null,age=0,beat=-1,contact=-1,playing=false;
  const pose={force:0,step:0};
  const columnsZone={width:.78,depth:3.05,x:0,z:0};
  const beats=[.08,.78,1.48];

  function prepare(){
    if(waves) return;
    waves=createImpactWaves(fx);
    lightning=createLightningChannels(fx);
    particles=createCombatParticles(fx);
    claws=createSpiritClaws(fx);
    strikes=createElementalStrikes();
    columns=Array.from({length:2},()=>{
      const mesh=new THREE.Mesh(strikes.rock,strikes.impact);
      fx.add(mesh);
      return mesh;
    });
  }
  function advance(dt){
    arrows.update(dt);
    waves.update(dt);
    lightning.update(dt);
    particles.update(dt);
    claws.update(dt);
  }
  function stop(){
    if(playing){
      if(actor.kind==='boss') bossRig.setState('idle');
      else if(actor.kind==='hero') playerRig.setState('idle');
      advance(2);
    }
    cameraFX.setPreviewAction(0);
    fx.visible=playing=false;
    pose.force=age=0;
    beat=contact=-1;
  }
  function point(x,y,z){
    return actor.model.localToWorld(new THREE.Vector3(x,y,z));
  }
  function play(){
    if(!actor || playing) return;
    prepare();
    const reduced=!!graphics?.reduced;
    particles.setReduced(reduced);
    waves.setReduced(reduced);
    columns.forEach(m=>{m.visible=false;});
    if(actor.kind==='boss'){
      bossRig.setState('telegraph',0,actor.move.id);
      if(actor.id!=='storm') columns.forEach((m,i)=>{
        strikes.prepare(m,actor.move.id,columnsZone,i);
        m.position.copy(point(i ? 1.12 : -1.12,.03,.28));
        m.rotation.y=actor.model.rotation.y+(i ? .33 : -.33);
      });
    }
    fx.visible=playing=true;
    age=pose.force=0;
    beat=contact=-1;
  }

  function hit(index){
    stage.pulse();
    const {kind,id,color,model}=actor;
    const side=index===1 ? 1 : -1;
    const final=index===2;
    onContact?.(kind,id,index);
    const gold=0xffbd63;
    if(kind==='boss'){
      const core=bossRig.getAnchor();
      const edge=point(0,.055,1.08);
      waves.ring(edge,color,7,.69,true);
      waves.halo(core,color,3.4,.72,.34,.22);
      for(const sign of [-1,1]){
        const impact=point(sign*1.05,.24,.91);
        particles.spawnSparks(impact,color,18);
        if(id==='storm'){
          lightning.lightning(impact.clone().setY(11),impact,color,.16,.57,sign);
          lightning.pillar(impact,0x89eaff,.58,10,.62);
        }else if(id==='frost'){
          const mouth=model.getObjectByName('dragon-skull').localToWorld(new THREE.Vector3(0,-.16,1));
          lightning.lightning(mouth,impact,0x9deaff,.059,.51,sign);
        }else if(id==='void'){
          waves.slash(core,impact,gold,sign*.8,2.1,.51);
        }else if(id==='oni' || id==='abyss'){
          lightning.pillar(impact,id==='abyss' ? 0xff2846 : 0xff6221,.88,id==='abyss' ? 8.5 : 6,.6);
          if(id==='abyss') waves.slash(core,impact,0xff4928,sign*.76,2.35,.5);
        }
      }
      if(id==='storm') lightning.lightning(core.clone().setY(12),core,gold,.12,.43,5);
      return;
    }
    const beast=kind==='spirit';
    if(id==='fox' || id==='flame'){
      const isFlame=id==='flame';
      const start=beast ? spirits.origin(index) : playerRig.getAnchor('front');
      const end=point(side*(beast ? .8 : .56),beast ? 1.34 : 1.16,beast ? 1.68 : .72);
      const tint=final ? gold : color;
      if(beast && !isFlame) claws.strike(start,end,final,index);
      if(beast && isFlame){
        waves.ring(start,gold,1.5,.24);
        const aim=point(2.8,index===1 ? 2.95 : 1.45,3.5);
        arrows.shoot(start,aim,index+1,.21,()=>{
          particles.spawnSparks(aim,gold,final ? 21 : 9);
          waves.halo(aim,final ? 0xbd66ff : 0xff6929,2.4,.33,.3,.6);
        },final);
        return;
      }else{
        waves.slash(start,end,tint,final ? (isFlame ? 1.54 : 0) : side*.79,beast ? 2.2 : .84,.36);
      }
      particles.spawnSparks(end,tint,final ? 24 : 12);
      if(final) {
        waves.ring(point(0,.05,0),gold,beast ? 9 : 3.8,.56,true);
        if(isFlame) lightning.pillar(end,0xff6229,beast ? .82 : .42,beast ? 10 : 5.5,.5);
      }
    }else{
      const start=beast ? spirits.origin(index) : playerRig.getAnchor('muzzle');
      const end=point(side*(beast ? 1.32 : .68),beast ? 1.15 : 1.03,beast ? 1.98 : 1.67);
      lightning.lightning(start,end,color,beast ? .1 : .048,.31,index+1);
      waves.ring(start,color,beast ? 2.4 : .85,.29);
      particles.spawnSparks(end,0x77edff,12);
      if(final){
        lightning.lightning(end.clone().setY(end.y+8),end,0x82eaff,.12,.49,8);
        waves.ring(end,gold,beast ? 5.2 : 2.2,.46);
      }
    }
  }

  function update(dt){
    if(!actor) return;
    const {kind,model}=actor;
    let spiritContact=false;
    stage.update(dt,model,cameraFX.calm,graphics?.reduced);
    if(playing){
      age+=dt;
      const pull=THREE.MathUtils.smoothstep(age,0,.31)*(1-THREE.MathUtils.smoothstep(age,2.04,2.64));
      cameraFX.setPreviewAction(pull);
      advance(dt);
      if(kind==='boss'){
        const progress=Math.min(1,age/1.04);
        if(beat===-1) bossRig.setTelegraphProgress(progress);
        if(beat===-1 && progress===1){
          beat=0;
          bossRig.setState('attack',.51,actor.move.id);
        }
        if(age>=1.35 && contact<0){
          contact=0;
          hit(0);
        }
        if(age>1.24 && actor.id!=='storm'){
          const t=Math.min(1,(age-1.24)/.34); // Rise along the marked lanes.
          const fade=THREE.MathUtils.clamp((2.28-age)/.65,0,1);
          for(const m of columns){
            strikes.animate(m,columnsZone,t,fade);
            m.scale.multiplyScalar(model.scale.y);
            m.visible=fade>0;
          }
        }
      }else{
        if(beat<2 && age>=beats[beat+1]){
          beat++;
          if(kind==='hero') playerRig.setState('attack',.64,beat);
        }
        if(beat>=0){
          const elapsed=age-beats[beat];
          pose.step=beat;
          pose.phase=elapsed<.22 ? elapsed/.22-1 : (elapsed-.22)/.41;
          pose.force=THREE.MathUtils.smoothstep(elapsed,0,.22)*
            (1-THREE.MathUtils.smoothstep(elapsed,.22,.63));
          const contactAt=kind==='spirit' ? (actor.id==='flame' ? .22 : .16) : actor.id==='hawk' ? .24 : .29;
          if(contact!==beat && elapsed>=contactAt){
            contact=beat;
            if(kind==='spirit') spiritContact=true;
            else hit(beat);
          }
        }
      }
      if(age>2.64) stop();
    }
    if(kind==='spirit'){
      spirits.preview(dt,playerRig.group,pose);
      // Sample the current attack origin, after posing the arm for this frame.
      if(spiritContact) hit(beat);
    }
  }
  return {
    play,stop,update,
    get playing(){return playing;},
    get progress(){return playing ? age/2.64 : 0;},
    get title(){return actor?.title || '';},
    show(model,id,kind,color){
      stop();
      const move=kind==='boss' ? planAttack(0,true,model.position,id) : null;
      const fox=id==='fox', flame=id==='flame';
      const title=move?.name ?? (kind==='hero' ? (flame ? 'Long Kích Liên Trảm' : fox ? 'Liên hoàn kiếm' : 'Lôi Kích') :
        flame ? 'Thiên Tiễn Phá Nhật' : fox ? 'Hồ Hỏa Liên Trảo' : 'Thiên Phạt Lôi Mâu');
      actor={model,id,kind,color,move,title};
      stage.present(model,id,kind,color,graphics?.reduced);
    },
    hide(){stop();stage.hide();actor=null;}
  };
}
