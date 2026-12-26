import * as THREE from 'three';

// Soft centre keeps the weapon and character readable through the barrier.
export function createAegisShield(scene){
  const clock={value:0}, pulse={value:0};
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1.22,32,20),new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    uniforms:{clock,pulse},
    vertexShader:`
      varying vec3 facing;
      varying vec2 st;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        facing=vec3((normalMatrix*normal).xy,dot(normalize(normalMatrix*normal),normalize(-eye.xyz)));
        st=uv;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 facing;
      varying vec2 st;
      uniform float clock,pulse;
      void main(){
        vec2 unit=vec2(1.,1.73205);
        vec2 p=st*vec2(26.,13.)+vec2(clock*.42,0.);
        vec2 a=mod(p,unit)-unit*.5;
        vec2 b=mod(p+unit*.5,unit)-unit*.5;
        vec2 cell=abs(dot(a,a)<dot(b,b) ? a : b);
        float d=max(cell.x,dot(cell,vec2(.5,.866025)));
        float aa=min(.12,fwidth(d));
        float hex=smoothstep(.45-aa,.5,d);
        float rim=pow(1.-clamp(facing.z,0.,1.),2.);
        float band=1.-smoothstep(.01,.15,abs(st.y-fract(clock*.49)));
        float power=.032+.64*rim+hex*(.11+.27*band+.35*pulse)+.18*pulse;
        vec3 tint=mix(vec3(1.,.48,.055),vec3(1.,.96,.66),clamp(rim+band*.58+pulse,0.,1.));
        gl_FragColor=vec4(tint,min(.87,power));
        #include <colorspace_fragment>
      }`
  }));
  mesh.name='aegis-shell';
  mesh.visible=false;
  scene.add(mesh);
  return {
    set(active,pos){
      if(active && !mesh.visible) pulse.value=1;
      mesh.visible=active;
      if(active && pos) mesh.position.copy(pos);
    },
    update(dt){
      if(!mesh.visible) return;
      clock.value+=dt;
      pulse.value=Math.max(0,pulse.value-dt*5);
      mesh.scale.setScalar(1+.021*Math.sin(clock.value*5)-pulse.value*.092);
    }
  };
}
