import * as THREE from 'three';

// Build the ruins once, with baked directional shading in one vertex-colour batch.
export function createSunkenCitadel(scene) {
  const positions = [], colors = [];
  let seed = 67;
  function random() {
    seed = seed*16807 % 2147483647;
    return seed/2147483647;
  }
  const tint = new THREE.Color();
  function triangle(a,b,c,color,shade) {
    positions.push(...a,...b,...c);
    tint.setHex(color).multiplyScalar(shade);
    for (let i=0; i<3; i++) colors.push(tint.r,tint.g,tint.b);
  }
  function tier(x,y,z,w,d,h,color,taper=1,lip=0,lean=0) {
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
    const base = corners.map(([a,b])=>[x+a*w*.5,y,z+b*d*.5]);
    const top = corners.map(([a,b])=>[x+lean+a*w*.5*taper,y+h,z+b*d*.5*taper]);
    for (let i=0; i<4; i++) {
      const j = (i+1)%4;
      const shade = [1.36,.58,.79,1.1][i];
      const a = base[i], b = base[j];
      const m = [(a[0]+b[0])*.5,y-lip,(a[2]+b[2])*.5];
      triangle(a,m,top[i],color,shade);
      triangle(m,b,top[j],color,shade);
      triangle(m,top[j],top[i],color,shade);
    }
    triangle(top[0],top[1],top[2],color,1.45);
    triangle(top[2],top[3],top[0],color,1.45);
  }

  // Layered sandstone mesas and broken spires along the distant skyline.
  for (let i=0; i<86; i++) {
    const angle = i*2.4;
    const distance = 37+random()*21;
    const x = Math.cos(angle)*distance, z = Math.sin(angle)*distance;
    const h = 3+random()*9+Math.sin(angle*5)*2;
    const w = 4+random()*11;
    const slope = x < -6 && x > -24 && z < 0 ? .38 : 1;
    tier(x,-3,z,w,9,h*slope+3,0x774849,.62,0,1);
    tier(x+1,h*slope-.3,z,w*.59,5.1,1.2,0x653a44,.93);
  }

  function pagoda(x,z,scale,floors) {
    const roof = 0x302535;
    const wall = 0x684047;
    let y = 2.3;
    tier(x,-1,z,4.8*scale,4.8*scale,3.4,0x51303b,.79);
    for (let i=0; i<floors; i++) {
      const w = scale*(3.3-i*.34);
      tier(x,y,z,w,w,1.65*scale,wall,.94);
      for (let k=-1; k<=1; k++) {
        tier(x+k*w*.26,y+.52*scale,z+w*.5,.13*scale,.09,.61*scale,0xffbb50);
      }
      y += scale*1.64;
      tier(x,y,z,w*1.55,w*1.55,.74*scale,roof,.48,.36*scale);
      tier(x,y-.12*scale,z,w*1.57,w*1.57,.12*scale,0xc7874d,.99,.36*scale);
      y += scale*.72;
    }
    tier(x,y,z,1.85*scale,1.85*scale,1.3*scale,roof,.17);
    tier(x,y+scale,z,.26*scale,.26*scale,2.1*scale,0xc68146,.08);
  }
  for (const [x,z,size,n] of [[13,-26,1,4],[18,-29,.72,3],[9,-31,.72,3],
    [24,-23,.86,2],[-23,-24,.83,3],[-28,-20,.6,2],[-29,3,1,4],[27,13,.84,3]]) {
    pagoda(x,z,size,n);
  }
  for (let i=0; i<17; i++) {
    const x = (i-8)*3.8;
    if (i===5 || i===6) continue;
    tier(x,-2,-26,1.12,1.62,5.7,0x5c3c44,.76);
    tier(x,3.66,-26,3.84,1.77,.46,0x453243);
    tier(x,4.12,-26,.29,.35,.64,0x723f3e);
  }

  // Gateposts frame the fight without entering the play area.
  for (const side of [-1,1]) {
    for (let i=0; i<3; i++) {
      const x = side*(7.7+i*2.82), z = -8-i*3.34;
      const h = 5.1+i*.68;
      tier(x,-.6,z,1.25,1.25,1.5,0x47333c,.72);
      tier(x,.9,z,.6,.6,h,0x70313a,.82);
      tier(x,h+.8,z,1.92,.86,.27,0x352438,.85,.18);
      tier(x,h+.53,z,.86,.86,.22,0xffaf48);
      tier(x,h+1.05,z,.44,.44,.8,0xae6444,.03);
    }
    for (let j=0; j<72; j++) {
      const x = side*(6.8+random()*10), z = random()*22-16;
      const s = .14+random()**3*1.3;
      tier(x,-.38,z,s*1.5,s,.4+s*random(),0x774239,.65,0,s*.24);
    }
    for (let j=0; j<6; j++) {
      const h = random()*2.5;
      tier(side*(8.4+j*.82),-.24,-3+j*.35,.68,1.1,h,0x563541,.8,0,side*h*.32);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const citadel = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    vertexColors:true, side:THREE.DoubleSide
  }));
  citadel.name = 'sunken-citadel';
  scene.add(citadel);

  const flags = new THREE.PlaneGeometry(2.9,1.15,12,3);
  const cloth = new THREE.MeshBasicMaterial({color:0xab2938,side:THREE.DoubleSide});
  const banners = new THREE.InstancedMesh(flags,cloth,6);
  const transform = new THREE.Object3D();
  for (let i=0; i<6; i++) {
    const side = i%2 ? 1 : -1, j = Math.floor(i/2);
    transform.position.set(side*(9.15+j*2.82),5+j*.68,-8-j*3.34);
    transform.rotation.y = side===1 ? 0 : Math.PI;
    transform.updateMatrix();
    banners.setMatrixAt(i,transform.matrix);
  }
  banners.frustumCulled = false;
  scene.add(banners);
  const p = flags.attributes.position, uv = flags.attributes.uv;
  return time => {
    for (let i=0; i<p.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const wave = 8*u-4*time+v;
      p.setZ(i,u*(.36*Math.sin(wave)+.09*Math.sin(wave*2.8)));
      p.setY(i,(v-.5)*1.15+u*(.17*Math.cos(wave)-.38));
      p.setX(i,(u-.5)*2.9-u*u*.44*(1-Math.abs(2*v-1)));
    }
    p.needsUpdate = true;
  };
}
