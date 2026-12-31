import { createBossEntrance } from './characters/bossEntrance.js';
import * as THREE from 'three';
import { createAwakenedForm } from './characters/awakenedForm.js';
import { createBossMotion } from './characters/bossMotion.js';
import { createStoneTitan } from './characters/stoneTitan.js';
import { createFrostSerpent } from './characters/frostSerpent.js';
import { createStormLord } from './characters/stormLord.js';
import { createVoidEmperor } from './characters/voidEmperor.js';
import { createAbyssOverlord } from './characters/abyssOverlord.js';
import { createOniLord } from './characters/oniLord.js';
import { createEclipseHalo } from './characters/eclipseHalo.js';
import { approach, addFooting, poseLegs } from './characters/stance.js';
import { loadGLBModel } from './gltfModelLoader.js';
import { createBossAuraVFX } from './bossAuraVFX.js';
import { createBossTransformVFX } from './bossTransformVFX.js';
import { createBossCastSigil } from './bossCastSigil.js';

const GLB_BOSS_FILES = {
  sand: '/models/thach-vuong.glb',
  frost: '/models/bang-long.glb',
  oni: '/models/da-xoa.glb',
  storm: '/models/loi-than.glb',
  void: '/models/hu-vo-de.glb',
  abyss: '/models/huyet-de.glb'
};

export function createBossRig(scene, position = new THREE.Vector3(.35,0,-5)) {
  const group = new THREE.Group();
  group.name = 'Dạ Xoa';
  group.position.copy(position);
  group.scale.setScalar(2.45);
  group.rotation.y = -.155;
  scene.add(group);

  const oni = new THREE.Group();
  oni.name = 'eclipse-warlord';
  const entrance=createBossEntrance(group);
  entrance.mount.add(oni);
  const { torso,head,core,arms,legs,horns,blades,material } = createOniLord(oni);
  material.defines.RELIC = 1;
  const { accent, strength, flash } = material.uniforms;
  const halo = createEclipseHalo(oni,material);
  const forms = new Map();
  const glbModels = new Map();
  const awakenings=new Map();
  const motion=createBossMotion();
  let mantle=null, preview=0, activeGlb=null;
  let beast = null;
  const warning = addFooting(group,1.041,0xff304a);
  const footShadows = group.getObjectsByProperty('name','foot-shadow');
  const shield = new THREE.Group();
  shield.name = 'adaptive-shield';
  shield.position.y = 1.37;
  const shell = new THREE.IcosahedronGeometry(1.593,1);
  shield.add(
    new THREE.Mesh(shell,new THREE.MeshBasicMaterial({
      color:0xf97316, transparent:true, opacity:.102, depthWrite:false
    })),
    new THREE.LineSegments(new THREE.WireframeGeometry(shell),
      new THREE.LineBasicMaterial({color:0xff922e,transparent:true,opacity:.57}))
  );
  shield.visible = false;
  group.add(shield);

  const fire = new THREE.Color(0xff234b);
  const molten = new THREE.Color(0xff890e);
  const auraVFX = createBossAuraVFX(group);
  const transformVFX = createBossTransformVFX(scene, group);
  const sigil = createBossCastSigil(group);
  let state = 'idle', timer = 0, progress = 0, time = 0;
  let enraged = false, rage = 0, windup = 0;
  let baseScale = 2.45, stageId = 'oni';

  function update(dt) {
    time += dt;
    if(preview>0){
      preview=Math.max(0,preview-dt);
      progress=1-preview/.93;
      if(!preview){ state='attack'; timer=.37; motion.launch(timer); progress=0; }
    }
    if (timer > 0) {
      timer = Math.max(0,timer-dt);
      if (!timer && state !== 'defeat') state = 'idle';
    }
    const strike = state === 'attack';
    const stunned = state === 'stunned';
    const fallen = state === 'defeat';
    const tell = state === 'telegraph';
    rage = approach(rage,enraged && !fallen ? 1 : 0,4.7,dt);
    windup = approach(windup,tell ? .364+.636*progress : 0,11,dt);
    const transform = transformVFX.update(dt, time, fallen);
    const breath = Math.sin(time*(2.16+rage));
    const pulse = .5+.5*Math.sin(time*(6+progress*23));
    const action=motion.update(beast?.root || oni,dt,windup,stunned || fallen);
    if(fallen || stunned || tell || strike) entrance.reset();
    const intro=entrance.update(dt);
    action.intro=intro;
    action.transform=intro ? 0 : transform;
    if (stageId==='abyss') {
      group.userData.rage=rage;
      group.userData.rise=transform;
    }
    // Grow visibly larger and more imposing during Phase 2 transformation.
    group.scale.setScalar(baseScale * (1 + 0.16 * rage + 0.08 * transform));
    const activeMaterial=beast?.material || material;
    if (activeMaterial.uniforms.uTime) activeMaterial.uniforms.uTime.value = time;
    activeMaterial.uniforms.awakening.value=rage*(.81+.19*pulse)+transform*.32;
    mantle?.(time,rage,windup,action.hit);
    if (shield.visible) {
      shield.rotation.y -= dt*1.1;
      shield.rotation.x += dt*.55;
    }
    warning.scale.setScalar(1+.42*windup+.25*transform);
    warning.material.opacity = .388+windup*pulse*.61;
    auraVFX.update({ time, rage, windup: Math.max(windup, transform), fallen });
    sigil.update(time,windup,action.hit,transform,rage,stunned || fallen);
    if (activeGlb) {
      activeGlb.update(dt);
      activeGlb.play(fallen ? 'defeat' : stunned ? 'hit' : strike ? 'attack' : tell ? 'telegraph' : enraged ? 'enrage' : 'idle', { loop: !fallen && !strike });
      if (beast) beast.root.visible = false;
      oni.visible = false;
      return;
    }
    if (beast) {
      const uniforms = beast.material.uniforms;
      uniforms.strength.value = 1.36+windup*pulse*1.64+rage*(1.55+.68*pulse)+transform*.9;
      uniforms.flash.value = Math.max(0,uniforms.flash.value-dt*4.7);
      uniforms.accent.value.copy(fire).lerp(molten,rage);
      beast.update({time,dt,windup,rage,strike,fallen,stunned,action});
      return;
    }
    // Dạ Xoa loads one side in a crouch, then rakes across the arena.
    const coil=intro?.fold || 0, rake=intro?.impact || 0, sweep=intro?.swing || 0;
    // Unique Oni Lord (Dạ Xoa) Phase-2: leans back roaring, spins torso, spreads fiery dorsal crown!
    const bend = fallen ? 2.15 : .53+1.02*coil+.059*breath+.29*windup+(stunned ? .84 : 0);
    torso.position.y = poseLegs(legs,.149,.261,bend,.062*breath,dt) + transform * 0.24;
    const tilt = fallen ? 1.211 : stunned ? .557 : state==='hit' ? -.19 : strike ? .25 : .081-.19*windup-.28*action.transform+.49*coil+.15*rake;
    torso.rotation.x = approach(torso.rotation.x,tilt,11,dt);
    torso.rotation.y = approach(torso.rotation.y,action.transform * Math.sin(time * 8.5) * 0.45-.32*coil+.33*sweep,12,dt);
    torso.rotation.z = approach(torso.rotation.z,stunned ? .19*Math.sin(time*8) : .023*breath,8,dt);
    head.rotation.x = approach(head.rotation.x,stunned || fallen ? .548 : .106 + .29*windup - .36*transform,10,dt);
    head.rotation.y = approach(head.rotation.y,Math.sin(time*1.207)*.114,9,dt);
    core.rotation.z += dt*(1.317+3*rage+windup*4+transform*6);

    for (const {side,shoulder,elbow,hand,mantle} of arms) {
      const lead=side===action.side;
      const lift=stunned || fallen ? .503 : -.22-windup*(lead ? 2.33 : 1.29)
        -action.hit*(lead ? 1.43 : .68)-(strike ? .24 : 0)-action.transform*.35-(lead ? 1.57*rake : .6*coil);
      const flex = strike || fallen ? .141 : .537+.064*breath+.287*windup;
      shoulder.rotation.x = approach(shoulder.rotation.x,lift,13,dt);
      shoulder.rotation.y = approach(shoulder.rotation.y,side*(.143+windup*.51-action.hit*(lead ? 1.04 : .48)-action.transform*.65+(lead ? .68*coil-1.21*sweep : .25*rake)),13,dt);
      shoulder.rotation.z = approach(shoulder.rotation.z,side*(.239+.14*rage+windup*.35+action.transform*.92+(lead ? .6*rake : .24*coil)),12,dt);
      // Slight follow-through lag on elbow and wrist gives heavy armored weight.
      elbow.rotation.x = approach(elbow.rotation.x,-flex,11,dt);
      hand.rotation.y = approach(hand.rotation.y,side*(.29+.14*breath+.73*windup-.28*action.hit),11,dt);
      mantle.rotation.z = approach(mantle.rotation.z,side*(.09+rage*.548+windup*.246+transform*.42),10,dt);
    }
    // The second phase opens the armor: pauldrons rise, gold horns extend,
    // and the four rear blades unfold into a huge blazing crown.
    for (const {horn,side} of horns) {
      horn.scale.setScalar(approach(horn.scale.x,.877+.46*rage+.22*transform,10,dt));
      horn.rotation.z = approach(horn.rotation.z,side*(-.16+.36*rage+.16*transform),10,dt);
    }
    for (const {blade,side,tier} of blades) {
      blade.rotation.z = approach(blade.rotation.z,-side*(.39+tier*.491+rage*(tier ? .58 : -.12)+transform*.42),10,dt);
      blade.position.y = approach(blade.position.y,.367-tier*.302+.052*Math.sin(time*3+side+tier)+transform*.18,10,dt);
      blade.position.x = approach(blade.position.x,side*(.665+tier*.301+.42*rage+.24*transform),10,dt);
      blade.scale.y = approach(blade.scale.y,.866+.62*rage+.14*windup+.28*transform,10,dt);
    }
    accent.value.copy(fire).lerp(molten,rage);
    strength.value = 1.616+.139*breath+.53*rage+windup*pulse*2;
    flash.value = Math.max(0,flash.value-dt*4.7);
    halo(dt,rage,windup);
  }

  update(1);
  return {
    group,update,
    get face(){return beast?.head || head;},
    setBoss(stage) {
      entrance.reset();
      group.name = stage.boss;
      motion.reset();
      preview=0;
      beast?.resetTrail?.();
      if (beast) beast.root.visible = false;
      oni.visible = stage.id === 'oni';
      if (!oni.visible && !forms.has(stage.id)) {
        const builders = {
          sand: createStoneTitan,
          frost: createFrostSerpent,
          storm: createStormLord,
          void: createVoidEmperor,
          abyss: createAbyssOverlord
        };
        const build = builders[stage.id] || createStoneTitan;
        const form = build(entrance.mount);
        form.material.defines.RELIC = 1;
        forms.set(stage.id,form);
      }
      beast = forms.get(stage.id) || null;
      if (beast) beast.root.visible = true;
      if(!awakenings.has(stage.id)) {
        awakenings.set(stage.id,beast?.awaken ?? createAwakenedForm(beast?.root || oni,stage.id,beast?.material || material));
      }
      mantle=awakenings.get(stage.id);
      state = 'idle';
      enraged = false;
      rage = windup = progress = timer = 0;
      shield.visible = false;
      fire.setHex(stage.color);
      molten.setHex(
        stage.id === 'frost' ? 0xa855f7 :
        stage.id === 'storm' ? 0x67e8f9 :
        stage.id === 'void' ? 0xff72ee :
        stage.id === 'abyss' ? 0xff1e42 :
        0xff890e
      );
      warning.material.color.setHex(stage.color);
      const celestial = stage.id==='storm' || stage.id==='void' || stage.id==='abyss';
      stageId = stage.id;
      group.userData.boss=stageId;
      group.userData.rage=group.userData.rise=0;
      auraVFX.setStage(stageId);
      transformVFX.setStage(stageId);
      sigil.setStage(stage);
      preview=0;
      motion.reset();
      group.userData.celestial = celestial;
      group.userData.dragon = stage.id==='frost';
      for(const shadow of footShadows) shadow.visible = !group.userData.dragon;
      baseScale = group.userData.dragon ? 1.72 : celestial ? 2.06 : stage.id==='sand' ? 2.21 : 2.45;
      group.scale.setScalar(baseScale);
      if (activeGlb) { activeGlb.root.visible = false; activeGlb = null; }
      const url = GLB_BOSS_FILES[stage.id];
      if (url && !glbModels.has(stage.id)) {
        glbModels.set(stage.id, null);
        loadGLBModel(url, { parent: entrance.mount, name: `glb-${stage.id}`, targetHeight: 2.35 }).then((loaded) => {
          if (!loaded) return;
          glbModels.set(stage.id, loaded);
          if (stageId === stage.id) {
            activeGlb = loaded;
            loaded.root.visible = true;
            if (beast) beast.root.visible = false;
            oni.visible = false;
          } else {
            loaded.root.visible = false;
          }
        });
      } else if (glbModels.get(stage.id)) {
        activeGlb = glbModels.get(stage.id);
        activeGlb.root.visible = true;
      }
      if (beast) beast.root.visible = !activeGlb;
      update(0);
    },
    previewAttack(){
      transformVFX.trigger(1.55);
      timer=progress=0;
      preview=.93;
      state='telegraph';
      const move = stageId === 'sand' ? 'upheaval' : stageId === 'frost' ? 'glacier' :
        stageId === 'void' ? 'eclipse' : stageId==='storm' ? 'tempest' :
        stageId === 'abyss' ? 'bloodmoon' : 'inferno';
      motion.prepare(move);
    },
    playIntro(){
      entrance.start(stageId);
      transformVFX.trigger(1.05);
    },
    setState(next,seconds=0,kind='') {
      preview=0;
      if(next==='telegraph') motion.prepare(kind);
      if(next==='attack') motion.launch(seconds);
      if(next==='idle') motion.reset();
      state = next;
      timer = seconds;
      if (next !== 'telegraph') progress = 0;
    },
    setEnraged(active) {
      if (active && !enraged) {
        entrance.reset();
        transformVFX.trigger(1.55);
      }
      enraged = active;
    },
    setAdaptiveShield(active) { shield.visible = Boolean(active); },
    setTelegraphProgress(value) { progress = THREE.MathUtils.clamp(value,0,1); },
    flashHit() { (beast ? beast.material.uniforms.flash : flash).value = .742; },
    getAnchor(name = 'chest') {
      const point = beast ? (name === 'head' ? beast.head : beast.core) : (name === 'head' ? head : core);
      return point.getWorldPosition(new THREE.Vector3());
    }
  };
}
