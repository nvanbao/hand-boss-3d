import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';

// A feathered current of heat passes over the crossed lapels.
export function createSpiritGlass(torso,uniforms){
  const glass=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float uTime,uMotion;
      varying vec2 st;
      void main(){
        vec2 p=st*2.-1.;
        float rim=pow(abs(p.x),2.)+.6*pow(abs(p.y),4.);
        float w=sin(16.*p.x+sin(7.*p.y-uTime*5.)*2.);
        float a=(1.-smoothstep(.6,1.,max(abs(p.x),abs(p.y))))*(.1+.06*w+.08*uMotion);
        gl_FragColor=vec4(1.,.137+.2*rim,.012,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  glass.forceSinglePass=true;
  smoothMesh(torso,glass,b=>b.patch(20,10,(u,v)=>{
    const x=u*2-1;
    return [x*(.315+.134*v),.087+v*.898,.496-.135*x*x-.091*(2*v-1)**2];
  },0xff4f1c),'spirit-window').raycast=()=>{};
}
