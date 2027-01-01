import * as THREE from 'three';

// One pair of curved almond-shaped corneas. The outer corners wrap around
// the skull so the iris is readable from the front and in profile.
export function addSpiritEyes(head,body,fox,style=''){
  const ember=style==='ember';
  const positions=[],uvs=[],indices=[];
  const across=20, rows=8;
  for(const side of [-1,1]){
    for(let i=0;i<=across;i++){
      const u=2*i/across-1;
      for(let j=0;j<=rows;j++){
        const v=(2*j/rows-1)*(1-.98*u*u);
        const dome=1-u*u-v*v;
        const x=ember ? .158+.092*u : fox ? .289+.132*u : .265+.102*u;
        const y=ember ? .052+.038*u+.061*v : fox ? .103+.077*u+.068*v : .128+.06*u+.066*v;
        const z=ember ? .381-.052*u-.016*u*u : fox ? .396-.108*u-.04*u*u : .355-.112*u-.034*u*u;
        const n=positions.length/3;
        positions.push(side*(x+(ember ? .006 : .024)*dome),y,z+(ember ? .024 : .028)*dome);
        uvs.push(u,v);
        if(i && j){
          const a=n-rows-2,b=a+1;
          if(side>0) indices.push(a,n-1,b,b,n-1,n);
          else indices.push(a,b,n-1,b,n,n-1);
        }
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({
    uniforms:{clockTime:body.uniforms.uTime,power:body.uniforms.uMotion,fox:{value:fox},ember:{value:ember}},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float clockTime,power;
      uniform bool fox,ember;
      void main(){
        float flare=clamp(power,0.,1.);
        vec2 p=vec2(st.x+.085,st.y+.29*st.x);
        float r=length(p*vec2(2.45,1.1));
        float a=atan(p.y,2.45*p.x+.0001);
        float aa=clamp(fwidth(r),.006,.34);
        float rim=abs(st.y)+st.x*st.x;
        float fleck=.5+.5*sin(a*36.+r*5.+clockTime*.8);
        vec3 ink=vec3(.003,.006,.021);
        if(ember){
          // Dark orbit, molten copper iris and a pin of white-hot light.
          vec2 q=vec2(st.x-.035,st.y+.57*st.x);
          float iris=length(q*vec2(1.52,1.));
          vec3 color=vec3(.048,.001,.002);
          color+=vec3(.42,.019,.001)*(1.-smoothstep(.46,.98,iris));
          color+=vec3(1.,.46,.043)*(1.-smoothstep(.47,.55+aa*.4,iris));
          color+=vec3(1.,.77,.55)*(1.-smoothstep(.14,.35,iris))*(1.+flare);
          color+=vec3(.69,.19,.017)*(1.-smoothstep(.013,.072+aa*.28,abs(iris-.79)));
          gl_FragColor=vec4(color,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }
        vec3 iris=fox ? vec3(1.,.29,.018) : vec3(.016,.53,1.);
        iris=mix(iris,fox ? vec3(1.,.74,.11) : vec3(.39,.92,1.),flare*.72);
        iris*=1.34+.49*fleck*(1.-smoothstep(.08,.33,aa));
        vec3 color=mix(iris,iris*.22,smoothstep(.36,.93,r));
        color+=iris*(1.-smoothstep(.028,.068+aa,abs(r-.71)));
        float pupil=fox ? abs(p.x)*3.4+.29*p.y*p.y : r;
        float aperture=fox ? .16-.047*flare : .39-.11*flare;
        color=mix(ink,color,smoothstep(aperture-aa*.45,aperture+aa*.45,pupil));
        float glint=length((p-vec2(-.09,.21))*vec2(2.5,1.));
        color=mix(color,vec3(1.),1.-smoothstep(.045,.126+aa*.25,glint));
        color=mix(color,ink,smoothstep(.62,.88,rim+.18*st.y));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const eyes=new THREE.Mesh(geometry,material);
  eyes.name='spirit-irises';
  head.add(eyes);
  return eyes;
}
