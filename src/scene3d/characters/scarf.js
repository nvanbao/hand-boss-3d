import * as THREE from 'three';

// Two cloth tails follow the collar. Each point is placed one fixed segment
// from its predecessor so even the tips retain their length through a dodge.
export function createScarf(torso, material) {
  const segments = 20, rails=5;
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array((segments+1)*rails*6),3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const uvs=[], indices=[];
  for(let tail=0;tail<2;tail++) for(let i=0;i<=segments;i++){
    for(let k=0;k<rails;k++){
      const n=(tail*(segments+1)+i)*rails+k;
      uvs.push(i/segments,k/(rails-1));
      if(i && k) indices.push(n-rails-1,n-rails,n-1, n-rails,n,n-1);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  const weave=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{styleId:material.uniforms.armorStyle},
    vertexShader:`
      varying vec2 st;
      varying vec3 clothNormal;
      void main(){
        st=uv;
        clothNormal=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying vec3 clothNormal;
      uniform float styleId;
      void main(){
        float v=abs(2.*st.y-1.);
        float aa=min(.32,fwidth(v));
        float hem=1.-smoothstep(.025,.05+aa,abs(v-.81));
        float seam=1.-smoothstep(.018,.032+aa,abs(v-.61));
        float cell=abs(fract(st.x*8.)-.5)*2.+v;
        float braid=1.-smoothstep(.035,.07+aa,abs(cell-.65));
        float knot=1.-smoothstep(.0,.35,cell);
        float shine=abs(dot(normalize(clothNormal),normalize(vec3(.42,.84,.5))));
        float isFlame=step(1.5,styleId);
        float isHawk=step(.5,styleId)*(1.-isFlame);
        vec3 silk=mix(mix(vec3(.76,.012,.047),vec3(.21,.021,.52),isHawk),vec3(.12,.025,.05),isFlame);
        vec3 trim=mix(mix(vec3(1.,.51,.068),vec3(.31,.8,1.),isHawk),vec3(1.,.46,.08),isFlame);
        float pattern=max(hem,.31*seam+(.24*braid+.66*knot)*(1.-smoothstep(.12,.32,aa)));
        vec3 color=mix(silk,trim,clamp(pattern,0.,1.));
        color*=.51+.75*shine;
        color+=trim*(.045+.18*pattern)*pow(shine,6.);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(geometry,weave);
  mesh.name='brocade-streamers';
  mesh.frustumCulled = false;
  torso.add(mesh);
  const point = new THREE.Vector3();
  const direction = new THREE.Vector3();
  function flutter(time, turn, surge) {
    for (let tail=0; tail<2; tail++) {
      point.set(.085,.767,-.182);
      for (let i=0; i<=segments; i++) {
        const u = i/segments;
        const wave = time*4.9 - u*6 + tail*1.2;
        direction.set(.86+turn*u*1.5, .42*Math.sin(wave)-tail*.51+.38*surge, -.53-.29*Math.cos(wave)-tail*.28);
        if (i) point.addScaledVector(direction.normalize(), tail ? .0592 : .0824);
        const half = .09*(1-u*.43)*(tail ? .72 : 1);
        const fold = Math.sin(wave*.9)*half;
        for(let k=0;k<rails;k++){
          const edge=1-2*k/(rails-1);
          const notch=i===segments ? .125*(1-Math.abs(edge)) : 0;
          const pleat=(1-edge*edge)*half*.48*Math.cos(wave);
          positions.setXYZ((tail*(segments+1)+i)*rails+k,
            point.x-notch,point.y+edge*half,point.z+edge*fold+pleat);
        }
      }
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  flutter(0,0,0);
  return flutter;
}
