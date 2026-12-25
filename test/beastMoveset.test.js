import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSkyFox } from '../src/scene3d/characters/skyFox.js';
import { createThunderHawk } from '../src/scene3d/characters/thunderHawk.js';
import { createRageSystem } from '../src/core/rageSystem.js';
import { createSpiritArts } from '../src/core/spiritArts.js';
import { BEAST_ARTS, getBeastComboStep } from '../src/core/beastMoveset.js';
import { createBossFinisher } from '../src/core/bossFinisher.js';

test('skyFox & thunderHawk separate soft flowing fur/feathers/silk from hard metallic armor', () => {
  const scene = new THREE.Scene();
  const fox = createSkyFox(scene);
  const hawk = createThunderHawk(scene);

  const foxTails = fox.root.getObjectsByProperty('name', 'fox-tail-plume');
  assert.equal(foxTails.length, 7);
  for (const tailMesh of foxTails) {
    assert.equal(tailMesh.material.uniforms.uFinish.value, 0); // soft fur
    assert.ok(tailMesh.material.uniforms.uWaveAmp.value >= 0.3); // soft GPU waving tail
    assert.equal(tailMesh.material.uniforms.uWaveByDist.value, 1.0);
  }
  const foxArmor = fox.root.getObjectByName('fox-armor');
  const foxCrown = fox.root.getObjectByName('fox-head-crown');
  assert.equal(foxArmor.material.uniforms.uFinish.value, 3); // hard forged metal
  assert.equal(foxArmor.material.uniforms.uWaveAmp.value, 0);
  assert.equal(foxCrown.material.uniforms.uFinish.value, 3);

  const hawkTail = hawk.root.getObjectByName('hawk-tail-streamers');
  const hawkWing = hawk.root.getObjectByName('hawk-outer-wing');
  const hawkArmor = hawk.root.getObjectByName('hawk-head-armor');
  assert.equal(hawkTail.material.uniforms.uFinish.value, 2); // soft feather
  assert.ok(hawkTail.material.uniforms.uWaveAmp.value >= 0.3);
  assert.equal(hawkWing.material.uniforms.uFinish.value, 2);
  assert.ok(hawkWing.material.uniforms.uWaveAmp.value > 0.1);
  assert.equal(hawkArmor.material.uniforms.uFinish.value, 3); // hard metallic helm/beak
  assert.equal(hawkArmor.material.uniforms.uWaveAmp.value, 0);

  // Verify combo pose modes animate without NaNs
  fox.pose(1.2, 0.9, true, 5, 1, 'combo2');
  hawk.pose(1.2, 0.9, true, 5, -1, 'art3');
  assert.ok(Number.isFinite(fox.root.position.y) && Number.isFinite(hawk.root.position.y));
});

test('beast forms unlock 3-stage evolving combos and exclusive Beast Arts during free form', () => {
  globalThis.window = {};
  const noop = () => {};
  for (const hero of ['fox', 'hawk']) {
    assert.equal(getBeastComboStep(hero, 0).mode, 'combo0');
    assert.equal(getBeastComboStep(hero, 1).mode, 'combo1');
    assert.equal(getBeastComboStep(hero, 2).finisher, true);

    const hits = [];
    const artVfxCalls = [];
    const rageSystem = createRageSystem();
    const playerRig = { group: { visible: true }, getAnchor: noop, setState: noop };
    const art = createSpiritArts({
      rageSystem,
      playerRig,
      heal: noop,
      deal: n => hits.push(n),
      hud: { showBanner: noop, triggerSkillCutIn: noop, pushStyleCallout: noop, pulseBeastDock: noop },
      cameraFX: { triggerShake: noop },
      vfx: {
        spirits: { start: noop, animate: noop, hide: noop, origin: noop, pulseAttack: noop },
        spiritVolley: noop,
        spiritImpact: noop,
        spawnSlashArc: noop,
        spawnBeastArtHit: (...args) => artVfxCalls.push(args)
      }
    });

    // Transform into Tier 3 Beast Form
    rageSystem.add(300);
    art.update(0.05, { id: hero }, 3, { x: 0, y: 2, z: -4 });
    // Advance past 8s intro combo into free-roam Beast Form
    for (let i = 0; i < 180; i++) art.update(0.05, { id: hero }, 0, { x: 0, y: 2, z: -4 });
    assert.equal(art.inFreeForm, true);
    const leftBefore = art.status.left;

    // Build 300 Rage and cast Tier 3 Exclusive Beast Art (+30s extension + distinct hits)
    rageSystem.add(300);
    const hitsBefore = hits.length;
    art.update(0.05, { id: hero }, 3, { x: 0, y: 2, z: -4 });
    assert.equal(art.status.castingBeastArt, true);
    assert.equal(art.status.name, BEAST_ARTS[hero][2].name);
    assert.ok(art.status.left > leftBefore + 25);

    for (let i = 0; i < 60; i++) art.update(0.05, { id: hero }, 0, { x: 0, y: 2, z: -4 });
    assert.equal(hits.length - hitsBefore, BEAST_ARTS[hero][2].hits.length);
    assert.equal(artVfxCalls.length, BEAST_ARTS[hero][2].hits.length);
    assert.equal(art.transformed, true); // Remains in Beast Form after casting Beast Art!
  }
  delete globalThis.window;
});

test('bossFinisher orchestrates smooth slow-mo beats, supernova and clean completion callback', () => {
  const beats = [];
  let supernova = 0;
  let completed = 0;
  const finisher = createBossFinisher({
    bossRig: { getAnchor: () => new THREE.Vector3(0, 2, -4), setState: () => {}, flashHit: () => {} },
    vfx: {
      spawnFinisherBeat: idx => beats.push(idx),
      spawnFinisherSupernova: () => { supernova += 1; },
      spawnBossExplosion: () => {}
    },
    cameraFX: { triggerFinisher: () => {}, triggerShake: () => {} },
    hud: { triggerFlash: () => {} },
    finisherFX: { trigger: () => {}, reset: () => {} },
    playClashBurst: () => {},
    onComplete: () => { completed += 1; }
  });

  finisher.start({ hero: 'fox', title: 'CỬU VĨ DIỆT THẾ' });
  assert.equal(finisher.active, true);
  let lastFrame;
  for (let i = 0; i < 60 && finisher.active; i++) {
    lastFrame = finisher.update(0.05);
    assert.ok(lastFrame.vfxDt > lastFrame.simDt * 0.9); // Smooth VFX never frozen
  }
  assert.deepEqual(beats, [0, 1, 2]);
  assert.equal(supernova, 1);
  assert.equal(completed, 1);
  assert.equal(finisher.active, false);
});
