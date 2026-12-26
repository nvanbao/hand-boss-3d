import * as THREE from 'three';

// One transparent pass for ground ripples, airborne shockwaves and travelling cuts.
// Only cosmetic arcs may be recycled. Damage callbacks live with the projectile.
export function createImpactWaves(scene) {
  const capacity = 36;
  const geometry = new THREE.InstancedBufferGeometry();
  const ribbon = new THREE.PlaneGeometry(1, 1, 64, 1);
  geometry.setIndex(ribbon.index);
  geometry.setAttribute('position', ribbon.attributes.position);
  geometry.setAttribute('uv', ribbon.attributes.uv);
  function stream(name) {
    const attribute = new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4);
    attribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute(name, attribute);
    return attribute;
  }
  const centers = stream('centerRadius');
  const turns = stream('orientation');
  const colors = stream('tintFade');
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec4 centerRadius, orientation, tintFade;
      varying vec4 paint;
      varying vec2 st;
      void main(){
        // Negative radius selects a tapered crescent instead of a closed wave.
        float cut = step(centerRadius.w, 0.);
        float a = (uv.x-.5)*mix(6.2831853,2.87,cut);
        float taper = mix(1.,sin(uv.x*3.14159265),cut);
        float thickness = mix(.26,.54,cut)*taper;
        float r = abs(centerRadius.w)*(1.+(uv.y-.75)*thickness);
        vec3 p = vec3(cos(a)*r,sin(a)*r,0.);
        p.x -= cut*.53*abs(centerRadius.w);
        p += 2.*cross(orientation.xyz, cross(orientation.xyz,p)+orientation.w*p);
        paint = vec4(tintFade.rgb,tintFade.a*taper);
        st = uv;
        gl_Position = projectionMatrix*viewMatrix*vec4(centerRadius.xyz+p,1.);
      }`,
    fragmentShader:`
      varying vec4 paint;
      varying vec2 st;
      uniform float gain;
      void main(){
        float d = abs(st.y-.75);
        float aa = min(.19,fwidth(st.y));
        float core = 1.-smoothstep(.018,.089+aa,d);
        float echo = (1.-smoothstep(.012,.055+aa,abs(st.y-.34))) *
          smoothstep(-.15,.72,sin(st.x*75.398+paint.a*5.));
        float mist = (1.-smoothstep(.0,.67,d)) * (1.-smoothstep(.78,1.,st.y));
        vec3 ink = mix(paint.rgb,vec3(1.),.54*core);
        float alpha = (.63*core+.29*mist+.3*echo)*paint.a*gain;
        gl_FragColor = vec4(ink,alpha);
        #include <colorspace_fragment>
      }`,
    uniforms:{gain:{value:1}}
  });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name = 'impact-waves';
  mesh.frustumCulled = mesh.visible = false;
  mesh.renderOrder = 7;
  mesh.raycast = () => {};
  geometry.instanceCount = 0;
  scene.add(mesh);

  const slots = Array.from({length:capacity},()=>({
    start:new THREE.Vector3(), end:new THREE.Vector3(), rotation:new THREE.Quaternion(),
    color:new THREE.Color(), age:0, duration:0
  }));
  const pivot = new THREE.Object3D(), point = new THREE.Vector3();
  let next = 0;
  function emit(from,to,color,radius,duration){
    const slot = slots[next];
    next = (next+1)%capacity;
    slot.start.copy(from);
    slot.end.copy(to);
    slot.rotation.copy(pivot.quaternion);
    slot.color.setHex(color);
    slot.radius = radius;
    slot.duration = duration;
    slot.age = 0;
    mesh.visible = true;
  }
  function ring(pos,color,scale=4.2,duration=.42,floor=false){
    pivot.rotation.set(floor ? -Math.PI/2 : 0,0,0);
    emit(pos,pos,color,.62*scale,duration);
  }
  function halo(pos,color,radius=6.2,duration=.75,tiltX=.5,tiltZ=.35){
    pivot.rotation.set(Math.PI*.5+tiltX,tiltZ,0,'YXZ');
    emit(pos,pos,color,radius,duration);
  }
  function slash(from,to,color,angle=.5,radius=1.6,duration=.34){
    pivot.position.copy(from);
    pivot.lookAt(to);
    pivot.rotateZ(angle);
    emit(from,to,color,-radius,duration);
  }
  function update(dt){
    if (!mesh.visible) return;
    let count = 0;
    for (const slot of slots){
      if (slot.age>=slot.duration) continue;
      slot.age+=dt;
      if (slot.age>=slot.duration) continue;
      const t=slot.age/slot.duration, cut=slot.radius<0;
      const radius=cut ? slot.radius*(.79+.92*t) : .19+slot.radius*t*(2.-t);
      point.lerpVectors(slot.start,slot.end,t*(1.5-.5*t));
      centers.setXYZW(count,point.x,point.y,point.z,radius);
      const q=slot.rotation, c=slot.color;
      turns.setXYZW(count,q.x,q.y,q.z,q.w);
      colors.setXYZW(count,c.r,c.g,c.b,cut ? 1.-t*t : .85*(1.-t));
      count++;
    }
    mesh.visible = count>0;
    geometry.instanceCount = count;
    if (count) centers.needsUpdate = turns.needsUpdate = colors.needsUpdate = true;
  }
  return { ring, halo, slash, update, setReduced(on){
    material.uniforms.gain.value=on ? .79 : 1;
  }};
}
