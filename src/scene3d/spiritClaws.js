import * as THREE from 'three';

// Three curved marks travel as a single view-aligned mesh. The hit queue is
// independent so a new visual sweep cannot erase a strike already in flight.
export function createSpiritClaws(scene){
  const geometry=new THREE.BufferGeometry();
  const steps=28, vertices=[], indices=[];
  for(let j=-1;j<=1;j++) for(let i=0;i<=steps;i++){
    const n=vertices.length/3, u=i/steps;
    vertices.push(u,-1,j,u,1,j);
    if(i<steps) indices.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const uniforms={hand:{value:1},heavy:{value:0},phase:{value:0}};
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      uniform float hand,heavy,phase;
      varying vec2 st;
      void main(){
        st=position.xy;
        float u=st.x-.5, j=position.z;
        float w=sin(3.14159*st.x)*(.135+.055*heavy)*st.y;
        float x=hand*(u*1.84+.52-2.08*u*u)+j*.23+w;
        float y=-u*2.48+j*.166+w*hand;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=vec2(x,y)*(.84+.32*phase+.36*heavy);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float phase,heavy;
      void main(){
        float d=abs(st.y);
        float edge=1.-smoothstep(.0,.35,d);
        float wipe=smoothstep(.0,.19,phase*2.4-st.x);
        vec3 tint=mix(vec3(1.,.53,.068),vec3(1.,.13,.056),heavy);
        float alpha=(1.-smoothstep(.07,.97,d))*wipe*(1.-smoothstep(.57,1.,phase));
        gl_FragColor=vec4(mix(tint,vec3(1.,.95,.78),edge),alpha);
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const mesh=new THREE.Mesh(geometry,mat);
  mesh.name='spirit-claws';
  mesh.frustumCulled=false;
  mesh.renderOrder=11;
  mesh.visible=false;
  scene.add(mesh);
  const start=new THREE.Vector3(),end=new THREE.Vector3();
  const hits=[];
  let age=0;
  return {
    strike(from,to,strong,chain,hit){
      start.copy(from);
      end.copy(to);
      mesh.position.copy(start);
      uniforms.hand.value=chain%2 ? -1 : 1;
      uniforms.heavy.value=strong ? 1 : 0;
      uniforms.phase.value=age=0;
      if(hit) hits.push({left:.19,hit});
      mesh.visible=true;
    },
    update(dt){
      if(!mesh.visible && !hits.length) return;
      age+=dt;
      mesh.position.lerpVectors(start,end,Math.min(age/.19,1));
      uniforms.phase.value=Math.min(1,age/.32);
      mesh.visible=age<.32;
      for(let i=hits.length-1;i>=0;i--){
        const strike=hits[i];
        strike.left-=dt;
        if(strike.left>0) continue;
        hits.splice(i,1);
        strike.hit();
      }
    }
  };
}
