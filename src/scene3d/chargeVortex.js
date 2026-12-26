import * as THREE from 'three';

// Two interleaved spirals converge on the casting point in simulation time.
export function createChargeVortex(scene) {
  const seeds=new Float32Array(24*3);
  for(let i=0;i<24;i++) {
    seeds[i*3]=i%2;
    seeds[i*3+1]=Math.floor(i/2)/12;
    seeds[i*3+2]=(i*.618)%1;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(seeds,3));
  const time={value:0}, power={value:0};
  const points=new THREE.Points(geometry,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time,power},
    vertexShader:`
      uniform float time,power;
      varying vec3 ink;
      void main(){
        float t=fract(position.y+time*.94);
        float a=position.x*3.14159+time*4.1+t*3.4;
        float radius=(1.-t)*(2.65-1.45*power)+.16;
        vec3 p=vec3(cos(a)*radius,(position.z-.5)*radius,sin(a)*radius);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((88.+80.*power)*sin(t*3.14159)/max(1.,-eye.z),1.,26.);
        ink=mix(vec3(.14,.87,1.),vec3(1.,.35,.78),position.x);
      }`,
    fragmentShader:`
      varying vec3 ink;
      void main(){
        float d=length(2.*gl_PointCoord-1.);
        float core=1.-smoothstep(.0,.37,d);
        gl_FragColor=vec4(mix(ink,vec3(1.),core),1.-smoothstep(.07,1.,d));
        #include <colorspace_fragment>
      }`
  }));
  points.name='charge-vortex';
  points.frustumCulled=points.visible=false;
  scene.add(points);
  return {
    set(active,progress,origin){
      points.visible=active && progress>.01;
      if(!points.visible) return;
      points.position.copy(origin);
      power.value=progress;
    },
    update(dt){ if(points.visible) time.value+=dt; },
    setReduced(on){ geometry.setDrawRange(0,on ? 12 : seeds.length/3); }
  };
}
