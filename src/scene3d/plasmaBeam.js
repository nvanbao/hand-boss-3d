import * as THREE from 'three';

// A single view-aligned ribbon contains the core, two intertwined streamers
// and the halo. Keep endpoints in world coordinates during camera motion.
export function createPlasmaBeam(parent,primary,edge) {
  const from={value:new THREE.Vector3()}, to={value:new THREE.Vector3()};
  const width={value:0}, time={value:0}, gain={value:1};
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{startPoint:from,endPoint:to,radius:width,time,gain,
      primary:{value:new THREE.Color(primary)},edgeColor:{value:new THREE.Color(edge)}},
    vertexShader:`
      varying vec2 st;
      uniform vec3 startPoint,endPoint;
      uniform float radius;
      void main(){
        st=uv;
        vec3 a=(viewMatrix*vec4(startPoint,1.)).xyz;
        vec3 b=(viewMatrix*vec4(endPoint,1.)).xyz;
        vec2 side=vec2(a.y-b.y,b.x-a.x);
        side=length(side)>.001 ? normalize(side) : vec2(1.,0.);
        vec3 p=mix(a,b,uv.x);
        p.xy+=side*(uv.y*2.-1.)*radius;
        gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform vec3 primary,edgeColor;
      uniform float time,gain;
      void main(){
        float y=st.y*2.-1.;
        float t=st.x*19.-time*14.;
        float d=abs(y+.034*sin(2.*t));
        float core=1.-smoothstep(.03,.26,d);
        float braid=1.-smoothstep(.012,.101,abs(abs(y)-abs(.52*sin(t))));
        float cloud=1.-smoothstep(.05,.99,d);
        float energy=cloud*cloud+.34*braid;
        vec3 color=mix(edgeColor,primary,cloud);
        color=mix(color,vec3(1.),.88*core);
        gl_FragColor=vec4(color,min(1.,energy)*gain);
        #include <colorspace_fragment>
      }`
  }));
  mesh.name='plasma-beam';
  mesh.material.forceSinglePass=true;
  mesh.visible=mesh.frustumCulled=false;
  mesh.renderOrder=9;
  mesh.raycast=()=>{};
  parent.add(mesh);
  return {
    aim(a,b,radius){
      from.value.copy(a);
      to.value.copy(b);
      width.value=radius;
      gain.value=1;
      mesh.visible=true;
    },
    update(dt,fade=1){
      if(!mesh.visible) return;
      time.value+=dt;
      gain.value=fade;
      mesh.visible=fade>0;
    }
  };
}
