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
  let strikePulse = 0;
  let strikeTimer = 0, phase=0;
  let framingScale = 0, paw = 0, power = 0, strikeMode = 'idle';

  function hide() {
    rift?.hide();
    active?.resetTrail?.();
    if (active) active.root.visible = false;
    active = null;
    framingScale = 0;
    strikePulse = 0;
    strikeTimer = phase = 0;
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
        hit ? 'combo'+step : 'idle',pose?.phase ?? 0,dt,true);
    },
    animate(art, t, player, target, dt = 0, framing = 1, subCast = null) {
      const { root, pose } = active;
      rift?.update(t);
      framingScale=framingScale && dt>0 ? THREE.MathUtils.damp(framingScale,framing,9,dt) : framing;
      const fullScale=BEAST_SCALE[art.hero]*framingScale;
      const grow = THREE.MathUtils.smoothstep(Math.min(t, art.duration - t), 0, 0.55);
      const lead = art.hero==='flame' ? .16 : 0;
      const nearest = Math.min(...art.hits.map(([at]) => Math.abs(t+lead-at)));
      const introPounce = t <= art.hits.at(-1)[0] + 0.6
        ? 1 - THREE.MathUtils.smoothstep(nearest, 0, 0.36)
        : 0;
      if (strikeTimer > 0) {
        const dur = strikeMode.startsWith('art') ? 0.56 : 0.44;
        strikeTimer = Math.max(0, strikeTimer - Math.max(0, dt));
        const st = dur - strikeTimer;
        phase=st/dur < .24 ? st/(dur*.24)-1 : (st/dur-.24)/.76;
        strikePulse = power * THREE.MathUtils.smoothstep(st, 0, dur * 0.24) *
          (1 - THREE.MathUtils.smoothstep(st, dur * 0.24, dur));
        if (strikeTimer === 0) strikeMode = 'idle';
      }
      let pounce = Math.max(introPounce, strikePulse);
      let mode=strikeTimer ? strikeMode : 'idle';
      let swingPhase=phase;
      if(art.hero==='flame' && introPounce>0 && !strikeTimer){
        const index=art.hits.findIndex(([at])=>Math.abs(t+lead-at)===nearest);
        const final=index===art.hits.length-1;
        mode=final ? 'combo2' : 'combo'+index%3;
        swingPhase=(t+lead-art.hits[index][0])/.36;
      }
      if(art.hero==='flame' && subCast){
        // Draw before each volley. Release when the projectile clock starts.
        const aimTime=subCast.elapsed+dt+lead;
        const next=subCast.hits[subCast.index]?.[0];
        const last=subCast.hits[subCast.index-1]?.[0];
        const offset=last!=null && (next==null || aimTime-last < next-aimTime) ? aimTime-last : aimTime-next;
        if(Number.isFinite(offset)){
          mode=subCast.mode;
          swingPhase=offset/.24;
          pounce=1-THREE.MathUtils.smoothstep(Math.abs(offset),0,.24);
        }
      }
      const distance = target
        ? Math.hypot(target.x - player.position.x, target.z - player.position.z)
        : 6;
      root.position.copy(player.position);
      root.rotation.y = player.rotation.y;
      root.scale.setScalar(Math.max(0.001, fullScale * grow));
      const finisherGlow = t > art.hits.at(-1)[0] - 0.38 && t < art.hits.at(-1)[0] + 0.65;
      pose(
        t,
        pounce,
        finisherGlow || strikePulse > 0.85,
        distance / fullScale,
        strikeTimer ? paw * 2 - 1 : 0,
        mode,swingPhase,dt
      );
    },
    origin(chain){
      if(!active) return null;
      const point=chain==null ? active.source : (active.edges ?? active.strikes)[chain%2];
      return point.getWorldPosition(new THREE.Vector3());
    }
  };
}
