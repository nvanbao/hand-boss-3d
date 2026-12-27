import * as THREE from 'three';

// Local grain stays attached to each plate. Markings are filtered out before
// they get smaller than a screen sample on the battle camera.
export function sunForge(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec3 paint;
      attribute float energy;
      varying vec3 pigment, pos, norm, eye;
      varying float light;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        eye=-mv.xyz;
        norm=normalMatrix*normal;
        pos=position;
        pigment=paint;
        light=energy;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 pigment, pos, norm, eye;
      varying float light;
      uniform float flash, strength, uTime, awakening;
      void main(){
        vec3 n=normalize(norm), v=normalize(eye);
        if(dot(n,v)<0.) n=-n;
        vec3 l=normalize(vec3(-.47,.72,.68));
        float facing=clamp(dot(n,v),0.,1.);
        float edge=pow(1.-facing,3.);
        float facingKey=dot(n,l);
        float key=.55*smoothstep(-.08,.13,facingKey)+.45*smoothstep(.44,.65,facingKey);
        float gold=smoothstep(.11,.36,pigment.g)*smoothstep(.08,.35,pigment.r-pigment.b);
        float enamel=smoothstep(.065,.25,pigment.r-pigment.b)*(1.-gold);
        float shine=clamp(dot(n,normalize(v+l)),0.,1.);
        float sky=.5+.5*dot(n,normalize(vec3(.75,.43,-.21)));
        vec3 alloy=mix(vec3(.36,.18,.26),vec3(1.,.63,.21),gold);
        vec3 shade=pigment*(vec3(.19,.17,.26)+key*vec3(1.1,.82,.64));
        shade+=alloy*(.034*sky+.11*edge+.078*pow(shine,34.))*(1.-.68*enamel);
        shade+=vec3(1.,.57,.24)*gold*(.095*key+.28*pow(shine,72.));
        vec2 p=vec2(pos.x+.33*pos.z,pos.y-.18*pos.z)*vec2(12.,8.);
        float lod=1.-smoothstep(.12,.74,length(fwidth(p)));
        vec2 seam=abs(fract(vec2(p.x+p.y,p.x-p.y))-.5);
        float line=min(seam.x,seam.y);
        float engraving=(1.-smoothstep(.012,.045+.3*fwidth(line),line))*lod;
        float wave=.5+.5*sin(pos.y*23.-uTime*2.+sin(pos.x*17.+pos.z*4.));
        shade+=vec3(.38,.107,.012)*enamel*engraving*(.14+.49*wave);
        shade+=edge*edge*vec3(1.,.08,.022)*(.23+.34*awakening);
        float pulse=.5+.5*sin(uTime*3.4-3.*pos.y);
        vec3 glow=vec3(1.,.38+.23*pulse,.04)*(.93+.23*strength);
        shade=mix(shade,glow,light)+flash*vec3(.61,.17,.04);
        gl_FragColor=vec4(shade/(1.+.28*shade),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
