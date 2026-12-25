import * as THREE from 'three';
import { createSkyFox } from './characters/skyFox.js';
import { createThunderHawk } from './characters/thunderHawk.js';

// Colossal scale so both mythic spirit beasts tower over the arena and feel truly overwhelming.
const BEAST_SCALE = { fox: 1.95, hawk: 1.85 };

// Build each animal once, only after the first transformation.
export function createSpiritForms(scene) {
  const models = {};
  let active = null;
  let previewTime = 0;
  let strikePulse = 0;
  let strikeTimer = 0;

  function hide() {
    if (active) active.root.visible = false;
    active = null;
    strikePulse = 0;
    strikeTimer = 0;
  }

  return {
    hide,
    pulseAttack(power = 1) {
      strikePulse = Math.max(strikePulse, power);
      strikeTimer = 0.42;
    },
    start(art, player) {
      hide();
      if (art.tier !== 3) return;
      const build = art.hero === 'fox' ? createSkyFox : createThunderHawk;
      active = models[art.hero] ??= build(scene);
      active.root.visible = true;
      active.root.userData.spirit = art.hero;
      active.root.scale.setScalar(BEAST_SCALE[art.hero] || 1.9);
      previewTime = 1;
      active.root.position.copy(player.position);
      return active.root;
    },
    preview(dt, player) {
      if (!active) return;
      previewTime += dt;
      active.root.rotation.y = player.rotation.y;
      active.pose(previewTime, 0, false, 0);
    },
    animate(art, t, player, target, dt = 0) {
      const { root, pose } = active;
      const fullScale = BEAST_SCALE[art.hero] || 1.9;
      const grow = THREE.MathUtils.smoothstep(Math.min(t, art.duration - t), 0, 0.55);
      const nearest = Math.min(...art.hits.map(([at]) => Math.abs(t - at)));
      const introPounce = t <= art.hits.at(-1)[0] + 0.6
        ? 1 - THREE.MathUtils.smoothstep(nearest, 0, 0.36)
        : 0;
      if (strikeTimer > 0) {
        strikeTimer = Math.max(0, strikeTimer - Math.max(0, dt));
        strikePulse = Math.max(0, strikeTimer / 0.42);
      }
      const pounce = Math.max(introPounce, strikePulse);
      const distance = target
        ? Math.hypot(target.x - player.position.x, target.z - player.position.z)
        : 6;
      root.position.copy(player.position);
      root.rotation.y = player.rotation.y;
      root.scale.setScalar(Math.max(0.001, fullScale * grow));
      const finisherGlow = t > art.hits.at(-1)[0] - 0.38 && t < art.hits.at(-1)[0] + 0.65;
      pose(t, pounce, finisherGlow || strikePulse > 0.55, distance);
    },
    origin: () => active.source.getWorldPosition(new THREE.Vector3())
  };
}
