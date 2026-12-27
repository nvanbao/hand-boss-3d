import * as THREE from 'three';

// A single world-space mesh remains at the point of ignition, even if
// the player dashes away. Both the shock front and cracks use the cast clock.
export function createAwakeningRift(scene){
  const material=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ progress:{value:0} },
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float progress;
      void main(){
        float r=length(st);
        float radius=.91*(1.-pow(1.-progress,3.));
        float angle=atan(st.y,st.x+.00001);
        float cell=angle*1.91+.18*sin(23.*r+sin(6.*angle))+.073*sin(r*51.);
        float fissure=abs(fract(cell)-.5);
        float width=.018+.044*(1.-r);
        float crack=1.-smoothstep(width,width+max(fwidth(cell),.001),fissure);
        float halo=max(0.,1.-abs(radius-r)*18.);
        float edge=1.-smoothstep(.012,.03,abs(radius-r));
        float fade=smoothstep(0.,.11,r)*(1.-smoothstep(.42,.99,progress));
        float opacity=fade*(halo*.53+edge+crack*(1.-smoothstep(radius-.2,radius,r)));
        gl_FragColor=vec4(1.,.092+.37*edge,.018,clamp(opacity,0.,.91));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(8.4,8.4),material);
  ground.rotation.x=-Math.PI/2;
  ground.name='awakening-rift';
  ground.visible=false;
  scene.add(ground);
  return {
    start(at){
      ground.position.set(at.x,.056,at.z);
      ground.visible=true;
      material.uniforms.progress.value=0;
    },
    update(time){
      if(!ground.visible) return;
      material.uniforms.progress.value=Math.min(1,time/1.28);
      ground.visible=time<1.28;
    },
    hide(){ground.visible=false;}
  };
}
