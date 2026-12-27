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
        float key=smoothstep(-.23,.91,dot(n,l));
        float gold=smoothstep(.11,.36,pigment.g)*smoothstep(.08,.35,pigment.r-pigment.b);
        float enamel=smoothstep(.065,.25,pigment.r-pigment.b)*(1.-gold);
        float shine=clamp(dot(n,normalize(v+l)),0.,1.);
        float sky=.5+.5*dot(n,normalize(vec3(.75,.43,-.21)));
        vec3 alloy=mix(vec3(.32,.42,.59),vec3(1.,.67,.23),gold);
        vec3 shade=pigment*(vec3(.27,.31,.42)+key*vec3(.94,.83,.67));
        shade+=alloy*(.052*sky+.19*edge+.17*pow(shine,19.))*(1.-.68*enamel);
        shade+=vec3(1.,.69,.31)*gold*(.13*key+.48*pow(shine,49.));
        vec2 p=vec2(pos.x+.33*pos.z,pos.y-.18*pos.z)*vec2(11.,15.);
        float lod=1.-smoothstep(.12,.74,length(fwidth(p)));
        p.x+=.5*mod(floor(p.y),2.);
        vec2 cell=fract(p)-.5;
        float scale=abs(length(cell+vec2(0.,.35))-.56);
        float groove=(1.-smoothstep(.01,.06+.4*fwidth(scale),scale))*lod;
        shade*=1.-groove*enamel*.44;
        shade+=edge*vec3(1.,.26,.032)*(.16+.34*awakening);
        float pulse=.5+.5*sin(uTime*3.4-3.*pos.y);
        vec3 glow=vec3(1.,.38+.23*pulse,.04)*(.93+.23*strength);
        shade=mix(shade,glow,light)+flash*vec3(.61,.17,.04);
        gl_FragColor=vec4(shade/(1.+.28*shade),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
