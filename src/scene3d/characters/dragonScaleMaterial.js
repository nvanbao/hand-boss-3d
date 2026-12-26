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
        float ndv=clamp(dot(N,V),0.,1.);
        float rim=pow(1.-ndv,2.5);
        float sharpRim=pow(1.-ndv,4.6);
        vec3 sun=normalize(vec3(-.58,.88,.48));
        // High-contrast dark-fantasy lighting: deep abyssal shadows + blazing aurora rim backlight!
        float key=smoothstep(-.18,.96,dot(N,sun));
        float edgeLight=max(0.,dot(N,normalize(vec3(.88,.44,-.38))));
        vec3 col=pigment*(vec3(.075,.105,.21)+key*vec3(1.06,1.08,1.14));
        col+=pigment*vec3(.04,.16,.28)*max(0.,-N.y);
        col+=vec3(.081,.28,.47)*edgeLight*edgeLight;
        if(light<-.5){
          // Luminous aurora veins fork out from finger bones; scalloped edge glows blazing turquoise->amethyst.
          float u=min(st.x,1.-st.x), v=st.y;
          float rib=sin(3.14159*st.x);
          float border=smoothstep(.64,1.,v);
          float line=abs(sin(22.*(v-.34*u)+1.7*sin(5.*u+v*4.)));
          float vein=(1.-smoothstep(.0,.14+fwidth(line),line))*(1.-smoothstep(.04,.55,u));
          float sheen=pow(.5+.5*cos(v*11.-uTime*3.4),4.5);
          vec3 auroraEdge=mix(vec3(.48,.22,1.),accent,smoothstep(.22,.92,v));
          col*=.34+.82*rib;
          col+=auroraEdge*(.36*border+.21*vein+.38*sheen*(.29+awakening)+.18*rib*v);
          col+=vec3(.55,.94,1.)*smoothstep(.95,1.,v)*.78;
        }else{
          // Sculpted obsidian-sapphire dragon scales with glowing bioluminescent veins & metallic lips.
          vec2 cells=st*vec2(20.,24.);
          float footprint=max(fwidth(cells.x),fwidth(cells.y));
          float fade=(1.-smoothstep(.18,.52,footprint))*(1.-smoothstep(.06,.26,light));
          float row=floor(cells.y);
          float x=fract(cells.x+.5*mod(row,2.))-.5;
          float arc=fract(cells.y)-.66+1.42*x*x;
          float lip=1.-smoothstep(.014,.1+footprint*.45,abs(arc));
          float shade=1.-smoothstep(.02,.28,abs(arc-.12));
          float irid=clamp(.5+.5*sin(point.y*1.7-point.x*1.2+(1.-ndv)*2.8),0.,1.);
          vec3 tint=mix(vec3(.08,.76,1.),vec3(.62,.24,1.),irid);
          col=mix(col,col*mix(vec3(1.),tint*1.32,.48),fade);
          col*=1.+fade*(.42*lip-.56*shade-.22*x*x);
          col+=tint*fade*lip*(.13+.38*awakening);
          float sheen=pow(max(dot(N,normalize(V+sun)),0.),32.);
          col+=mix(accent,vec3(.92,.98,1.),.5)*sheen*(.14+.38*lip*fade);
          // Living pulse on crystal spikes, throat reactor & dorsal spines!
          float pulse=.86+.14*sin(uTime*3.8-point.y*2.2);
          col+=light*(pigment*.48+mix(accent,vec3(.68,.32,1.),.32)*.72)*(.98+.42*strength)*pulse;
        }
        // Flowing glacial energy wave + sharp razor rim backlight
        float flowWave=pow(.5+.5*sin(point.y*3.2-uTime*5.4),9.)*(.16+.84*awakening);
        col+=mix(vec3(.64,.26,1.),accent,.68)*flowWave*.64;
        col+=rim*mix(vec3(.18,.74,1.),mix(vec3(.74,.28,1.),accent,.52),.38+awakening*.58)*(.49+.31*awakening);
        col+=vec3(.72,.96,1.)*sharpRim*.27;
        col+=flash*vec3(.45,.21,.19);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
