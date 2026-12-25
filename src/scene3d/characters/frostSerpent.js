import * as THREE from 'three';
import { approach } from './stance.js';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { createDragonScaleMaterial } from './dragonScaleMaterial.js';
import { createFrostCrown } from './frostCrown.js';
import { createFrostWings } from './frostWings.js';

const blue=0x183d78, azure=0x2ea7c7, pearl=0xcbf2ff;
const frost=0x78faff, violet=0x9d62ff;
const sides=[-1,1];

function curve(b,points,radii,color,glow=0,steps=10,radial=9){
  b.tube(points,radii,{radialSegs:radial,tubularSegs:steps,
    colorFn:()=>color,energyFn:()=>glow});
}

// The neck and whip tail use one continuous surface each. Advance a travelling
// wave along their bind positions and re-normalize bent normals for silky shading.
function spineWave(mesh,front){
  const {position,normal}=mesh.geometry.attributes;
  const base=position.array.slice(), normals=normal.array.slice();
  const end=front ? 1.47 : -2.87;
  const start=front ? .41 : -.68;
  position.setUsage(THREE.DynamicDrawUsage);
  normal.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.boundingSphere.radius+=1;
  function offset(z,t) {
    const u=THREE.MathUtils.clamp((z-start)/(end-start),0,1);
    return (front ? .123 : .373)*u*Math.sin(t-u*4.8);
  }
  return (t,head)=>{
    const dx=.013;
    for(let i=0;i<base.length;i+=3){
      const z=base[i+2],x=offset(z,t),y=offset(z,t+1.47);
      position.array[i]=base[i]+x;
      position.array[i+1]=base[i+1]+y;
      const nx=normals[i];
      const ny=normals[i+1];
      const nz=normals[i+2]-((offset(z+dx,t)-x)*nx+
        (offset(z+dx,t+1.47)-y)*ny)/dx;
      const inv=1/Math.max(1e-5,Math.hypot(nx,ny,nz));
      normal.array[i]=nx*inv;
      normal.array[i+1]=ny*inv;
      normal.array[i+2]=nz*inv;
    }
    position.needsUpdate=normal.needsUpdate=true;
    if(head) head.position.set(offset(end,t),1.19+offset(end,t+1.47),end);
  };
}

export function createFrostSerpent(parent){
  const root=joint(parent,'glacial-coil');
  const mat=createDragonScaleMaterial();
  const chest=joint(root,'dragon-chest',0,1.86,0);
  const core=joint(chest,'frost-heart',0,-.07,.69);
  const head=joint(chest,'dragon-skull');
  head.scale.setScalar(1.05);
  const face=createFrostCrown(head,mat);
  const flap=createFrostWings(chest,mat);
  smoothMesh(chest,mat,b=>{
    curve(b,[[0,-.09,-1.07],[0,-.07,-.64],[0,0,.04],[0,.04,.59]],
      [[.334,.31],[.594,.502],[.734,.683],[.565,.534]],blue,.03,22,20);
    curve(b,[[0,-.32,-.77],[0,-.429,-.24],[0,-.369,.36],[0,-.068,.6]],
      [.091,.176,.256,.176],pearl,0,16,14);
    for(let i=0;i<4;i++){
      const w=.624-i*.083, y=-.146-i*.134;
      curve(b,[[-w,y+.19,.31],[0,y,.867-i*.079],[w,y+.19,.31]],
        [.056,.126,.056],i%2 ? 0x4d729b : 0x658bb2,.02,14);
    }
    for(let i=0;i<6;i++){
      const z=.37-.237*i,y=.34-.026*i;
      curve(b,[[0,y,z],[0,y+.269,z-.081],[0,y+.56-.045*i,z-.31]],
        [.121,.08,.004],azure,.32);
    }
  },'wyrm-chest');
  const neck=spineWave(smoothMesh(chest,mat,b=>{
    curve(b,[[0,.031,.25],[0,.47,.527],[0,.921,.634],[0,1.269,.86],
      [0,1.322,1.167],[0,1.19,1.47]],[.574,.472,.374,.334,.295,.27],blue,.01,32,22);
    // Throat scutes follow the same travelling bend as the neck skin.
    for(let i=0;i<7;i++){
      const y=.068+i*.161, z=.827+i*.039+.23*(i/6)**4, width=.424-i*.035;
      curve(b,[[-width,y+.094,z-.192],[0,y-.028,z],[width,y+.094,z-.192]],
        [.048,.131-i*.005,.048],i%2 ? 0x6a8db1 : 0x789cc0,.015,12,8);
      for(const s of sides){
        const x=s*(.38-.013*i);
        curve(b,[[x*.65,y+.135,z-.377],[x*1.09,y+.236,z-.478],
          [x*1.54,y+.455,z-.732]],[.113,.084,.002],i%2 ? azure : 0x588ab5,.07,8,8);
      }
    }
  },'arched-neck'),true);
  const tail=spineWave(smoothMesh(chest,mat,b=>{
    const line=[[0,-.061,-.74],[.156,-.369,-1.24],[.589,-.841,-1.652],
      [1.167,-1.114,-2.022],[1.872,-1.168,-2.336],[2.281,-.82,-2.622],[2.354,-.364,-2.857]];
    curve(b,line,[.398,.294,.241,.169,.124,.093,.022],blue,.032,42,16);
    for(let i=1;i<line.length-1;i++) {
      const [x,y,z]=line[i];
      curve(b,[[x,y,z],[x+.103,y+.209,z-.096],[x+.241,y+.416,z-.287]],
        [.098,.077,.002],azure,.24,9,8);
    }
    for(const s of sides){
      curve(b,[[2.194,-.957,-2.517],[2.342+s*.105,-.66,-2.786],
        [2.328+s*.261,-.125,-3.017]],[.076,.099,.002],azure,.16);
    }
    curve(b,[[2.267,-.808,-2.616],[2.351,-.477,-2.856],[2.29,.078,-3.024]],
      [.075,.109,.003],pearl,.21);
  },'wave-tail'),false);
  const limbs=[];
  for(const side of sides) for(const fore of [true,false]){
    const leg=joint(chest,'frost-claw',side*(fore ? .516 : .429),-.069,fore ? .287 : -.629);
    const elbow=fore ? -.283 : .319;
    smoothMesh(leg,mat,b=>{
      // Thick haunch, flexed elbow and an extended carpus.
      curve(b,[[0,0,0],[side*.158,-.232,elbow*.32],[side*.304,-.527,elbow],
        [side*.365,-.813,.026],[side*.35,-1.044,.246]],
        [.304,fore ? .312 : .363,.184,.203,.119],blue,0,20,14);
      for(let i=0;i<3;i++){
        const x=side*(.24+.047*i), y=.091-i*.176;
        curve(b,[[x*.47,y,.173],[x,y,.018],[x*1.59,y+.172,-.385]],
          [.098,.126,.004],i===0 ? 0x759ecd : azure,.029);
      }
      curve(b,[[side*.375,-.532,elbow],[side*.493,-.774,.043],
        [side*.436,-1.056,.183]],[.085,.112,.021],azure);
      curve(b,[[side*.41,-.752,-.041],[side*.507,-.621,-.161],
        [side*.581,-.463,-.344]],[.092,.059,.003],pearl,.08);
      b.orb(side*.35,-1.065,.271,.224,.131,.173,blue);
      for(const d of [-1,0,1]){
        const x=side*.35+d*.126, z=d===0 ? .593 : .529;
        curve(b,[[x,-1.048,.274],[x+d*.032,-1.067,.399],
          [x+d*.057,-1.138,z-.066]],[.093,.084,.057],azure,0,8);
        curve(b,[[x+d*.057,-1.114,z-.089],[x+d*.069,-1.196,z],
          [x+d*.054,-1.357,z-.06]],[.064,.048,.002],pearl,.1,9);
      }
      curve(b,[[side*.184,-1.05,.259],[side*.098,-1.133,.182],
        [side*.098,-1.293,.226]],[.065,.051,.002],pearl);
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
    update({time,dt=0.05,windup,rage,stunned,fallen,action}){
      const hit=action.hit, down=Number(fallen), phase=time*2.89;
      const sway=Math.sin(time*1.19);
      const targetY=1.973-.173*Math.cos(phase-.38)+.24*windup-.26*hit-1.05*down;
      const targetZ=.13*Math.cos(time*1.19)+.44*hit-.22*windup;
      chest.position.x=approach(chest.position.x,.141*sway,10,dt);
      chest.position.y=approach(chest.position.y,targetY,10,dt);
      chest.position.z=approach(chest.position.z,targetZ,12,dt);
      chest.rotation.x=approach(chest.rotation.x,.067*Math.sin(phase)-.14*windup+.24*hit+.24*down,10,dt);
      chest.rotation.y=approach(chest.rotation.y,.092*Math.cos(time*1.19)+.14*action.side*windup,10,dt);
      chest.rotation.z=approach(chest.rotation.z,-.062*sway,10,dt);
      neck(phase+.49,head);
      tail(phase);
      flap(phase,windup,hit,rage,down,dt);
      face(phase,rage,windup,hit);
      head.rotation.x=approach(head.rotation.x,.166+.2*hit-.26*windup+(stunned ? .35 : 0),12,dt);
      head.rotation.y=approach(head.rotation.y,-.061*sway-.12*action.side*windup,12,dt);
      head.rotation.z=approach(head.rotation.z,.056*sway,12,dt);
      for(const {leg,fore,side} of limbs) {
        const gait=.13*Math.sin(phase+(fore ? 0 : 1.9)+side*.75);
        const reach=fore ? -.22-.18*windup-.92*hit : .86+.12*windup-.24*hit;
        leg.rotation.x=approach(leg.rotation.x,reach+gait,12,dt);
        leg.rotation.z=approach(leg.rotation.z,side*(.06+.24*windup+.08*rage),11,dt);
      }
    }
  };
}
