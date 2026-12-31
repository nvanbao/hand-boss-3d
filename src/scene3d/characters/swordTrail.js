import * as THREE from 'three';

// Record the actual edge of the articulated sword. Each pair of vertices
// joins the previous frame's edge to form a short, tapered ribbon.
export function createSwordTrail(root, sword, length=1.54, offset=0) {
  const count = 10;
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(count*6),3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const uv = [], indices = [];
  for (let i=0; i<count; i++) {
    const age=i/(count-1);
    uv.push(0,age,1,age);
    const j = i*2;
    if (i) indices.push(j-2,j-1,j,j-1,j+1,j);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const opacity={value:0},stroke={value:0};
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    side:THREE.DoubleSide, transparent:true, depthWrite:false,
    uniforms:{opacity,stroke},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float opacity,stroke;
      void main(){
        float t=st.y, r=st.x;
        float w=min(.07,fwidth(r));
        float line=1.-smoothstep(.012,.048+w,abs(r-.953+.06*t));
        float threads=.5+.5*sin(r*44.+t*4.);
        float bands=1.-smoothstep(.012,.046+w,abs(r-.72+.16*t));
        vec3 ink=stroke>2.5 ? vec3(.88,.017,.12) : stroke>1.5 ? vec3(1.,.41,.068) :
          stroke>.5 ? vec3(.26,.39,1.) : vec3(.015,.84,1.);
        float hot=line+.55*bands;
        vec3 color=mix(ink,vec3(1.),.8*hot);
        float a=(.16+.26*r+.13*threads+.69*hot)*(1.-t)*(1.-t);
        gl_FragColor=vec4(color,opacity*a*smoothstep(.03,.7,r));
        #include <colorspace_fragment>
      }`
  }));
  mesh.material.forceSinglePass=true;
  mesh.name = 'sword-trail';
  mesh.frustumCulled = false;
  mesh.visible = false;
  root.add(mesh);
  let samples = 0;
  const transform = new THREE.Matrix4();
  const point = new THREE.Vector3();

  let lastBlade = sword;
  return (active,dt,style=0,blade=sword) => {
    if (lastBlade !== blade) {
      samples = 0;
      opacity.value = 0;
      lastBlade = blade;
    }
    if (!active) {
      samples = 0;
      opacity.value = Math.max(0,opacity.value-dt*9);
      if (!opacity.value) mesh.visible = false;
      return;
    }
    blade.updateWorldMatrix(true,false);
    transform.copy(root.matrixWorld).invert().multiply(blade.matrixWorld);
    positions.array.copyWithin(6,0);
    for (let i=0; i<2; i++) {
      if (style===3) point.set(i ? offset : .14,i ? length : 1.43,0);
      else if (blade === sword) point.set(i ? offset : 0,i ? length : .31,0);
      else point.set(i ? .02 : .04,i ? 2.08 : 1.1,0);
      point.applyMatrix4(transform);
      positions.setXYZ(i,point.x,point.y,point.z);
    }
    samples = Math.min(count,samples+1);
    positions.needsUpdate = true;
    geometry.setDrawRange(0,(samples-1)*6);
    mesh.visible = samples > 1;
    opacity.value = .94;
    stroke.value=style;
  };
}
