import * as THREE from 'three';

// The wing membranes use negative energy to share a material and lighting
// with the body while keeping scales off the thin sails and crystal tips.
export function createDragonScaleMaterial() {
  return new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    defines:{},
    uniforms:{
      accent:{value:new THREE.Color(0x68efff)},strength:{value:1.4},
      uTime:{value:0},awakening:{value:0},flash:{value:0}
    },
    vertexShader:`
      attribute vec3 paint;
      attribute float energy;
      varying vec3 pigment, nView, point;
      varying vec2 st;
      varying float light;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        nView=normalMatrix*normal;
        point=p.xyz;
        pigment=paint;
        st=uv;
        light=energy;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      uniform vec3 accent;
      uniform float strength, uTime, awakening, flash;
      varying vec3 pigment, nView, point;
      varying vec2 st;
      varying float light;
      void main(){
        vec3 V=normalize(-point), N=normalize(nView);
        if(dot(N,V)<0.) N=-N;
        float rim=pow(1.-clamp(dot(N,V),0.,1.),2.8);
        vec3 sun=normalize(vec3(-.55,.86,.52));
        float key=max(0.,dot(N,sun));
        vec3 col=pigment*(vec3(.24,.33,.54)+key*vec3(.92,.91,.86));
        if(light<-.5){
          float vein=abs(sin(st.x*18.85+st.y*1.6+sin(st.y*7.)*.5));
          float border=smoothstep(.93,1.,st.y);
          float glint=pow(.5+.5*cos(st.y*9.-uTime*2.9),6.);
          col*=.77+.3*sin(st.x*3.14159);
          col+=mix(vec3(.14,.36,1.),accent,st.y)*
            (.19*border+.07*(1.-smoothstep(.03,.19,vein))+.26*glint*awakening);
        }else{
          vec2 uv=st*vec2(12.,20.);
          float fade=1.-smoothstep(.12,.54,max(fwidth(uv.x),fwidth(uv.y)));
          uv.x+=.5*mod(floor(uv.y),2.);
          vec2 q=fract(uv)-.5;
          float lip=1.-smoothstep(.015,.11,abs(length(q*vec2(.94,1.16))-.43));
          col*=1.+fade*(.12*lip-.15*q.y)*(1.-smoothstep(.05,.41,light));
          float glint=pow(max(dot(N,normalize(V+sun)),0.),26.);
          col+=vec3(.12,.20,.26)*glint;
          col+=light*(pigment*.57+accent*.42)*(.79+.29*strength);
        }
        col+=rim*mix(vec3(.12,.45,.79),accent,awakening*.62)*.41;
        col+=flash*vec3(.45,.21,.19);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
