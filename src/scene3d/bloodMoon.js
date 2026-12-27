import * as THREE from 'three';

// The eclipse recedes across the lunar surface as the emperor awakens.
export function bloodMoonMaterial(){
  return new THREE.ShaderMaterial({
    uniforms:{ phase:{value:0} },
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float phase;
      varying vec2 st;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.123,.136,.092));
        q+=dot(q,q.yzx+24.);
        return fract((q.x+q.y)*q.z);
      }
      float rock(vec2 v){
        vec2 p=floor(v), f=fract(v);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),
                   mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
      }
      void main(){
        float r=length(st);
        vec2 p=st*(.86+.28*r*r);
        float dust=rock(p*4.)*.46+rock(p*11.)*.32+rock(p*39.)*.22;
        float light=smoothstep(.72,.89,length(st-vec2(.05+.21*phase,.21))+.91*phase);
        vec3 surface=mix(vec3(.148,.002,.023),vec3(.92,.048,.035),smoothstep(.33,.68,dust));
        vec3 color=mix(vec3(.033,.002,.013),surface,light);
        color+=vec3(.56,.05,.062)*pow(r,9.);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
