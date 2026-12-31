import * as THREE from 'three';
import { armor, joint, ENERGY } from './armorGeometry.js';
import { flameVisor, sunBreastplate, shoulderGuard } from './flameRegalia.js';

// The same helmet, cuirass and pauldrons as the playable warrior, at the
// centre of the shell. A crossed seal replaces the long weapon in this pose.
export function createInnerFlame(torso,body){
  const pilot=joint(torso,'viem-hoang');
  pilot.scale.setScalar(.373);
  const ink=0x220e1d, gold=0xe99b47;
  const enamel=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    vertexShader:`
      attribute vec3 paint;
      attribute float energy;
      varying vec3 tint;
      void main(){
        vec3 n=normalize(normalMatrix*normal);
        tint=paint*(.32+.75*max(0.,dot(n,vec3(-.4,.74,.54))))+vec3(1.,.57,.1)*energy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
  });
  const helm=armor(pilot,enamel,flameVisor);
  helm.position.set(0,1,.055);
  armor(pilot,enamel,g=>{
    sunBreastplate(g);
    g.pair(()=>{
      g.loft(ink,[[-.97,.082,.097,0,.24],[-.57,.118,.12,.083,.198],[-.14,.14,.14,0,.149],[0,.12,.115,0,.13]]);
      g.loft(gold,[[-.74,.101,.11,.036,.222],[-.68,.112,.12,.053,.216]]);
      g.loft(ink,[[-1,.092,.166,.077,.24],[-.91,.095,.119,0,.24]]);
      g.loft(ink,[[.193,.079,.083,.125,.415],[.316,.133,.122,.308,.26],[.486,.082,.092,.46,.058]]);
      g.loft(gold,[[.363,.095,.101,.366,.174],[.413,.087,.095,.411,.117]]);
      g.loft(ink,[[.444,.081,.078,.46,.055],[.573,.07,.065,.478,.046],[.703,.025,.034,.472,.029]]);
      g.gem(ENERGY,.048,.5,.549,.021,.04,.01);
    });
  });
  for(const side of [-1,1]){
    armor(pilot,enamel,g=>shoulderGuard(g,side)).position.set(.39*side,.636,0);
  }
  // The veil surrounds the miniature on all sides, including the rear
  // battle camera. Its pulse is shared with the opening in the outer shell.
  const veil=new THREE.ShaderMaterial({
    uniforms:body.uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      varying vec3 n,v;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;
        v=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform float uTime,uMotion;
      varying vec3 n,v;
      void main(){
        float rim=1.-abs(dot(normalize(n),normalize(v)));
        float heat=.5+.5*sin(uTime*2.5);
        float glow=.1+.75*rim*rim+.55*(1.-heat)*(1.-min(uMotion,1.));
        gl_FragColor=gl_FrontFacing ? vec4(1.,.25+.36*rim,.026,min(1.,glow)) : vec4(.97,.23,.013,.91);
        #include <colorspace_fragment>
      }`
  });
  const window=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),veil);
  window.name='spirit-window';
  window.position.y=.609;
  window.scale.set(.382,.55,.315);
  torso.add(window);
  return (time,force)=>{
    pilot.position.y=.523+.023*Math.sin(time*2.5);
    pilot.rotation.x=-.17-.11*force;
    helm.rotation.x=.16-.23*force+.051*Math.sin(time*2.5);
  };
}
