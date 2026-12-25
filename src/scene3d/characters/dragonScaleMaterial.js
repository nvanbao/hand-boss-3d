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
          // Luminous aurora veins fork out from finger bones; scalloped edge glows turquoise->violet.
          float u=min(st.x,1.-st.x), v=st.y;
          float rib=sin(3.14159*st.x);
          float border=smoothstep(.68,1.,v);
          float line=abs(sin(22.*(v-.34*u)+1.7*sin(5.*u+v*4.)));
          float vein=(1.-smoothstep(.0,.13+fwidth(line),line))*(1.-smoothstep(.05,.52,u));
          float sheen=pow(.5+.5*cos(v*11.-uTime*3.1),5.);
          vec3 auroraEdge=mix(vec3(.36,.24,.88),accent,smoothstep(.25,.95,v));
          col*=.52+.78*rib;
          col+=auroraEdge*(.36*border+.16*vein+.42*sheen*(.35+awakening)+.14*rib*v);
          col+=vec3(.45,.88,1.)*smoothstep(.96,1.,v)*.55;
        }else{
          // Crisp staggered dragon scales with iridescent amethyst-turquoise shift & frosted specular lips.
          vec2 cells=st*vec2(20.,24.);
          float footprint=max(fwidth(cells.x),fwidth(cells.y));
          float fade=(1.-smoothstep(.18,.52,footprint))*(1.-smoothstep(.06,.26,light));
          float row=floor(cells.y);
          float x=fract(cells.x+.5*mod(row,2.))-.5;
          float arc=fract(cells.y)-.66+1.42*x*x;
          float lip=1.-smoothstep(.014,.1+footprint*.45,abs(arc));
          float shade=1.-smoothstep(.02,.26,abs(arc-.12));
          float irid=clamp(.5+.5*sin(point.y*1.6-point.x*1.1+(1.-clamp(dot(N,V),0.,1.))*2.4),0.,1.);
          vec3 tint=mix(vec3(.14,.68,.88),vec3(.56,.26,.9),irid);
          col=mix(col,col*mix(vec3(1.),tint*1.28,.42),fade);
          col*=1.+fade*(.3*lip-.42*shade-.18*x*x);
          col+=tint*fade*lip*(.18+.32*awakening);
          float sheen=pow(max(dot(N,normalize(V+sun)),0.),24.);
          col+=mix(accent,vec3(.92,.96,1.),.5)*sheen*(.09+.28*lip*fade);
          col+=light*(pigment*.56+mix(accent,vec3(.68,.38,1.),.28)*.46)*(.84+.3*strength);
        }
        // Cinematic Phase-2 energy scanline pulse sweeping smoothly across the dragon!
        float phaseScan=pow(.5+.5*sin(point.y*3.2-uTime*5.4),10.)*awakening;
        col+=mix(vec3(.65,.32,1.),accent,.65)*phaseScan*.58;
        col+=rim*mix(vec3(.24,.58,.96),mix(vec3(.68,.34,1.),accent,.55),.42+awakening*.52)*.42;
        col+=flash*vec3(.45,.21,.19);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
