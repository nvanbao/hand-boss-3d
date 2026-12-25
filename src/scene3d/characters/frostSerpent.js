import * as THREE from 'three';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { createDragonScaleMaterial } from './dragonScaleMaterial.js';
import { createFrostWings } from './frostWings.js';

const night=0x091c43, blue=0x215ca4, azure=0x3d9cd4, pearl=0xc5edfc;
const frost=0x75faff, violet=0x6955c7, horn=0x5265a0;
const sides=[-1,1];

function curve(b,points,radii,color,glow=0,steps=10,radial=9){
  b.tube(points,radii,{radialSegs:radial,tubularSegs:steps,
    colorFn:()=>color,energyFn:()=>glow});
}

function crown(head,mat){
  smoothMesh(head,mat,b=>{
    b.orb(0,.02,0,.405,.345,.48,blue,.03,24,16);
    curve(b,[[0,.04,.1],[0,.036,.38],[0,-.027,.71]],
      [[.366,.266],[.275,.174],[.207,.121]],azure,0,16,16);
    b.orb(0,-.097,.37,.269,.086,.375,night);
    b.orb(0,.148,.42,.072,.051,.15,frost,.85);
    for(const s of sides){
      // Hooked brow, narrow luminous eyes and two swept horns on each temple.
      b.orb(s*.269,.078,.322,.12,.074,.139,night,0,14,9);
      b.orb(s*.287,.083,.366,.084,.041,.115,frost,1.26);
      b.orb(s*.108,.06,.719,.045,.024,.043,night);
      curve(b,[[s*.095,.126,.55],[s*.333,.19,.318],[s*.419,.263,.04],
        [s*.61,.35,-.35]],[.026,.096,.095,.003],pearl,.12);
      curve(b,[[s*.203,.19,.04],[s*.31,.414,-.242],[s*.454,.555,-.51],
        [s*.55,.83,-.87]],[.165,.122,.072,.004],horn,.22,16,12);
      curve(b,[[s*.371,.481,-.36],[s*.455,.553,-.51],[s*.55,.84,-.875]],
        [.105,.075,.003],pearl,.42);
      for(let i=0;i<3;i++){
        const y=.086-i*.115;
        curve(b,[[s*.265,y,.18],[s*.445,y+.016,0],
          [s*(.75-i*.065),y+.095-i*.085,-.42+i*.09]],[.118,.092,.004],
          i===1 ? azure : blue,.14);
      }
      for(const z of [.29,.43,.58]){
        curve(b,[[s*.186,-.05,z],[s*.175,-.17,z],[s*.15,z===.58 ? -.325 : -.23,z-.031]],
          [.041,.025,.002],pearl,.13,6,7);
      }
    }
  },'rime-crown');
  const jaw=joint(head,'fang-jaw',0,-.127,.065);
  smoothMesh(jaw,mat,b=>{
    curve(b,[[0,0,-.12],[0,-.069,.22],[0,-.023,.627]],
      [[.276,.145],[.237,.087],[.156,.052]],blue,.03,12,14);
    for(const s of sides) curve(b,[[s*.133,0,.49],[s*.145,.069,.535],[s*.152,.143,.511]],
      [.039,.023,.003],pearl,.26,6);
    b.orb(0,.011,.29,.143,.036,.23,frost,.63);
  },'ice-breath');
  return jaw;
}

// The neck and whip tail use one continuous surface each. Advance a travelling
// wave along their bind positions and correct the normals for the bend.
function spineWave(mesh,front){
  const {position,normal}=mesh.geometry.attributes;
  const base=position.array.slice(), normals=normal.array.slice();
  const end=front ? 1.38 : -3.54;
  const start=front ? .41 : -.68;
  position.setUsage(THREE.DynamicDrawUsage);
  normal.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.boundingSphere.radius+=1;
  function offset(z,t) {
    const u=THREE.MathUtils.clamp((z-start)/(end-start),0,1);
    return (front ? .123 : .52)*u*Math.sin(t-u*4.8);
  }
  return (t,head)=>{
    const dx=.013;
    for(let i=0;i<base.length;i+=3){
      const z=base[i+2],x=offset(z,t),y=offset(z,t+1.47);
      position.array[i]=base[i]+x;
      position.array[i+1]=base[i+1]+y;
      normal.array[i+2]=normals[i+2]-((offset(z+dx,t)-x)*normals[i]+
        (offset(z+dx,t+1.47)-y)*normals[i+1])/dx;
    }
    position.needsUpdate=normal.needsUpdate=true;
    if(head) head.position.set(offset(end,t),.61+offset(end,t+1.47),end);
  };
}

export function createFrostSerpent(parent){
  const root=joint(parent,'glacial-coil');
  const mat=createDragonScaleMaterial();
  const chest=joint(root,'dragon-chest',0,1.86,0);
  const core=joint(chest,'frost-heart',0,-.07,.69);
  const head=joint(chest,'dragon-skull');
  const jaw=crown(head,mat);
  const flap=createFrostWings(chest,mat);
  smoothMesh(chest,mat,b=>{
    curve(b,[[0,-.09,-1.07],[0,-.07,-.64],[0,0,.04],[0,.04,.59]],
      [[.256,.27],[.449,.426],[.587,.56],[.45,.46]],blue,.03,22,20);
    curve(b,[[0,-.32,-.77],[0,-.429,-.24],[0,-.369,.36],[0,-.068,.6]],
      [.091,.176,.256,.176],pearl,0,16,14);
    b.orb(0,-.045,.682,.15,.21,.132,frost,.89);
    for(let i=0;i<6;i++){
      const z=.37-.237*i,y=.34-.026*i;
      curve(b,[[0,y,z],[0,y+.269,z-.081],[0,y+.56-.045*i,z-.31]],
        [.121,.08,.004],azure,.32);
    }
  },'wyrm-chest');
  const neck=spineWave(smoothMesh(chest,mat,b=>{
    curve(b,[[0,.079,.37],[0,.38,.724],[0,.706,.922],[0,.72,1.13],[0,.61,1.38]],
      [.414,.325,.267,.235,.261],azure,.04,28,20);
    curve(b,[[0,-.029,.618],[0,.251,.94],[0,.437,1.17],[0,.468,1.39]],
      [.18,.143,.112,.115],pearl,.02,18,12);
    for(let i=0;i<4;i++) {
      const z=.53+.17*i,y=.29+.12*i;
      curve(b,[[0,y,z],[0,y+.245,z-.08],[0,y+.42,z-.26]],
        [.108,.063,.002],pearl,.27);
    }
  },'arched-neck'),true);
  const tail=spineWave(smoothMesh(chest,mat,b=>{
    curve(b,[[0,-.061,-.74],[.16,-.27,-1.27],[.74,-.72,-1.93],
      [1.36,-.74,-2.58],[1.76,-.38,-3.04],[1.58,.17,-3.54]],
      [.354,.273,.204,.142,.072,.005],blue,.058,42,16);
    for(let i=0;i<6;i++) {
      const x=i*.22,y=i<3 ? -.14-i*.138 : -.56,z=-1.18-i*.251;
      curve(b,[[x,y,z],[x,y+.17,z-.084],[x+.077,y+.31,z-.27]],
        [.082,.064,.002],azure,.32,7,7);
    }
    for(const s of sides) curve(b,[[1.688,-.32,-3.11],[1.75+s*.143,-.134,-3.33],
      [1.52+s*.32,.23,-3.63]],[.063,.12,.003],frost,.55);
  },'wave-tail'),false);
  const limbs=[];
  for(const side of sides) for(const fore of [true,false]){
    const leg=joint(chest,'frost-claw',side*(fore ? .4 : .32),-.123,fore ? .36 : -.67);
    const bend=fore ? -.29 : .21;
    smoothMesh(leg,mat,b=>{
      curve(b,[[0,0,0],[side*.18,-.36,bend],[side*.226,-.707,-.114],
        [side*.215,-.849,.048]],[fore ? .194 : .248,.157,.088,.11],blue,0,16,12);
      b.orb(side*.22,-.854,.089,.167,.083,.144,azure);
      for(const d of [-1,0,1]){
        const x=side*.215+d*.087;
        curve(b,[[x,-.833,.11],[x+d*.024,-.891,.239],
          [x+d*.032,-1.013,.235]],[.051,.038,.002],pearl,.15,7,7);
      }
    },'dragon-limb');
    limbs.push({leg,fore,side});
  }
  const crest=joint(chest,'ascension-frost');
  smoothMesh(crest,mat,b=>{
    for(const s of sides) for(let i=0;i<5;i++){
      const x=s*(.32+i*.136),y=1.5-i*.203;
      curve(b,[[s*.21,.29,.16-i*.16],[x,.74-i*.095,-.4-i*.073],
        [x*1.6,y,-.87-i*.14]],[.117,.137,.003],i%2 ? violet : frost,.52);
    }
  },'winter-spines');
  return {
    root,head,core,material:mat,
    awaken(time,rage,windup){
      crest.visible=rage>.02;
      crest.scale.setScalar(.12+rage*(.88+.14*windup));
    },
    update({time,windup,rage,stunned,fallen,action}){
      const hit=action.hit, down=Number(fallen), phase=time*2.89;
      const sway=Math.sin(time*1.19);
      chest.position.set(.239*sway,1.89-.139*Math.cos(phase)+.21*windup-.26*hit-1.05*down,
        .13*Math.cos(time*1.19)+.41*hit-.208*windup);
      chest.rotation.set(.067*Math.sin(phase)-.13*windup+.22*hit+.24*down,
        .2*Math.cos(time*1.19)+.128*action.side*windup,-.103*sway);
      neck(phase+.49,head);
      tail(phase);
      flap(phase,windup,hit,rage,down);
      head.rotation.set(.15+.18*hit-.25*windup+(stunned ? .35 : 0),-.123*sway,.056*sway);
      jaw.rotation.x=.23+.43*windup+.58*hit+.084*Math.sin(phase);
      for(const {leg,fore,side} of limbs) {
        leg.rotation.x=(fore ? -.34 : .67)+.106*Math.sin(phase+side)-(fore ? .84 : .17)*hit;
        leg.rotation.z=side*(.08+.22*windup);
      }
    }
  };
}
