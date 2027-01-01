import * as THREE from 'three';

// One batch of curled tongues along local +Y. Normal blending keeps
// the cores dark even against the bright solar bow.
export function createBlackFire(parent, name) {
  const pos=[], st=[], indices=[];
  const rows=10, tongues=14;
  for(let i=0;i<tongues;i++){
    const angle=i*2.39996;
    const c=Math.cos(angle),s=Math.sin(angle);
    const span=.6+.4*Math.sin(i*7.3)**2;
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      const radius=(.07+.22*(i%3)/2)*(1-.52*t);
      const width=(.115+.085*Math.sin(Math.PI*t))*(1-t*t);
      for(const side of [-1,1]){
        pos.push(c*radius-s*width*side,t*span,s*radius+c*width*side);
        st.push(side,t,i);
      }
      const k=pos.length/3-2;
      if(j) indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('flame',new THREE.Float32BufferAttribute(st,3));
  const uniforms={clock:{value:0},alpha:{value:1}};
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      attribute vec3 flame;
      varying vec3 uvw;
      uniform float clock;
      void main(){
        uvw=flame;
        vec3 p=position;
        float t=flame.y;
        float curl=9.*t+flame.z*3.1-clock*9.;
        p.xz+=vec2(sin(curl),cos(curl*.83))*(.03+.15*t);
        p.y*=1.+.17*sin(flame.z*4.+clock*8.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 uvw;
      uniform float clock,alpha;
      void main(){
        float flow=uvw.y*15.-clock*10.+uvw.z;
        float d=abs(uvw.x+.14*sin(flow))+.31*uvw.y;
        float edge=smoothstep(.53,.96,d);
        vec3 ink=mix(vec3(.002,.0004,.007),vec3(.18,.004,.45),edge);
        ink+=vec3(.87,.16,.91)*smoothstep(.82,.98,d);
        float a=(1.-smoothstep(.94,1.04,d))*(1.-smoothstep(.74,1.,uvw.y));
        gl_FragColor=vec4(ink,a*alpha);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name=name;
  mesh.visible=false;
  parent.add(mesh);
  return mesh;
}
