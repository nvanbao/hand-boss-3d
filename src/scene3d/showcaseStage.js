import * as THREE from 'three';

// The seal stays fixed to the stage as the model turns. The two surfaces
// share the same material, clock and inks, including the attack pulse.
export function createShowcaseStage(scene) {
  const group=new THREE.Group();
  group.name='celestial-stage';
  group.visible=false;
  scene.add(group);
  const uniforms={
    ink:{value:new THREE.Color()}, gold:{value:new THREE.Color(0xffc873)},
    clockTime:{value:0}, pulse:{value:0}, petals:{value:7}
  };
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      varying float wall;
      void main(){
        st=uv*2.-1.;
        wall=step(.5,modelMatrix[1].y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float wall;
      uniform vec3 ink,gold;
      uniform float clockTime,pulse,petals;
      float line(float d,float width,float aa){
        return 1.-smoothstep(width,width+aa,abs(d));
      }
      void main(){
        float r=length(st), a=atan(st.y,st.x+.00001);
        float t=clockTime;
        float aa=clamp(fwidth(r),.001,.024);
        float u=a+.068*t;
        float beams=cos(u*petals);
        float scallop=.73+.068*beams;
        float jewel=abs(r-.832)+.33*abs(sin(u*6.));
        float rule=line(r-.848,.002,aa)+line(r-.811,.0015,aa);
        float flower=line(r-scallop,.003,aa)+.57*line(r-scallop+.034,.001,aa);
        float sun=pow(max(0.,cos(a*12.-t*.45)),8.);
        float tips=line(r-.862-.081*sun,.001,aa);
        float tick=smoothstep(.0,.6,sin(a*96.-t*.84))*line(r-.904,.017,aa)*
          (1.-smoothstep(.009,.023,aa));
        float sparks=line(jewel-.025,.003,aa)+line(jewel,.013,aa);
        float edge=1.-smoothstep(.81,.985,r);
        float wash=exp(-abs(r-.81)*13.)*(.13+.15*pulse);
        float echo=line(r-(.97-.38*pulse),.008,aa)*pulse;
        vec3 color;
        float alpha;
        if(wall>.5){
          // An open lunar arc behind the mask, with a fine inner orbit.
          float arcs=smoothstep(-.66,-.15,st.y)*(.62+.38*cos(a*3.+.27*t));
          float orbit=line(r-.615,.001,aa)*smoothstep(.38,.5,sin(a*4.-t*.22));
          float engraving=arcs*(.7*rule+.38*flower+.43*tips+sparks+.34*orbit);
          color=mix(ink,gold,clamp(arcs*(.74*rule+sparks+tips),0.,1.));
          alpha=.09*edge+arcs*wash+engraving*(.76+.15*pulse);
        }else{
          float filigree=.48*rule+.5*flower+.44*tick+.7*sparks+.38*line(r-.54,.005,aa);
          color=mix(vec3(.014,.024,.059),ink,clamp(filigree+wash+echo,0.,1.));
          color=mix(color,gold,min(1.,sparks+.75*rule));
          alpha=.46*edge+.72*filigree+echo+wash;
        }
        gl_FragColor=vec4(color,clamp(alpha,0.,.93));
        #include <colorspace_fragment>
      }`
  });
  const plane=new THREE.PlaneGeometry();
  const floor=new THREE.Mesh(plane,material);
  const arch=new THREE.Mesh(plane,material);
  floor.rotation.x=-Math.PI/2;
  floor.position.y=.001;
  floor.renderOrder=-2;
  arch.renderOrder=-3;
  group.add(floor,arch);
  let lunar=false;
  return {
    present(model,id,kind,accent,compact){
      group.position.copy(model.position);
      const human=kind==='hero', beast=kind==='spirit';
      const radius=human ? 1.51 : beast ? 2.52 : id==='frost' ? 2.15 : 1.84;
      group.scale.setScalar(model.scale.y);
      floor.scale.setScalar(2*radius);
      // The other forms carry their own physical aureoles.
      lunar=human;
      arch.visible=lunar && !compact;
      arch.position.set(0,1.59,-.94);
      arch.scale.setScalar(3.68);
      uniforms.petals.value=id==='fox' ? 7 : id==='frost' ? 6 : id==='void' ? 5 : id==='abyss' ? 9 : 8;
      uniforms.ink.value.setHex(accent);
      uniforms.pulse.value=0;
      group.visible=true;
    },
    pulse(){ uniforms.pulse.value=1; },
    update(dt,model,calm,compact){
      if(!group.visible) return;
      group.position.copy(model.position);
      group.scale.setScalar(model.scale.y);
      arch.visible=lunar && !compact;
      if(!calm) uniforms.clockTime.value+=dt;
      uniforms.pulse.value=calm ? 0 : Math.max(0,uniforms.pulse.value-dt*2);
    },
    hide(){ group.visible=false; }
  };
}
