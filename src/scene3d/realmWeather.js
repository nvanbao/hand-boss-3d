import * as THREE from 'three';

// One static seed buffer. The vertex shader computes motion in world space.
export const realms = {sand:0,frost:1,oni:2,storm:3,void:4,abyss:5};
export function createRealmWeather(scene,uniforms) {
  const seeds=new Float32Array(960*3);
  for(let i=0;i<seeds.length;i++) seeds[i]=Math.random();
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(seeds,3));
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float realm,clockTime,rage;
      varying float alpha;
      varying vec3 tint;
      void main(){
        float t=clockTime;
        vec3 s=position;
        vec3 p=vec3(s.x*32.-16.,s.y*12.,s.z*25.-18.);
        float phase=s.z*63.+s.x*17.;
        float size=5.;
        tint=vec3(1.,.58,.18);
        if(realm<.5){
          p.x=mod(p.x+16.+t*(5.+s.z*3.),32.)-16.;
          p.y=.15+pow(s.y,3.)*5.+.34*sin(p.x*.59+t+phase)*s.y;
          p.z+=.75*cos(t*.74+phase);
          size=9.+s.x*8.;
        }else if(realm<1.5){
          p.y=mod(p.y-t*(1.05+s.z*.69),12.);
          p.x+=sin(t*.91+phase)*.76+cos(t*.73+s.y*7.);
          tint=vec3(.85,.96,1.);
          size=3.+s.x*4.;
        }else if(realm<2.5){
          float a=s.x*6.283;
          float r=7.4+5.*s.z;
          p.y=mod(p.y+t*(1.65+s.x),12.);
          p.xz=vec2(cos(a),sin(a))*r+vec2(sin(t+phase),cos(t+phase))*.55;
          tint=mix(vec3(1.,.37,.02),vec3(1.,.035,.008),p.y/12.);
          size=4.+s.y*5.;
        }else if(realm<3.5){
          p.y=mod(p.y-t*10.,12.);
          p.x+=p.y*.24;
          tint=vec3(.39,.64,1.);
          size=13.;
        }else if(realm<4.5){
          float a=s.x*6.283+t*(.118+s.y*.088);
          float r=5.1+s.z*10.;
          p=vec3(cos(a)*r,mod(p.y+t*.34,12.)+.48*sin(t+phase),sin(a)*r-3.);
          tint=mix(vec3(.51,.25,1.),vec3(1.,.72,.25),step(.46,s.y));
          size=(5.5+3.5*sin(t*1.44+phase));
        }else{
          float a=s.x*6.283-t*(.22+s.y*.12);
          float r=5.4+s.z*9.2;
          p=vec3(cos(a)*r,mod(p.y+t*(2.1+s.x*1.2),12.),sin(a)*r-2.5);
          tint=mix(vec3(1.,.12,.22),vec3(1.,.64,.16),step(.62,s.y));
          size=5.+s.y*6.;
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(size*13./max(1.,-eye.z),1.,18.);
        alpha=(.58+.14*rage)*smoothstep(2.,7.,-eye.z)*(1.-smoothstep(9.,12.,p.y));
      }`,
    fragmentShader:`
      uniform float realm;
      varying float alpha;
      varying vec3 tint;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        if(realm<.5) q.y=(q.y+.12*q.x)*5.;
        else if(realm>2.5 && realm<3.5) q.x=(q.x+.24*q.y)*9.;
        else if(realm>3.5) q*=1.+3.5*min(abs(q.x),abs(q.y));
        float a=alpha*(1.-smoothstep(.1,1.,length(q)));
        if(a<.025) discard;
        gl_FragColor=vec4(tint,a);
        #include <colorspace_fragment>
      }`
  });
  const weather=new THREE.Points(geometry,material);
  weather.name='realm-weather';
  weather.frustumCulled=false;
  scene.add(weather);
  return {reduceQuality(reduced=true){geometry.setDrawRange(0,reduced ? 420 : seeds.length/3);}};
}
