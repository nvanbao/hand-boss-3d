import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';

// A miniature armoured pilot inside the rib cage. All opaque parts share
// the avatar's body buffer, with one transparent curved window in front.
export function sculptSanctum(b){
  const ink=0x170a0f, lacquer=0x660e13, fire=0xff9c16;
  function line(points,radii,color=ink,energy=0){
    b.tube(points,radii,{colorFn:()=>color,energyFn:()=>energy,radialSegs:6,tubularSegs:8});
  }
  // A luminous backing separates the little silhouette from the wings.
  b.orb(0,.548,-.016,.442,.504,.16,fire,.91,20,14);
  b.orb(0,.777,.277,.064,.077,.073,ink);
  line([[0,.409,.274],[0,.57,.272],[0,.67,.274],[0,.721,.271]],
    [.069,.096,.113,.061],lacquer);
  line([[0,.351,.276],[0,.48,.272],[0,.51,.27]],[.142,.084,.101]);
  for(const s of [-1,1]){
    line([[s*.042,.803,.295],[s*.079,.842,.258],[s*.088,.886,.22]],[.014,.011,.001]);
    line([[s*.067,.654,.275],[s*.141,.576,.277],[s*.178,.467,.305]],
      [.055,.034,.025]);
    line([[s*.067,.394,.27],[s*.112,.278,.298],[s*.131,.172,.256]],
      [.051,.04,.028]);
    line([[s*.124,.172,.256],[s*.161,.159,.289]],[.023,.026]);
    for(let i=0;i<4;i++){
      const y=.239+i*.175, x=.305+.04*i;
      line([[s*x,y,-.074],[s*(x+.081),y+.102,.202],[s*(x+.014),y+.017,.361],
        [s*(.209+.024*i),y-.022,.456]],[.027,.037,.026,.003],fire,.85);
    }
  }
  line([[-.113,.527,.318],[-.183,.462,.322],[-.354,.283,.352]],[.011,.017,.002]);
  line([[0,.706,.28],[.137,.736,.266],[.239,.712,.211],[.327,.799,.144]],
    [.029,.022,.018,.001],lacquer);
}

export function createSpiritGlass(torso,uniforms){
  const glass=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float uTime,uMotion;
      varying vec2 st;
      void main(){
        vec2 p=st*2.-1.;
        float rim=pow(abs(p.x),2.)+.6*pow(abs(p.y),4.);
        float w=sin(16.*p.x+sin(7.*p.y-uTime*5.)*2.);
        float a=clamp(.088+.42*rim+.08*w+.08*uMotion,.035,.69);
        gl_FragColor=vec4(1.,.137+.2*rim,.012,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  glass.forceSinglePass=true;
  smoothMesh(torso,glass,b=>b.patch(20,10,(u,v)=>{
    const x=u*2-1;
    return [x*(.315+.134*v),.087+v*.898,.487-.177*x*x-.054*(2*v-1)**2];
  },0xff4f1c),'spirit-window').raycast=()=>{};
}
