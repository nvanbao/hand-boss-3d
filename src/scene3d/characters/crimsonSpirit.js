import * as THREE from 'three';

// Amber fire inside the silhouette and antialiased gold ink on garment seams.
// The UV panels move with the bones, so the outlines stay attached in motion.
export function createCrimsonSpirit() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: {value:0}, uMotion: {value:0} },
    vertexShader: `
      uniform float uTime, uMotion;
      attribute vec3 paint;
      attribute float energy;
      varying vec3 local, normalV, view;
      varying vec2 st;
      varying float base, heat;
      void main(){
        vec3 p=position;
        if(energy< -5.5 && energy> -6.5){
          p.x+=.077*uv.y*uv.y*sin(uTime*3.+position.x*12.+uv.y*6.);
          p.y+=.07*uv.y*(uMotion+.4*sin(3.*uTime+uv.y));
        }else if(energy< -4.5 && energy> -5.5){
          p.y+=.074*uv.y*uv.y*sin(position.x*6.-uTime*3.);
          p.z+=.126*uv.y*uv.y*cos(uTime*3.7+position.y*7.);
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        view=-mv.xyz;
        normalV=normalMatrix*normal;
        local=position;
        st=uv;
        base=paint.r;
        heat=energy;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform float uTime, uMotion;
      varying vec3 local, normalV, view;
      varying vec2 st;
      varying float base, heat;

      float hash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float mist(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      float stroke(vec2 p){
        vec2 d=abs(fract(p+.5)-.5)/max(fwidth(p),vec2(.0001));
        return 1.-smoothstep(.08,1.,min(d.x,d.y));
      }

      void main(){
        vec3 v=normalize(view);
        vec3 n=normalize(normalV);
        if(dot(n,v)<0.) n=-n;
        float edge=1.-clamp(dot(n,v),0.,1.);
        float lit=dot(n,normalize(vec3(-.53,.67,.62)));
        float light=.53*smoothstep(-.18,.03,lit)+.47*smoothstep(.28,.86,lit);
        vec2 p=vec2(local.x+local.z*.49,local.y-.36*uTime)*vec2(3.8,2.4);
        float smoke=mist(p);
        float fire=.63*smoke+.27*mist(p*2.13+smoke)+.1*mist(p*5.76);
        float value=clamp(base*.55+light*.21+fire*.66-.27+.12*uMotion,0.,1.);
        vec3 color=mix(vec3(.092,.004,.003),vec3(.7,.033,.007),smoothstep(.04,.65,value));
        color=mix(color,vec3(1.33,.308,.019),smoothstep(.57,1.,value));
        color*=smoothstep(.0,.24,base)*.82+.18;
        vec3 ink=vec3(1.32,.74,.21);
        float hem=stroke(st);
        float lattice=stroke(vec2(st.x+st.y,st.x-st.y)*3.);
        float plate=stroke(st*vec2(4.,1.));
        float mark=heat<-.5 ? hem : 0.;
        if(heat< -7.5){
          // Layered cinnabar wash with a thin gold silhouette.
          float wash=.56*light+.27*fire+.17*st.y;
          color=mix(vec3(.11,.004,.008),vec3(.99,.129,.01),wash);
          color+=vec3(.25,.04,.002)*smoothstep(.48,.91,fire)*uMotion;
          mark=.26*hem;
        }else if(heat< -6.5){
          color=vec3(.037,.002,.005)*(.4+.46*light);
          mark=0.;
        }else if(heat< -5.5){
          color+=vec3(.66,.084,.008)*st.y*fire;
          mark*=.7;
        }else if(heat< -4.5){
          float scales=stroke(vec2(st.x+st.y*5.,st.x-st.y*5.)*.5);
          mark=max(mark*.59,scales*.48*smoothstep(.45,.85,fire));
          color*=.71+.24*st.y;
          color+=vec3(.47,.083,.004)*st.y*st.y*fire;
        }else if(heat< -3.5){
          color+=vec3(.46,.084,.005);
          mark=max(mark,1.-smoothstep(.019,.092,min(st.x,1.-st.x)));
        }else if(heat< -2.5){
          mark=max(mark,plate*.58);
        }else if(heat< -1.5){
          mark=max(mark,lattice*.54);
        }
        color+=vec3(.28,.04,.004)*edge*edge*(heat< -6.5 ? .24 : 1.);
        color=mix(color,ink,max(max(mark*.65,clamp(heat,0.,1.)),.38*pow(edge,8.)));
        #ifdef SPIRIT_SHELL
          vec2 q=vec2(local.x/.36,(local.y-.61)/.55);
          float pulse=.5+.5*sin(uTime*2.5);
          float opening=.48+.52*smoothstep(.0,.62,pulse+.7*uMotion);
          float border=length(q)-opening+.032*sin(8.*q.y-3.*uTime);
          if(border<0.) discard;
          color+=vec3(1.,.43,.047)*(1.-smoothstep(.0,.09,border));
        #endif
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
        vec3 hue=mix(vec3(.51,.026,.004),vec3(1.24,.24,.009),intensity);
        hue+=vec3(.51,.51,.11)*line*smoothstep(.36,.88,intensity);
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
