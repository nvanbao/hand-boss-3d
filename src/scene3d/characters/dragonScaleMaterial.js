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
        // Soft blue bounce from the glacier under the chin, colder edge
        // light opposite the key. Keep the deepest indigos in the sockets.
        float key=smoothstep(-.29,.98,dot(N,sun));
        float edgeLight=max(0.,dot(N,normalize(vec3(.86,.48,-.33))));
        vec3 col=pigment*(vec3(.22,.27,.44)+key*vec3(.96,.97,.96));
        col+=pigment*vec3(.08,.21,.33)*max(0.,-N.y);
        col+=vec3(.046,.161,.237)*edgeLight*edgeLight;
        if(light<-.5){
          // Veins fork out from the finger bones. A thinner membrane
          // transmits the sky near the scalloped trailing edge.
          float u=min(st.x,1.-st.x), v=st.y;
          float rib=sin(3.14159*st.x);
          float border=smoothstep(.79,1.,v);
          float line=abs(sin(21.*(v-.36*u)+1.7*sin(5.*u+v*4.)));
          float vein=(1.-smoothstep(.0,.119+fwidth(line),line))*(1.-smoothstep(.06,.49,u));
          float sheen=pow(.5+.5*cos(v*12.-uTime*2.9),6.);
          col*=.49+.71*rib;
          col+=mix(vec3(.17,.29,.74),accent,v*v)*
            (.24*border+.074*vein+.32*sheen*awakening+.085*rib*v);
          col+=vec3(.25,.52,.69)*smoothstep(.978,1.,v);
        }else{
          // Overlapping rows of scales with a shadow below each lip. Fade
          // before the spacing drops below two fragments on a small display.
          vec2 cells=st*vec2(19.,21.);
          float footprint=max(fwidth(cells.x),fwidth(cells.y));
          float fade=(1.-smoothstep(.18,.5,footprint))*(1.-smoothstep(.05,.22,light));
          float row=floor(cells.y);
          float x=fract(cells.x+.5*mod(row,2.))-.5;
          float arc=fract(cells.y)-.69+1.38*x*x;
          float lip=1.-smoothstep(.012,.09+footprint*.45,abs(arc));
          float shade=1.-smoothstep(.02,.25,abs(arc-.11));
          col*=1.+fade*(.18*lip-.28*shade-.16*x*x);
          float sheen=pow(max(dot(N,normalize(V+sun)),0.),9.);
          col+=vec3(.017,.039,.052)*sheen;
          col+=light*(pigment*.57+accent*.42)*(.79+.29*strength);
        }
        col+=rim*mix(vec3(.14,.42,.74),accent,awakening*.62)*.27;
        col+=flash*vec3(.45,.21,.19);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
