import { BEAST_RELEASE } from '../core/beastMoveset.js';
import { createAwakeningRift } from './awakeningRift.js';
import * as THREE from 'three';
import { createSkyFox } from './characters/skyFox.js';
import { createThunderHawk } from './characters/thunderHawk.js';
import { createFlameQilin } from './characters/flameQilin.js';

// Colossal scale so mythic spirit beasts tower over the arena and feel truly overwhelming.
const BEAST_SCALE = { fox: 1.95, hawk: 1.85, flame: 1.92 };

// Build each animal once, only after the first transformation.
export function createSpiritForms(scene) {
  const models = {};
  let active = null, rift;
  let previewTime = 0;
  let strikeTimer=0;
  let framingScale = 0, paw = 0, power = 0, strikeMode = 'idle';

  function hide() {
    rift?.hide();
    active?.resetTrail?.();
    if (active) active.root.visible = false;
    active = null;
    framingScale = 0;
    strikeTimer=0;
    strikeMode = 'idle';
  }

  return {
    hide,
    pulseAttack(force = 1, chain = 0, mode = null) {
      paw = chain % 2;
      power = force;
      strikeMode = mode || `combo${((chain % 3) + 3) % 3}`;
      strikeTimer = mode?.startsWith('art') ? 0.56 : 0.44;
    },
    start(art, player) {
      hide();
      if (art.tier !== 3) return;
      const build = art.hero === 'flame' ? createFlameQilin : art.hero === 'fox' ? createSkyFox : createThunderHawk;
      active = models[art.hero] ??= build(scene);
      active.root.visible = true;
      active.root.userData.spirit = art.hero;
      active.root.scale.setScalar(BEAST_SCALE[art.hero] || 1.9);
      previewTime = 1;
      active.root.position.copy(player.position);
      if(art.hero==='flame' && art.hits){
        rift ??= createAwakeningRift(scene);
        rift.start(player.position);
      }
      return active.root;
    },
    preview(dt, player, pose) {
      if (!active) return;
      previewTime += dt;
      active.root.rotation.y = player.rotation.y;
      const hit=pose?.force ?? 0, step=pose?.step ?? 0;
      active.pose(previewTime,hit,hit>.85 && step===2,1.15,hit ? step%2*2-1 : 0,
        hit ? (step===2 && active.root.userData.spirit==='flame' ? 'art3' : 'combo'+step) : 'idle',pose?.phase ?? 0,dt,true);
    },
    animate(art, t, player, target, dt = 0, framing = 1, subCast = null) {
      const { root, pose } = active;
      rift?.update(t);
      framingScale=framingScale && dt>0 ? THREE.MathUtils.damp(framingScale,framing,9,dt) : framing;
      const fullScale=BEAST_SCALE[art.hero]*framingScale;
      const grow = THREE.MathUtils.smoothstep(Math.min(t, art.duration - t), 0, 0.55);
      let pounce=0, mode='idle', swingPhase=0, lead=0;
      if(subCast) strikeTimer=0;
      if (strikeTimer > 0) {
        const artStrike=strikeMode.startsWith('art');
        const dur=artStrike ? .56 : .44;
        const launch=artStrike ? .24 : BEAST_RELEASE[art.hero];
        strikeTimer=Math.max(0,strikeTimer-dt);
        const age=dur-strikeTimer;
        const phase=(age-launch)/(age<launch ? launch : dur-launch);
        pounce=power*(1-THREE.MathUtils.smoothstep(Math.abs(phase),0,1));
        mode=strikeMode;
        lead=paw*2-1;
        swingPhase=phase;
      } else if(subCast || t<art.hits.at(-1)[0]+.36) {
        // Evaluate the nearest launch, not every damage tick. A burn
        // following a single arrow must never play another draw cycle.
        const track=subCast || art;
        const flight=subCast || art.hero==='flame' ? .16 : .22;
        const clock=(subCast ? subCast.elapsed+dt : t)+flight;
        const count=track.burnFrom ?? track.hits.length;
        let beat=0;
        while(beat+1<count && clock>(track.hits[beat][0]+track.hits[beat+1][0])*.5) beat++;
        const at=track.hits[beat][0];
        const offset=clock-at;
        const previous=beat ? (at-track.hits[beat-1][0])*.5 : at-flight;
        const next=beat+1<count ? (track.hits[beat+1][0]-at)*.5 : .36;
        const span=offset<0 ? Math.min(previous,track.mode==='blackfire' ? .46 : .36) : Math.min(.36,next);
        swingPhase=offset/Math.max(.06,span);
        pounce=1-THREE.MathUtils.smoothstep(Math.abs(swingPhase),0,1);
        if(pounce>0){
          mode=track.mode || (beat===count-1 ? 'combo2' : 'combo'+beat%3);
          lead=beat%2 ? 1 : -1;
        }
      }
      const distance = target
        ? Math.hypot(target.x - player.position.x, target.z - player.position.z)
        : 6;
      root.position.copy(player.position);
      root.rotation.y = player.rotation.y;
      root.scale.setScalar(Math.max(0.001, fullScale * grow));
      const finisherGlow = t > art.hits.at(-1)[0] - 0.38 && t < art.hits.at(-1)[0] + 0.65;
      const drop=art.hero==='flame' && target && Number.isFinite(target.y)
        ? THREE.MathUtils.clamp(Math.atan2(root.position.y+3.25*root.scale.y-target.y,distance),-.2,.41)
        : 0;
      pose(
        t,
        pounce,
        finisherGlow || pounce > .85,
        distance / fullScale,
        lead,
        mode,swingPhase,dt,false,drop
      );
    },
    origin(chain){
      if(!active) return null;
      const point=chain==null ? active.source : (active.edges ?? active.strikes)[chain%2];
      return point.getWorldPosition(new THREE.Vector3());
    }
  };
}
