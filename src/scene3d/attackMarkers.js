import * as THREE from 'three';

// Both shapes use the exact dimensions from planAttack. The outer edge is
// stationary, only the inner timer expands. Preserve red across all realms.
export function createAttackMarkers() {
  const progress={value:0}, launch={value:0}, opacity={value:1};
  function material(disc){
    return new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{progress,launch,opacity,disc:{value:disc}},
      vertexShader:`
        varying vec2 local;
        void main(){
          local=uv*2.-1.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 local;
        uniform bool disc;
        uniform float progress,launch,opacity;
        void main(){
          float r=disc ? length(local) : abs(local.x);
          float aa=clamp(fwidth(r),.007,.085);
          float line=1.-smoothstep(.016,.036+aa,abs(r-.95));
          float pulse=1.-smoothstep(.0,.055+aa,abs(r-.89*progress));
          float phase=disc ? atan(local.y,local.x+.0001)*8. : local.y*46.;
          float ticks=smoothstep(.66,.81,cos(phase))*smoothstep(.73,.83,r);
          float stripes=.5+.5*cos((local.x+(disc ? local.y : local.y*8.))*18.);
          float hatch=.11*stripes*(1.-smoothstep(.78,.87,r));
          float fill=.17+.14*progress+hatch+.09*launch;
          float ink=max(line,max(ticks*.82,pulse*.75));
          vec3 ember=mix(vec3(.89,.024,.064),vec3(1.,.12,.023),progress);
          vec3 color=mix(ember,vec3(1.,.72,.37),ink*(.54+.46*progress));
          gl_FragColor=vec4(color,opacity*max(fill,ink)*(1.-smoothstep(.982,1.,r)));
          #include <colorspace_fragment>
        }`
    });
  }
  return {
    disc:material(true),strip:material(false),
    set(p,launched=false,fade=1){
      progress.value=THREE.MathUtils.clamp(p,0,1);
      launch.value=Number(launched);
      opacity.value=fade;
    }
  };
}
