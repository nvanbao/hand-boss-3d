import * as THREE from 'three';

const tints={sand:0xffbf58,frost:0x99eaff,oni:0xff5027,storm:0xbb94ff,void:0xf28cff,abyss:0xff2846};
const kinds={sandpit:0,cyclone:1,ice:2,flame:3,bolt:4,vortex:5,star:6};

// Static coordinates encode distance along the band, across it, and band ID.
// 0 is the damage area, 1 the boundary, 2 and 3 the two animated ribbons.
function bands(first,last) {
  const segments=96, vertices=[], indices=[];
  for(let id=first;id<=last;id++){
    for(let i=0;i<=segments;i++){
      const n=vertices.length/3, u=i/segments;
      vertices.push(u,0,id, u,1,id);
      if(i<segments) indices.push(n,n+1,n+2,n+2,n+1,n+3);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  return geo;
}

const vertexShader=`
  uniform float kind,clockTime,radius,innerRadius,charge;
  uniform bool warning,live;
  varying vec3 ribbon;
  void main(){
    ribbon=position;
    float u=position.x, v=position.y, band=position.z;
    float a=u*6.2831853, b=a, t=clockTime;
    float r=radius, y=0.;
    if(band<.5){
      r=mix(innerRadius,radius,v);
    }else if(band<1.5){
      r-=v*.066;
      y=.022+.024*v;
    }else{
      float j=band-2.;
      y=.068+.061*v;
      if(warning){
        r*=.73+j*.14+v*.035;
      }else if(kind==0.){
        b=2.*a+j*3.14159-4.*t;
        r*=.95-.77*u-.08*v;
      }else if(kind==1.){
        b=a*2.74+j*3.14159-7.*t;
        r*=.12+u*(.95+.13*sin(a*3.-t*6.))-.08*v;
        y=3.8*u+(.22+.58*u)*v;
      }else if(kind==2.){
        b=a+j;
        r*=.89-.39*j-.15*v;
        float peak=pow(max(0.,cos(16.*a)),2.);
        y+=v*peak*(.65+.36*sin(a*5.+t*3.+j));
      }else if(kind==3.){
        r=mix(radius-.04,innerRadius,j)+(.5-j)*(-.31*v);
        y+=v*(.23+.39*abs(sin(10.*a+6.*t))+.16*sin(21.*a-4.*t));
      }else if(kind==4.){
        if(live){
          b=j*3.14159+u*28.;
          r=.14+.19*sin(u*55.+t*13.)-.22*v;
          y=u*8.2+.15*v;
        }else{
          r*=max(.0,mix(1.-charge,.84,j)-.08*v);
        }
      }else{
        b=2.*a+j*3.14159+t*5.;
        r=radius*(.14+.86*u-.13*v);
        y=.13+(1.-u)*1.35+.24*v;
      }
    }
    vec3 p=vec3(cos(b)*r,y,sin(b)*r);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;

const fragmentShader=`
  uniform vec3 tint;
  uniform float clockTime,kind,innerRadius;
  uniform bool warning,live;
  varying vec3 ribbon;
  void main(){
    float u=ribbon.x, v=ribbon.y, band=ribbon.z;
    vec3 ink=warning ? vec3(1.,.50,.16) : tint;
    float alpha=.86;
    if(band<.5){
      float wave=.5+.5*sin(v*23.-clockTime*8.);
      float edge=pow(max(0.,v),5.);
      if(innerRadius>.0) edge+=pow(max(0.,1.-v),5.);
      alpha=(live && !warning ? .21 : .11)+.31*edge+.08*wave;
      if(kind==5. && !warning){
        ink=mix(vec3(.009,.002,.027),tint,edge);
        alpha=.94;
      }
    }else if(band<1.5){
      ink=mix(ink,vec3(1.),.47);
    }else{
      float streak=.5+.5*sin(u*94.24778-clockTime*9.+band*4.+v*2.);
      float core=1.-smoothstep(.0,.38,abs(v-.42));
      ink=mix(ink,vec3(1.),core*.58);
      alpha=(.31+.56*core)*(.62+.38*streak);
      if(kind==1. || kind==5. || kind==6.) alpha*=1.-smoothstep(.74,1.,u);
      if(kind==2.) alpha=.84-.44*v;
      if(kind==3.) alpha=1.-v*v;
    }
    gl_FragColor=vec4(ink,alpha);
    #include <colorspace_fragment>
  }`;

export function createRealmEffects(scene) {
  const root=new THREE.Group();
  root.name='realm-ultimate';
  root.visible=false;
  scene.add(root);
  const floor=bands(0,0), air=bands(1,3);
  const slots=Array.from({length:3},()=>{
    const group=new THREE.Group();
    const uniforms={
      tint:{value:new THREE.Color()},clockTime:{value:0},kind:{value:0},
      radius:{value:1},innerRadius:{value:0},charge:{value:0},
      warning:{value:false},live:{value:false}
    };
    const mat=new THREE.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,side:THREE.DoubleSide
    });
    mat.forceSinglePass=true;
    for(const geo of [floor,air]){
      const mesh=new THREE.Mesh(geo,mat);
      mesh.renderOrder=geo===floor ? 2 : 3;
      mesh.frustumCulled=false;
      mesh.raycast=()=>{};
      group.add(mesh);
    }
    root.add(group);
    return {group,uniforms};
  });
  return function draw(frame) {
    root.visible=!!frame;
    if(!frame) return;
    for(let i=0;i<slots.length;i++){
      const {group,uniforms}=slots[i];
      const zone=frame.zones[i];
      group.visible=!!zone;
      if(!zone) continue;
      group.position.set(zone.x,.072,zone.z);
      uniforms.tint.value.setHex(tints[frame.id]);
      uniforms.clockTime.value=frame.t;
      uniforms.kind.value=kinds[zone.kind];
      uniforms.radius.value=zone.r;
      uniforms.innerRadius.value=zone.inner;
      uniforms.charge.value=zone.charge;
      uniforms.live.value=zone.live;
      uniforms.warning.value=frame.warning;
    }
  };
}
