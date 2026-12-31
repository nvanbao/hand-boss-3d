import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSkyFox } from '../src/scene3d/characters/skyFox.js';
import { createThunderHawk } from '../src/scene3d/characters/thunderHawk.js';
import { createFlameQilin } from '../src/scene3d/characters/flameQilin.js';
import { createAbyssOverlord } from '../src/scene3d/characters/abyssOverlord.js';
import { createHandControls } from '../src/vision/handControls.js';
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
  assert.equal(fox.root.getObjectsByProperty('name', 'comet-tail-tip').length, 7);
  assert.equal(fox.root.getObjectsByProperty('name', 'fox-foreleg').length, 4);
  for (const tailMesh of foxTails) {
    assert.equal(tailMesh.material.uniforms.uFinish.value, 0); // soft fur
    assert.ok(tailMesh.material.uniforms.uWaveAmp.value >= 0.15); // smooth silky GPU waving tail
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

  // Both hands have their own strike source and weapon.
  const ashura = createFlameQilin(scene);
  assert.equal(ashura.root.getObjectsByProperty('name', 'ashura-shoulder').length, 2);
  assert.equal(ashura.root.getObjectsByProperty('name', 'ashura-elbow').length, 2);
  assert.equal(ashura.root.getObjectsByProperty('name', 'flame-mantle').length, 2);
  assert.ok(ashura.root.getObjectByName('crimson-cuirass'));
  assert.ok(ashura.root.getObjectByName('fire-spiral'));
  assert.ok(ashura.strikes[0].getObjectByName('string-fingers'));
  assert.ok(ashura.strikes[1].getObjectByName('solar-bow'));
  assert.ok(ashura.root.getObjectByName('spirit-irises'));
  assert.equal(ashura.strikes.length, 2);
  ashura.pose(1.2, 0.9, true, 5, 1, 'art3');
  assert.ok(Number.isFinite(ashura.root.position.y));

  const abyss = createAbyssOverlord(scene);
  assert.equal(abyss.root.getObjectsByProperty('name', 'abyss-wing').length, 2);
  assert.equal(abyss.root.getObjectsByProperty('name', 'abyss-elbow').length, 2);
  assert.equal(abyss.root.getObjectsByProperty('name', 'abyss-blade').length, 2);
  assert.equal(typeof abyss.awaken, 'function');
  const abyssMeshes = abyss.root.getObjectsByProperty('isMesh', true);
  assert.ok(abyssMeshes.length <= 12);

  // Verify hold-FIST auto-recenter and continuous center-divider steering
  const hand = (x, y, state) => {
    const lm = Array.from({ length: 21 }, () => ({ x, y }));
    lm[0].y = y + 0.12;
    lm[4].x -= 0.1;
    const count = { open: 4, fist: 0, v: 2 }[state];
    for (let i = 0; i < 4; i++) {
      lm[6 + i * 4].y = y - 0.05;
      lm[8 + i * 4].y = i < count ? y - 0.17 : y + 0.03;
    }
    return lm;
  };
  const hc = createHandControls();
  hc.update([hand(0.75, 0.5, 'v'), hand(0.22, 0.5, 'v')], 800);
  const locked = hc.update([hand(0.75, 0.5, 'v'), hand(0.22, 0.5, 'v')], 1000).spatial.origin;
  assert.ok(Math.abs(locked.x - 0.75) < 0.01);
  // Hold FIST steady >= 520ms at a new comfortable position -> auto re-locks anchor cleanly!
  hc.update([hand(0.68, 0.64, 'fist'), hand(0.22, 0.5, 'v')], 1100);
  const rec = hc.update([hand(0.68, 0.64, 'fist'), hand(0.22, 0.5, 'v')], 1660).spatial;
  assert.equal(rec.recentered, true);
  assert.ok(Math.abs(rec.origin.x - 0.68) < 0.01);
  assert.ok(Math.abs(rec.origin.y - 0.6784) < 0.02);
});

test('beast forms unlock 3-stage evolving combos and exclusive Beast Arts during free form', () => {
  globalThis.window = {};
  const noop = () => {};
  for (const hero of ['fox', 'hawk', 'flame']) {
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
    artVfxCalls.length=0;
    art.update(0.05, { id: hero }, 3, { x: 0, y: 2, z: -4 });
    assert.equal(art.status.castingBeastArt, true);
    assert.equal(art.status.name, BEAST_ARTS[hero][2].name);
    assert.ok(art.status.left > leftBefore + 25);

    for (let i = 0; i < 60; i++) art.update(0.05, { id: hero }, 0, { x: 0, y: 2, z: -4 });
    assert.equal(hits.length - hitsBefore, BEAST_ARTS[hero][2].hits.length);
    assert.equal(artVfxCalls.length, BEAST_ARTS[hero][2].hits.length);
    assert.equal(rageSystem.getValue(),hero==='hawk' ? 50 : 0);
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

test('all nine seals resolve their own hit, healing, refund and shield effects', t=>{
  const saved=globalThis.window;
  globalThis.window={};
  t.after(()=>{ if(saved===undefined) delete globalThis.window; else globalThis.window=saved; });
  const noop=()=>{};
  for(const id of ['fox','hawk','flame']) for(const tier of [1,2,3]){
    let damage=[],heal=0,breaks=0;
    const rageSystem=createRageSystem();
    const art=createSpiritArts({
      rageSystem,playerRig:{group:{},setState:noop,getAnchor:noop},
      vfx:{spirits:{start:noop,animate:noop,origin:noop,hide:noop},spiritImpact:noop,
        spiritVolley:noop,spawnSlashArc:noop},
      hud:{showBanner:noop},cameraFX:{triggerShake:noop},
      aiDirector:{breakShield(){breaks++;}},
      heal:n=>{heal+=n;},deal:n=>damage.push(n)
    });
    const tick=(seal=0)=>art.update(.04,{id},seal,{});
    rageSystem.add(300);
    tick(3);
    for(let i=0;i<210;i++) tick();
    assert.ok(art.inFreeForm);
    damage=[]; heal=breaks=0;
    const skill=BEAST_ARTS[id][tier-1];
    rageSystem.add(tier*100);
    tick(tier);
    assert.equal(art.status.name,skill.name);
    for(let i=0;i<70;i++) tick();
    assert.deepEqual(damage,skill.hits.map(pair=>pair[1]));
    assert.equal(heal,id==='fox' ? [9,20,30][tier-1] : 0);
    assert.equal(rageSystem.getValue(),id==='hawk' ? [20,35,50][tier-1] : 0);
    assert.equal(breaks,Number(tier>1 || id==='flame'));
    assert.ok(art.inFreeForm);
    art.reset();
    assert.equal(art.transformed,false);
  }
});
