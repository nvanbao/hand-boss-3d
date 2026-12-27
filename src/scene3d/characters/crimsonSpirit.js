import * as THREE from 'three';

// Paint separates the recessed core, raised red surfaces and incandescent edges.
// The opaque interior preserves the mask and hand silhouettes against bright arenas.
export function createCrimsonSpirit() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: {value:0}, uMotion: {value:0} },
    vertexShader: `
      attribute vec3 paint;
      attribute float energy;
      varying vec3 local, normalV, view;
      varying float base, heat;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        view=-mv.xyz;
        normalV=normalMatrix*normal;
        local=position;
        base=paint.r;
        heat=energy;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform float uTime, uMotion;
      varying vec3 local, normalV, view;
      varying float base, heat;
      void main(){
        vec3 v=normalize(view);
        vec3 n=normalize(normalV);
        if(dot(n,v)<0.) n=-n;
        float edge=1.-clamp(dot(n,v),0.,1.);
        float lit=dot(n,normalize(vec3(-.53,.67,.62)));
        float fold=smoothstep(-.16,.23,lit)*.46+smoothstep(.32,.85,lit)*.54;
        float hot=clamp(heat,0.,1.);
        float flow=local.y*10.-uTime*2.6+sin(local.x*6.+local.z*5.+uTime*1.2);
        float ribs=sin(flow+1.5*sin(flow*.52+local.x*10.));
        float fine=abs(sin(flow*2.3+2.8*ribs+local.x*11.));
        float aa=fwidth(fine);
        float thread=(1.-smoothstep(.02,.09+aa*.45,fine))*(1.-smoothstep(.18,.75,aa));
        float value=clamp(.84*base+.37*hot,0.,1.);
        vec3 dark=vec3(.012,.001,.009);
        vec3 red=mix(vec3(.15,.002,.017),vec3(.92,.022,.014),fold);
        vec3 color=mix(dark,red,value);
        color+=vec3(.63,.022,.009)*(edge*edge*(.11+.6*value)+thread*value*.25);
        color+=vec3(.58,.066,.014)*pow(edge,5.)*(.24+.65*value);
        color+=vec3(.46,.023,.004)*value*(.07+.05*ribs+uMotion*.24);
        vec3 molten=mix(vec3(.94,.037,.008),vec3(1.46,.58,.13),smoothstep(.49,1.,hot));
        color=mix(color,molten,smoothstep(.29,.97,hot)*(.88+.12*sin(flow)));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

// Flowing ribbons are baked into one indexed surface per moving part. No
// particle spawning, canvas texture uploads or raymarching in the draw loop.
export function createCinderVeil(uniforms) {
  const material=new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute float phase;
      varying vec2 st;
      varying float seed;
      uniform float uTime, uMotion;
      void main(){
        st=uv; seed=phase;
        float f=uv.y;
        float wave=f*7.-uTime*3.2+phase;
        vec3 p=position;
        p.x+=f*f*(.1+.09*uMotion)*(sin(wave)+.33*sin(2.7*wave));
        p.y+=f*(.058*sin(wave*.6)+.24*uMotion);
        p.z+=f*.12*cos(phase+wave*.72);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float uTime, uMotion;
      varying vec2 st;
      varying float seed;
      void main(){
        float t=st.y;
        float phase=t*11.-uTime*4.2+seed;
        float wave=sin(phase+1.27*sin(phase*.61+seed));
        float x=abs(st.x+.19*t*wave+.06*sin(phase*2.8+st.x*7.));
        float ridge=abs(x-.42-.08*wave);
        float line=1.-smoothstep(.014,.06+fwidth(ridge),ridge);
        float intensity=clamp(.82-.7*x+.11*wave+.32*line+.21*uMotion,0.,1.);
        vec3 hue=mix(vec3(.27,.002,.023),vec3(1.15,.034,.008),intensity);
        hue+=vec3(.38,.24,.037)*line*smoothstep(.36,.88,intensity);
        float fade=smoothstep(.0,.12,t)*(1.-smoothstep(.65,1.,t));
        float alpha=fade*(1.-smoothstep(.38,1.,x))*(.46+.36*intensity);
        gl_FragColor=vec4(hue,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  return material;
}

export function plumeBatch(parent,material,name,count,sample){
  const points=[],uv=[],phase=[],index=[];
  const steps=22;
  for(let k=0;k<count;k++){
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      const [x,y,z,dx,dy,dz]=sample(k,t);
      const a=points.length/3;
      for(const side of [-1,1]){
        points.push(x+side*dx,y+side*dy,z+side*dz);
        uv.push(side,t);
        phase.push(2.39996*k);
      }
      if(i) index.push(a-2,a-1,a,a,a-1,a+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('phase',new THREE.Float32BufferAttribute(phase,1));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius+=.5;
  const mesh=new THREE.Mesh(geo,material);
  mesh.name=name;
  mesh.raycast=()=>{};
  parent.add(mesh);
  return mesh;
}
