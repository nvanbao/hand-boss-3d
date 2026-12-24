import * as THREE from 'three';
import { createHuntHelms } from './characters/huntHelms.js';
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

  const { torso,head,core,arms,legs,horns,blades,material } = createOniLord(group);
  const { accent, strength, flash } = material.uniforms;
  const halo = createEclipseHalo(group,material);
  const setHelm = createHuntHelms(head,material);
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
    if (shield.visible) {
      shield.rotation.y -= dt*1.1;
      shield.rotation.x += dt*.55;
    }
    accent.value.copy(fire).lerp(molten,rage);
    strength.value = 1.616+.139*breath+.53*rage+windup*pulse*2;
    flash.value = Math.max(0,flash.value-dt*4.7);
    halo(dt,rage,windup);
    warning.scale.setScalar(1+.42*windup);
    warning.material.opacity = .388+windup*pulse*.61;
  }

  update(1);
  return {
    group,update,
    setBoss(stage) {
      group.name = stage.boss;
      setHelm(stage.id);
      fire.setHex(stage.color);
      molten.setHex(stage.id==='frost' ? 0x497ffc : 0xff890e);
      warning.material.color.setHex(stage.color);
      const stone = stage.id==='sand';
      group.scale.set(stone ? 2.68 : 2.45,stone ? 2.02 : 2.45,2.45);
      for (const {horn} of horns) horn.visible = stage.id==='oni';
      for (const {blade,tier} of blades) {
        blade.visible = !stone || tier===0;
        blade.scale.x = stone ? 2.8 : 1;
      }
    },
    setState(next,seconds=0) {
      state = next;
      timer = seconds;
      if (next !== 'telegraph') progress = 0;
    },
    setEnraged(active) { enraged = active; },
    setAdaptiveShield(active) { shield.visible = Boolean(active); },
    setTelegraphProgress(value) { progress = THREE.MathUtils.clamp(value,0,1); },
    flashHit() { flash.value = .742; },
    getAnchor(name = 'chest') {
      return (name === 'head' ? head : core).getWorldPosition(new THREE.Vector3());
    }
  };
}
