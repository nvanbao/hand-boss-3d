import { createHalberdStance } from './characters/halberdStance.js';
import * as THREE from 'three';
import { createHuntHelms } from './characters/huntHelms.js';
import { createThunderBow } from './characters/thunderBow.js';
import { createFlameHalberd } from './characters/flameHalberd.js';
import { createFlameRegalia } from './characters/flameRegalia.js';
import { weaponMotion } from './characters/weaponMotion.js';
import { createFoxKnight } from './characters/foxKnight.js';
import { createSwordTrail } from './characters/swordTrail.js';
import { addFooting, approach, poseLegs } from './characters/stance.js';

export function createPlayerRig(scene, position = new THREE.Vector3(-.9,0,2.65)) {
  const group = new THREE.Group();
  group.name = 'Bạch Hồ';
  group.userData.hero='fox';
  group.position.copy(position);
  group.rotation.y = Math.PI - .16;
  scene.add(group);

  const { torso,head,core,arms,legs,sword,scarf,wings,drones,material } = createFoxKnight(group);
  const setHelm = createHuntHelms(head,material);
  const bow=createThunderBow(arms[1].hand,material);
  const halberd=createFlameHalberd(arms[0].hand,material);
  const wield=createHalberdStance(arms,halberd);
  let dressFlame;
  let hawk=false, flame=false, style=0, nextStyle=0, pitch=0;
  const ring = addFooting(group,.79,0x2fcfff);
  const trail = createSwordTrail(group,sword);
  const { accent, strength, flash } = material.uniforms;
  const up = new THREE.Vector3(0,1,0);
  const aim = new THREE.Vector3();
  const grip = new THREE.Quaternion();
  const rotation = new THREE.Quaternion();
  let state = 'idle', duration = 0, age = 0, time = 0;
  let charge = 0, strafe = 0, spread = 0, guarding = false;
  let armPose = null;
  let motion = null, cycle = 0;

  function animateSword(dt, stroke, guard, casting) {
    const { shoulder, elbow, hand } = arms[0];
    grip.copy(torso.quaternion).multiply(shoulder.quaternion)
      .multiply(elbow.quaternion).multiply(hand.quaternion).invert();
    // Aim in character space, independent of elbow flexion. The blade follows
    // a high-to-low arc and folds against the wrist for a two-handed cast.
    if (state === 'slash') {
      aim.set(...stroke.aim);
      aim.y+=pitch*.72;
    } else if (guard) aim.set(.883,.416,.068);
    else if (casting) aim.set(-.48,-.02,-.91);
    else aim.set(-.92,-.35+.055*Math.sin(time*2.1),.24);
    rotation.setFromUnitVectors(up,aim.normalize()).premultiply(grip);
    sword.quaternion.slerp(rotation,1-Math.exp(-dt*(state==='slash' ? 42 : 15)));
    sword.scale.set(1, approach(sword.scale.y, casting ? .28 : 1, 18, dt), 1);
  }

  function update(dt) {
    time += dt;
    age += dt;
    if (material.uniforms.uTime) material.uniforms.uTime.value = time;
    if (duration && age >= duration && state !== 'defeat') state = 'idle';
    const wind = Math.sin(time*2.9);
    const dx = position.x + strafe*2.3 - group.position.x;
    if (!motion) group.position.x = approach(group.position.x,position.x+strafe*2.3,8.5,dt);
    const vx = motion?.vx || 0, vz = motion?.vz || 0;
    const speed = Math.hypot(vx,vz);
    const run = Math.min(1,speed/3.7);
    cycle += dt*run*14;
    const stride = .36*run*Math.sin(cycle)/Math.max(1,speed);
    const yawToBoss = group.rotation.y;
    const sideStep = stride*(vx*Math.cos(yawToBoss)-vz*Math.sin(yawToBoss));
    const forward = stride*(vx*Math.sin(yawToBoss)+vz*Math.cos(yawToBoss));
    const lean = THREE.MathUtils.clamp(motion ? vx*.048 : dx*.36,-.42,.42);
    const guard = state === 'guard' || (guarding && state === 'idle');
    const slash = state === 'slash';
    const strike = state === 'attack';
    const ultimate = state === 'ultimate';
    const casting = ultimate || state === 'charge' || charge>.05;
    const struck = state === 'hit';
    const down = state === 'defeat';
    const progress=age/(duration || .38);
    const stroke=slash ? weaponMotion(progress,style) : null;
    const smooth=THREE.MathUtils.smoothstep;
    const raise=strike ? smooth(progress,0,.27)*(1-smooth(progress,.58,1)) : 0;
    const kick=strike ? smooth(progress,.38,.49)*(1-smooth(progress,.49,.86)) : 0;
    const thrust=flame && style===0;
    const chop=style===2;
    const swing=slash ? stroke.cut : 0;
    const recoil=kick*(chop ? 1.3 : 1);
    const ready = guard || casting;
    const bend = down ? 1.94 : .42 + Math.abs(lean) + .08*wind + .4*swing + (ready ? .36 : 0);
    const waist = poseLegs(legs,.126,.208,bend+(motion?.dashing ? .55 : 0),
      .106+.087*wind,dt,sideStep,-forward,.14*run*Math.cos(cycle));
    torso.position.y = approach(torso.position.y, waist + .022*wind - .04*recoil, 18, dt);
    torso.position.x = approach(torso.position.x, lean*.29, 16, dt);
    torso.position.z = approach(torso.position.z, swing*(thrust ? .39 : .24) + .11*raise - recoil*.14, 18, dt);
    const poleTurn=slash && flame ? stroke.yaw*(thrust ? .24 : style===1 ? -.77 : .5)-.39*swing : 0;
    const yaw = slash ? (flame ? poleTurn : stroke.yaw) : strike ? -.17-(style===1 ? .46 : .23)*raise+.25*recoil : ready ? 0 : -.183;
    torso.rotation.y = approach(torso.rotation.y,yaw,16,dt);
    torso.rotation.z = approach(torso.rotation.z,lean+(style===1 ? -.19 : .19)*swing+(style===1 ? -.27 : .09)*raise,14,dt);
    torso.rotation.x = approach(torso.rotation.x,down ? 1.02 : struck ? -.31 : ready ? .182 : .043+(chop ? .32 : .15)*swing-.14*recoil,14,dt);
    // Smooth head damping eliminates snapping between idle, strafe, guard, and slash.
    head.rotation.x = approach(head.rotation.x, down ? .46 : -.062+.04*wind+.06*swing, 14, dt);
    head.rotation.y = approach(head.rotation.y, -torso.rotation.y*.73 + strafe*.38, 14, dt);
    head.rotation.z = approach(head.rotation.z, -lean*.57, 14, dt);

    if (flame) wield(slash ? age/(duration || .39) : 0,style,guard,casting,pitch,wind);
    else for (const {side,shoulder,elbow,hand} of arms) {
      const blade = side < 0;
      let lift = blade ? -.176 : -.319;
      let open = .231 + side*.025*wind;
      let turn = -side*.094;
      let flex = blade ? .49 : .967;
      let wristTwist = 0;
      if (down) { lift = .65; flex = .28; }
      else if (struck) { lift = .65; open = .83; }
      else if (slash) {
        lift = blade ? stroke.lift : -.53-.59*stroke.weight+1.21*swing;
        flex = blade ? 1.05-.91*swing : 1.45-.74*swing;
        turn = blade ? stroke.turn : -.45*stroke.yaw;
        open = blade ? .18+.26*stroke.weight : .31+.59*swing;
        wristTwist = blade ? (stroke.wrist || 0) : -side*.16*swing;
      } else if (strike) {
        // Draw the supporting arm in, drive the rail out and absorb
        // recoil at the elbow. Shot two banks and shot three braces.
        lift=blade ? -.31-.76*raise+.38*recoil : -.44-(.95+pitch)*raise+.13*recoil;
        flex=blade ? .83+.49*raise-.53*recoil : .96-.8*raise+.89*recoil;
        turn=blade ? .93*raise : .11+.22*raise;
        open=.22-.16*raise+(chop ? .18 : .07)*recoil;
        wristTwist = blade ? .26*raise : -.16*recoil;
      } else if (guard) {
        lift = -.594; flex = 1.73; turn = -side*.57; open = -.12;
        wristTwist = side*.72;
      } else if (casting) {
        lift = ultimate ? -1.49 : -.45;
        flex = ultimate ? .14 : 1.19;
        turn = -side*(ultimate ? .314 : .39);
        open = ultimate ? .03 : .492-.467*charge;
      } else if (armPose && state === 'idle') {
        const {height,reach} = armPose[blade ? 0 : 1];
        lift = -.06-height*1.965;
        flex = .817-reach*.474;
        turn = side*(reach-.45)*1.45;
        open = .112+.492*reach;
      }
      const armRate = slash || strike ? 22 : 13;
      const elbowRate = slash || strike ? 19 : 12;
      shoulder.rotation.set(
        approach(shoulder.rotation.x,lift,armRate,dt),
        approach(shoulder.rotation.y,turn,armRate,dt),
        approach(shoulder.rotation.z,side*open,armRate,dt),'YZX'
      );
      elbow.rotation.x = approach(elbow.rotation.x,-flex,elbowRate,dt);
      hand.rotation.y = approach(hand.rotation.y,wristTwist,16,dt);
      hand.rotation.x = approach(hand.rotation.x,slash && blade ? -.22*stroke.cut : 0,16,dt);
    }
    if (hawk) bow.aim(torso,arms[1],strike ? pitch : guard ? .6 : -.29,recoil,raise,style);
    else if (!flame) animateSword(dt,stroke,guard,casting);
    trail(!hawk && slash,dt,flame ? 2 : style===1 ? 1 : 0,flame ? halberd : sword);
    spread = approach(spread,ultimate ? 1 : Math.max(charge,.59*swing),10,dt);
    for (const {wing,side,tier} of wings) {
      const angle = 2.02+tier*.261 - spread*(1.424-.302*tier);
      wing.rotation.z = -side*(angle+.032*wind);
      wing.rotation.x = -.3;
      wing.scale.y = ((hawk ? 1.21 : .69)+spread*.698)*(1-.106*tier);
      if (hawk) wing.rotation.z += side*.84;
    }
    for (const [i,drone] of drones.entries()) {
      const side = i===0 ? -1 : 1;
      drone.position.set(side*(.957+.086*Math.sin(time*2)+spread*.218),1.52+.109*Math.cos(time*2.6+i*2)+spread*.53,-.38+.15*Math.sin(time*2.1+i));
      drone.rotation.y = time*1.81;
    }
    scarf(time,lean,Math.max(spread,run*.5));
    ring.scale.setScalar(motion?.invulnerable ? 1.34 : 1);
    const tint = struck ? 0xff493d : casting ? 0xce42ff : guard ? 0xffb329 : flame ? 0xff5a24 : 0x20eaff;
    accent.value.setHex(hawk && tint===0x20eaff ? 0xe581ff : tint);
    ring.material.color.copy(accent.value);
    strength.value = 1.54+.19*wind+spread*1.47;
    flash.value = Math.max(0,flash.value-dt*4.3);
  }

  update(1);
  return {
    group, update,
    resetPreviewPose(){
      motion=armPose=null;
      guarding=false;
      strafe=charge=spread=pitch=0;
      group.position.copy(position);
      this.setState('idle');
    },
    setHero(hero) {
      if(group.userData.hero!==hero.id) trail(false,1);
      if(flame && hero.id!=='flame'){
        for(const {elbow,hand} of arms){
          elbow.rotation.set(0,0,0);
          hand.rotation.set(0,0,0);
        }
      }
      group.name = hero.name;
      hawk = hero.id==='hawk';
      flame = hero.id==='flame';
      if (flame && !dressFlame) dressFlame=createFlameRegalia(torso,arms,legs,material);
      dressFlame?.(flame);
      for(const {wing} of wings) wing.visible=!flame;
      group.userData.hero=hero.id;
      setHelm(hero.id);
      sword.visible=!hawk && !flame;
      halberd.visible=flame;
      if(flame) wield(0,0,false,false,0,0);
      bow.bow.visible=hawk;
      nextStyle=0;
      pitch=0;
      for (const d of drones) d.visible = !hawk && !flame;
    },
    setMotion(pose, target) {
      motion = pose;
      group.position.x = pose.x;
      group.position.z = pose.z;
      group.rotation.y = Math.atan2(target.x-pose.x,target.z-pose.z);
    },
    setStrafeX(x) { strafe = THREE.MathUtils.clamp(x || 0,-1,1); },
    setArmPose(hands) { armPose = hands; },
    setChargeLevel(level) { charge = THREE.MathUtils.clamp(level,0,1); },
    setGuarding(active) { guarding = active; },
    get state() { return state; },
    aimAt(point) {
      const {x,y,z}=group.position;
      pitch=Math.max(-.36,Math.min(.62,(point.y-y-1.56)/Math.max(1,Math.hypot(point.x-x,point.z-z))));
    },
    setState(next, seconds = 0, comboIndex) {
      if(next==='attack' || next==='slash') {
        next=hawk ? 'attack' : 'slash';
        style=comboIndex ?? nextStyle;
        nextStyle=(style+1)%3;
      }
      if(next==='idle') { nextStyle=0; pitch=0; }
      state = next;
      duration = seconds;
      age = 0;
    },
    flashHit() { flash.value = .67; },
    getAnchor(name = 'chest') {
      if (name==='muzzle') return bow.muzzle.getWorldPosition(new THREE.Vector3());
      if (name === 'front') {
        if (flame && state==='slash') return halberd.localToWorld(new THREE.Vector3(.08,1.72,0));
        const point = new THREE.Vector3();
        if (state === 'ultimate') {
          arms[0].hand.getWorldPosition(point);
          point.lerp(arms[1].hand.getWorldPosition(new THREE.Vector3()),.5);
        } else {
          arms[state === 'slash' ? 0 : 1].hand.getWorldPosition(point);
        }
        return point;
      }
      return (name === 'head' ? head : core).getWorldPosition(new THREE.Vector3());
    }
  };
}
