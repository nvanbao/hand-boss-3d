import * as THREE from 'three';

const TAU = Math.PI*2;
const arc = (count, sample) => Array.from({length:count+1}, (_,i) => sample(i/count));
const polar = (a,r,z=0) => [Math.cos(a)*r, Math.sin(a)*r, z];

// Ribbon centre lines are in local space behind the boss. UV.x is distance
// across the stroke, UV.y is the drawing order from root to tip.
function drawSeal(id) {
  const position=[], uv=[], indices=[];
  function stroke(points, width) {
    const base=position.length/3;
    points.forEach(([x,y,z=0],i) => {
      const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)];
      const t=i/(points.length-1), dx=b[0]-a[0], dy=b[1]-a[1];
      const half=width*(.08+Math.sin(Math.PI*t)**.65)/Math.max(.001,Math.hypot(dx,dy));
      for(const side of [-1,1]){
        position.push(x-side*dy*half,y+side*dx*half,z);
        uv.push(side,t);
      }
      const k=base+i*2;
      if(i) indices.push(k-2,k-1,k,k,k-1,k+1);
    });
  }

  if(id==='sand'){
    // Wind-scoured dunes curled into three nested dust funnels.
    for(let j=0;j<3;j++) stroke(arc(66,t=>{
      const a=TAU*(t*1.55+j/3), r=.42+1.52*t;
      return [Math.cos(a)*r,t*2.92-1.48,Math.sin(a)*r*.42];
    }),.085);
  } else if(id==='frost'){
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      stroke(arc(10,t=>polar(a,.52+1.58*t)),.045);
      for(const r of [1.08,1.42]) for(const s of [-1,1]){
        stroke([polar(a,r),polar(a+s*.14,r+.21),polar(a+s*.255,r+.42)],.042);
      }
    }
  } else if(id==='oni'){
    for(const side of [-1,1]) for(let i=0;i<5;i++){
      stroke(arc(22,t=>[side*(.48+.26*i+.22*Math.sin(7*t+i)+.25*t),
        -1.1+(3.15-.28*i)*t,.08*i]),.145-.014*i);
    }
  } else if(id==='storm'){
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      const bolt=arc(12,t=>polar(a+.11*Math.sin(t*21+i*3.1),.55+1.68*t));
      stroke(bolt,.053);
      stroke([bolt[5],polar(a+.19,1.4),polar(a+.15,1.55),polar(a+.29,1.85)],.033);
    }
  } else if(id==='void'){
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3;
      stroke(arc(54,t=>{
        const x=2.03*Math.cos(t*TAU), y=.64*Math.sin(t*TAU);
        return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),y];
      }),.044);
      const [x,y]=polar(a,2.03);
      for(const s of [-1,1]) stroke([[x-.16,y+s*.16],[x,y],[x+.16,y-s*.16]],.043);
    }
  } else {
    // Twin sickles and suspended drops frame the emperor's own eclipse.
    for(const side of [-1,1]){
      stroke(arc(40,t=>[side*1.86*Math.sin(t*2.56+.26),1.87*Math.cos(t*2.56+.26)]),.146);
      for(let i=0;i<4;i++){
        const x=side*(.6+i*.33), y=-1.7+i*.28;
        stroke([[x,y+.66],[x,y],[x,y-.21]],.057);
      }
    }
  }
  const shape=new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  shape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  shape.setIndex(indices);
  return shape;
}

export function createBossCastSigil(parent){
  const themes=new Map();
  const uniforms={ink:{value:new THREE.Color()},beat:{value:0},alpha:{value:0},reveal:{value:0}};
  const material=new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform vec3 ink;
      uniform float beat,alpha,reveal;
      void main(){
        float edge=abs(st.x);
        float pulse=.5+.5*cos(14.*st.y-beat);
        float stroke=1.-smoothstep(.05,1.,edge);
        float mask=1.-smoothstep(reveal,reveal+.11,st.y);
        vec3 c=mix(ink,vec3(1.),.48*stroke*stroke*pulse);
        gl_FragColor=vec4(c,alpha*mask*stroke*(.76+.24*pulse));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  themes.set('oni',drawSeal('oni'));
  const mesh=new THREE.Mesh(themes.get('oni'),material);
  mesh.name='boss-cast-sigil';
  mesh.visible=false;
  mesh.raycast=()=>{};
  parent.add(mesh);
  let kind='oni';
  return {
    setStage(stage){
      kind=stage.id;
      if(!themes.has(kind)) themes.set(kind,drawSeal(kind));
      mesh.geometry=themes.get(kind);
      mesh.position.set(0,kind==='frost' ? 2.04 : 1.56,-1.06);
      uniforms.ink.value.setHex(stage.color);
      mesh.visible=false;
    },
    update(time, windup, hit, transform, rage, stopped){
      const power=Math.max(windup,hit,transform);
      mesh.visible=!stopped && power>.035;
      if(!mesh.visible) return;
      uniforms.beat.value=time*(kind==='storm'?12:5);
      uniforms.reveal.value=Math.min(1,power*1.42);
      uniforms.alpha.value=power*(.74+.17*rage);
      mesh.scale.setScalar(.79+.21*power+.22*hit);
      mesh.rotation.y=kind==='sand' ? time*2.8 : 0;
      mesh.rotation.z=kind==='void' ? -time*.7 : kind==='frost' ? time*.23 : kind==='storm' ? hit*.46 : 0;
    }
  };
}
