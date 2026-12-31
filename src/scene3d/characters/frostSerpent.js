import * as THREE from 'three';
import { approach } from './stance.js';
import { joint } from './armorGeometry.js';
import { smoothMesh } from './smoothGeometry.js';
import { createDragonScaleMaterial } from './dragonScaleMaterial.js';
import { createFrostCrown } from './frostCrown.js';
import { createFrostWings } from './frostWings.js';

const blue=0x0b1c44, azure=0x1970a8, pearl=0x7ecae8;
const frost=0x64faff, violet=0x964eff;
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
  // Factor the travelling wave into two stationary bases. Reuse their
  // derivatives for the normals instead of sampling four sines per vertex.
  const basis=new Float32Array(position.count*4);
  const dx=.013;
  for(let i=0;i<position.count;i++){
    const z=base[3*i+2], j=i*4;
    const a=offset(z,0), b=offset(z,Math.PI/2);
    basis[j]=a;
    basis[j+1]=b;
    basis[j+2]=(offset(z+dx,0)-a)/dx;
    basis[j+3]=(offset(z+dx,Math.PI/2)-b)/dx;
  }
  return (t,head)=>{
    const cx=Math.cos(t), sx=Math.sin(t), cy=Math.cos(t+1.47), sy=Math.sin(t+1.47);
    for(let i=0,j=0;i<base.length;i+=3,j+=4){
      const a=basis[j],b=basis[j+1], da=basis[j+2],db=basis[j+3];
      position.array[i]=base[i]+a*cx+b*sx;
      position.array[i+1]=base[i+1]+a*cy+b*sy;
      const nx=normals[i],ny=normals[i+1];
      const nz=normals[i+2]-((da*cx+db*sx)*nx+(da*cy+db*sy)*ny);
      const inv=1/Math.sqrt(Math.max(1e-10,nx*nx+ny*ny+nz*nz));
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
  // Real 3-joint articulated dragon limbs: shoulder/hip -> elbow/knee -> wrist/paw+claws!
  // Moves organically with inertial lag instead of swinging as one rigid stick.
  const limbs=[];
  for(const side of sides) for(const fore of [true,false]){
    const leg=joint(chest,'frost-claw',side*(fore ? .516 : .429),-.069,fore ? .287 : -.629);
    const elbow=fore ? -.283 : .319;
    const kneePos=[side*.304,-.527,elbow];
    const pawPos=[side*.046,-.517,.246-elbow];
    // 1. Upper arm / haunch + swept shoulder ridges
    smoothMesh(leg,mat,b=>{
      curve(b,[[0,0,0],[side*.158,-.232,elbow*.32],kneePos],
        [.304,fore ? .312 : .363,.198],blue,0,14,14);
      for(let i=0;i<3;i++){
        const x=side*(.24+.047*i), y=.091-i*.176;
        curve(b,[[x*.47,y,.173],[x,y,.018],[x*1.59,y+.172,-.385]],
          [.098,.126,.004],i===0 ? 0x759ecd : azure,.06);
      }
      b.orb(kneePos[0],kneePos[1],kneePos[2],.185,.18,.185,blue,0,12,10);
    },'dragon-upper-limb');
    // 2. Forearm / shin + crystal spur (pivots independently at elbow/knee!)
    const knee=joint(leg,'dragon-knee',kneePos[0],kneePos[1],kneePos[2]);
    smoothMesh(knee,mat,b=>{
      curve(b,[[0,0,0],[side*.061,-.286,.026-elbow],pawPos],
        [.19,.205,.124],blue,0,14,12);
      curve(b,[[side*.071,0,0],[side*.189,-.247,.043-elbow],
        [side*.132,-.529,.183-elbow]],[.086,.114,.022],azure,.08);
      curve(b,[[side*.106,-.225,-.041-elbow],[side*.203,-.094,-.161-elbow],
        [side*.277,.064,-.344-elbow]],[.092,.06,.003],violet,.22);
    },'dragon-lower-limb');
    // 3. Wrist / paw + 4 articulated icy talons (flexes open on windup, snaps shut on hit!)
    const paw=joint(knee,'dragon-paw',pawPos[0],pawPos[1],pawPos[2]);
    smoothMesh(paw,mat,b=>{
      b.orb(0,-.02,.025,.225,.134,.175,blue,.04,12,10);
      for(const d of [-1,0,1]){
        const x=d*.126, z=d===0 ? .347 : .283;
        curve(b,[[x,-.004,.028],[x+d*.032,-.023,.153],
          [x+d*.057,-.094,z-.066]],[.094,.085,.057],azure,.06,8);
        curve(b,[[x+d*.057,-.07,z-.089],[x+d*.069,-.152,z],
          [x+d*.054,-.313,z-.06]],[.065,.049,.002],pearl,.18,9);
      }
      curve(b,[[-side*.166,-.006,.013],[-side*.252,-.089,-.064],
        [-side*.252,-.249,-.02]],[.066,.052,.002],pearl,.16);
    },'dragon-paw-claws');
    limbs.push({leg,knee,paw,fore,side});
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
      const dive=action.intro?.impact || 0, flare=action.intro?.swing || 0;
      const hit=action.hit, down=Number(fallen), phase=time*2.89;
      const sway=Math.sin(time*1.19);
      // Living figure-8 aerial drift + slow majestic sky-roar surge during idle flight
      const hoverX=.18*Math.sin(time*.82)+.06*sway;
      const roarPulse=Math.max(0,Math.sin(time*.55-.8))*.16*(1-hit)*(1-down);
      const bank=Math.cos(time*.82)*.1;
      const targetY=1.973-.173*Math.cos(phase-.38)+.28*windup+roarPulse-.28*hit-1.05*down;
      const targetZ=.15*Math.cos(time*.96)+.48*hit-.24*windup;
      chest.position.x=approach(chest.position.x,hoverX,8,dt);
      chest.position.y=approach(chest.position.y,targetY,9,dt);
      chest.position.z=approach(chest.position.z,targetZ,11,dt);
      chest.rotation.x=approach(chest.rotation.x,.067*Math.sin(phase)-.18*windup-roarPulse*.45+.28*hit+.24*down,10,dt);
      chest.rotation.y=approach(chest.rotation.y,.092*Math.cos(time*.96)+.14*action.side*windup,9,dt);
      chest.rotation.z=approach(chest.rotation.z,-.062*sway-bank*.65,9,dt);
      neck(phase+.49,head);
      tail(phase);
      flap(phase,Math.max(windup,roarPulse*1.4,flare),Math.max(hit,dive),rage,down,dt);
      face(phase,rage,Math.max(windup,roarPulse*1.8,flare),Math.max(hit,dive));
      head.rotation.x=approach(head.rotation.x,.166+.22*hit-.28*windup-roarPulse*.32+(stunned ? .35 : 0),11,dt);
      head.rotation.y=approach(head.rotation.y,-.061*sway-.12*action.side*windup,10,dt);
      head.rotation.z=approach(head.rotation.z,.056*sway,10,dt);
      // 3-joint articulated leg animation with inertial lag across hip -> knee -> paw!
      for(const {leg,knee,paw,fore,side} of limbs) {
        const lag=fore ? 0 : 1.75;
        const hipWave=.16*Math.sin(phase+lag+side*.68);
        const kneeWave=.22*Math.sin(phase+lag-.55+side*.68);
        const pawWave=.24*Math.sin(phase+lag-1.05+side*.68);
        const hipX=fore ? -.24-.22*windup-.96*hit-roarPulse*.8 : .82+.18*windup-.26*hit;
        const kneeBend=fore ? -.28+.38*windup-.46*hit : .36-.18*windup+.24*hit;
        const pawFlex=fore ? .24-.58*windup+.62*hit : .2-.28*windup+.32*hit;
        leg.rotation.x=approach(leg.rotation.x,hipX+hipWave,12,dt);
        leg.rotation.z=approach(leg.rotation.z,side*(.08+.26*windup+.1*rage),10,dt);
        leg.rotation.y=approach(leg.rotation.y,side*(.08*windup-.16*hit),10,dt);
        knee.rotation.x=approach(knee.rotation.x,kneeBend+kneeWave,11,dt);
        knee.rotation.z=approach(knee.rotation.z,-side*(.05+.12*windup),10,dt);
        paw.rotation.x=approach(paw.rotation.x,pawFlex+pawWave,13,dt);
        paw.rotation.z=approach(paw.rotation.z,side*.08*Math.sin(phase-1.0),12,dt);
      }
    }
  };
}
