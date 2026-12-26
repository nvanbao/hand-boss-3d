import * as THREE from 'three';

// Fixed pool of camera-facing strips. Lightning uses a seeded deflection
// that vanishes at both ends. Pillars share the same mesh with a straight axis.
export function createLightningChannels(scene) {
  const capacity=24;
  const strip=new THREE.PlaneGeometry(1,1,22,1);
  const geometry=new THREE.InstancedBufferGeometry();
  geometry.setIndex(strip.index);
  geometry.setAttribute('position',strip.attributes.position);
  geometry.setAttribute('uv',strip.attributes.uv);
  function stream(name) {
    const data=new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4);
    geometry.setAttribute(name,data.setUsage(THREE.DynamicDrawUsage));
    return data;
  }
  const starts=stream('originWidth'), ends=stream('tipSeed'), colors=stream('inkTime');
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec4 originWidth, tipSeed, inkTime;
      varying vec4 paint;
      varying vec2 st;
      varying float pillar;
      void main(){
        pillar=step(originWidth.w,0.);
        float t=inkTime.w;
        st=vec2(uv.x,uv.y*2.-1.);
        vec3 a=(viewMatrix*vec4(originWidth.xyz,1.)).xyz;
        vec3 b=(viewMatrix*vec4(tipSeed.xyz,1.)).xyz;
        vec3 p=mix(a,b,st.x);
        vec2 n=vec2(a.y-b.y,b.x-a.x);
        n=length(n)>.001 ? normalize(n) : vec2(1.,0.);
        float width=abs(originWidth.w);
        float phase=st.x*121.+tipSeed.w*4.86;
        float jitter=sin(phase+t*5.)+sin(phase*.37-t*3.);
        float kink=jitter*4.1*width*sin(st.x*3.14159);
        float reach=mix(2.3*width,width*(1.6-.63*st.x),pillar);
        p.xy+=n*(kink*(1.-pillar)+st.y*reach*(1.-.56*t));
        gl_Position=projectionMatrix*vec4(p,1.);
        paint=inkTime;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying vec4 paint;
      varying float pillar;
      void main(){
        float d=abs(st.y);
        float core=1.-smoothstep(.0,.32,d);
        float halo=1.-smoothstep(.08,1.,d);
        float stream=.66+.34*sin(st.y*18.+st.x*7.-paint.w*16.);
        float energy=mix(.83*core+.37*halo,(.23*core+.37*halo*stream)*(1.-st.x),pillar);
        vec3 color=mix(paint.rgb,vec3(1.),core*.66);
        gl_FragColor=vec4(color,min(1.,energy)*(1.-paint.w));
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='lightning-channels';
  mesh.visible=mesh.frustumCulled=false;
  mesh.renderOrder=10;
  mesh.raycast=()=>{};
  geometry.instanceCount=0;
  scene.add(mesh);
  let cursor=0;
  const slots=Array.from({length:capacity},()=>({
    start:new THREE.Vector3(),end:new THREE.Vector3(),ink:new THREE.Color(),age:0,life:0
  }));
  function lightning(a,b,color,radius=.095,life=.28,seed=0){
    const slot=slots[cursor];
    cursor=(cursor+1)%capacity;
    slot.start.copy(a);
    slot.end.copy(b);
    slot.ink.setHex(color);
    slot.seed=seed;
    slot.age=0;
    slot.life=life;
    slot.radius=radius;
    mesh.visible=true;
  }
  const bottom=new THREE.Vector3(),top=new THREE.Vector3();
  function pillar(target,color,radius=.52,height=13.5,life=.62){
    bottom.copy(target).setY(Math.max(.2,target.y-1.4));
    top.copy(bottom).setY(bottom.y+height);
    lightning(bottom,top,color,-radius,life);
  }
  function update(dt){
    if(!mesh.visible) return;
    let n=0;
    for(const slot of slots){
      if(slot.age>=slot.life) continue;
      slot.age+=dt;
      if(slot.age>=slot.life) continue;
      const a=slot.start,b=slot.end,c=slot.ink;
      starts.setXYZW(n,a.x,a.y,a.z,slot.radius);
      ends.setXYZW(n,b.x,b.y,b.z,slot.seed);
      colors.setXYZW(n,c.r,c.g,c.b,slot.age/slot.life);
      n++;
    }
    geometry.instanceCount=n;
    mesh.visible=n>0;
    if(n) starts.needsUpdate=ends.needsUpdate=colors.needsUpdate=true;
  }
  return {lightning,pillar,update};
}
