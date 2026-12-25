import * as THREE from 'three';
import { createStoneTitan } from './characters/stoneTitan.js';
import { createFrostSerpent } from './characters/frostSerpent.js';
import { createStormLord } from './characters/stormLord.js';
import { createVoidEmperor } from './characters/voidEmperor.js';
import { createOniLord } from './characters/oniLord.js';
import { createEclipseHalo } from './characters/eclipseHalo.js';
import { approach, addFooting, poseLegs } from './characters/stance.js';

export function createBossRig(scene, position = new THREE.Vector3(.35,0,-5)) {
  const group = new THREE.Group();
  group.name = 'Dạ Xoa';
  group.position.copy(position);
  group.scale.setScalar(2.45);
  group.rotation.y = -.155;
  scene.add(group);

  const oni = new THREE.Group();
  oni.name = 'eclipse-warlord';
  group.add(oni);
  const { torso,head,core,arms,legs,horns,blades,material } = createOniLord(oni);
  material.defines.RELIC = 1;
  const { accent, strength, flash } = material.uniforms;
  const halo = createEclipseHalo(oni,material);
  const forms = new Map();
  let beast = null;
  const warning = addFooting(group,1.041,0xff304a);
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
  let state = 'idle', timer = 0, progress = 0, time = 0;
  let enraged = false, rage = 0, windup = 0;

  function update(dt) {
    time += dt;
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
    const breath = Math.sin(time*(2.16+rage));
    const pulse = .5+.5*Math.sin(time*(6+progress*23));
    if (shield.visible) {
      shield.rotation.y -= dt*1.1;
      shield.rotation.x += dt*.55;
    }
    warning.scale.setScalar(1+.42*windup);
    warning.material.opacity = .388+windup*pulse*.61;
    if (beast) {
      const uniforms = beast.material.uniforms;
      uniforms.strength.value = 1.36+windup*pulse*1.64+.62*rage;
      uniforms.flash.value = Math.max(0,uniforms.flash.value-dt*4.7);
      uniforms.accent.value.copy(fire).lerp(molten,rage);
      beast.update({time,dt,windup,rage,strike,fallen,stunned});
      return;
    }
    const bend = fallen ? 2.15 : .53+.059*breath+.29*windup+(stunned ? .84 : 0);
    torso.position.y = poseLegs(legs,.149,.261,bend,.062*breath,dt);
    const tilt = fallen ? 1.211 : stunned ? .557 : state==='hit' ? -.19 : strike ? .25 : .081-.19*windup;
    torso.rotation.x = approach(torso.rotation.x,tilt,11,dt);
    torso.rotation.z = approach(torso.rotation.z,stunned ? .19*Math.sin(time*8) : .023*breath,8,dt);
    head.rotation.x = approach(head.rotation.x,stunned || fallen ? .548 : .106 + .29*windup,10,dt);
    head.rotation.y = Math.sin(time*1.207)*.114;
    core.rotation.z += dt*(1.317+3*rage+windup*4);

    for (const {side,shoulder,elbow,hand,mantle} of arms) {
      const lift = strike ? -1.48 : stunned || fallen ? .503 : -.22-windup*1.963;
      const flex = strike || fallen ? .141 : .537+.064*breath+.287*windup;
      shoulder.rotation.x = approach(shoulder.rotation.x,lift,14,dt);
      shoulder.rotation.y = approach(shoulder.rotation.y,side*(strike ? -.487 : .143),15,dt);
      shoulder.rotation.z = side*(.239+.082*rage+windup*.35);
      elbow.rotation.x = approach(elbow.rotation.x,-flex,14,dt);
      hand.rotation.y = side*(.29+.14*breath+.73*windup);
      mantle.rotation.z = side*(.09+rage*.548+windup*.246);
    }
    // The second phase opens the armor: pauldrons rise, gold horns extend,
    // and the four rear blades unfold into a second crown.
    for (const {horn,side} of horns) {
      horn.scale.setScalar(.877+.364*rage);
      horn.rotation.z = side*(-.16+.32*rage);
    }
    for (const {blade,side,tier} of blades) {
      blade.rotation.z = -side*(.39+tier*.491+rage*(tier ? .48 : -.156));
      blade.position.y = .367-tier*.302+.052*Math.sin(time*3+side+tier);
      blade.position.x = side*(.665+tier*.301+.326*rage);
      blade.scale.y = .866+.456*rage+.102*windup;
    }
    accent.value.copy(fire).lerp(molten,rage);
    strength.value = 1.616+.139*breath+.53*rage+windup*pulse*2;
    flash.value = Math.max(0,flash.value-dt*4.7);
    halo(dt,rage,windup);
  }

  update(1);
  return {
    group,update,
    setBoss(stage) {
      group.name = stage.boss;
      if (beast) beast.root.visible = false;
      oni.visible = stage.id === 'oni';
      if (!oni.visible && !forms.has(stage.id)) {
        const builders = {
          sand: createStoneTitan,
          frost: createFrostSerpent,
          storm: createStormLord,
          void: createVoidEmperor
        };
        const build = builders[stage.id] || createStoneTitan;
        const form = build(group);
        form.material.defines.RELIC = 1;
        forms.set(stage.id,form);
      }
      beast = forms.get(stage.id) || null;
      if (beast) beast.root.visible = true;
      state = 'idle';
      enraged = false;
      rage = windup = progress = timer = 0;
      shield.visible = false;
      fire.setHex(stage.color);
      molten.setHex(
        stage.id === 'frost' ? 0x497ffc :
        stage.id === 'storm' ? 0x67e8f9 :
        stage.id === 'void' ? 0xffd166 :
        0xff890e
      );
      warning.material.color.setHex(stage.color);
      const celestial = stage.id==='storm' || stage.id==='void';
      group.userData.celestial = celestial;
      group.scale.setScalar(celestial ? 2.06 : stage.id==='sand' ? 2.21 : 2.45);
      update(0);
    },
    setState(next,seconds=0) {
      state = next;
      timer = seconds;
      if (next !== 'telegraph') progress = 0;
    },
    setEnraged(active) { enraged = active; },
    setAdaptiveShield(active) { shield.visible = Boolean(active); },
    setTelegraphProgress(value) { progress = THREE.MathUtils.clamp(value,0,1); },
    flashHit() { (beast ? beast.material.uniforms.flash : flash).value = .742; },
    getAnchor(name = 'chest') {
      const point = beast ? (name === 'head' ? beast.head : beast.core) : (name === 'head' ? head : core);
      return point.getWorldPosition(new THREE.Vector3());
    }
  };
}
