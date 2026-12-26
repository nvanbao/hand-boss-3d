import * as THREE from 'three';

// Raised centre seam, with the two edges still on the ground.
// The static grid is shared by laser sweeps, fire and void rifts.
export function createEnergyLane(){
  const geometry=new THREE.PlaneGeometry(1,1,6,96).rotateX(-Math.PI/2);
  const uniforms={
    tint:{value:new THREE.Color()},phase:{value:0},fade:{value:1},fire:{value:0}
  };
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      varying vec2 st;
      uniform float phase,fire;
      void main(){
        st=vec2(uv.x*2.-1.,uv.y);
        vec3 p=position;
        float crest=1.-abs(st.x);
        float flame=.53+.29*sin(st.y*84.+phase*10.)+.16*sin(st.y*176.-phase*13.);
        p.y=crest*mix(.26,.27+flame*crest*1.41,fire);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform vec3 tint;
      uniform float phase,fade,fire;
      void main(){
        float d=abs(st.x);
        float current=sin(st.y*89.+st.x*4.-phase*18.);
        float edge=1.-smoothstep(.015,.102,abs(d-.64-.09*current));
        float core=1.-smoothstep(.04,.23+fire*.29,d);
        vec3 hot=mix(vec3(.98,.85,1.),vec3(1.,.79,.12),fire);
        vec3 color=mix(tint,hot,min(1.,core*(.85+.15*current)+.24*edge));
        float alpha=(.46+.45*core+.25*edge)*(1.-smoothstep(.63,1.,d));
        gl_FragColor=vec4(color,alpha*fade);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  return {
    material,geometry,
    set(id,color){
      uniforms.tint.value.setHex(color);
      uniforms.fire.value=id==='inferno' ? 1 : 0;
    },
    animate(mesh,zone,t,fade){
      uniforms.phase.value=t+.36*(1.-fade);
      uniforms.fade.value=fade;
      mesh.position.y=.065+(1-t)*1.6*(1-uniforms.fire.value);
      mesh.scale.set(Math.min(zone.width,zone.depth),(.18+.82*t)*fade,Math.max(zone.width,zone.depth));
    }
  };
}
