import * as THREE from 'three';
import { skyLight, terrainLight } from './realmLighting.js';

// Camera-relative sky and sun. All colours below are in linear space.
export function createDuskValley(scene, uniforms) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90,40,22),new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite:false, uniforms,
    vertexShader:`
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition,1.);
      }`,
    fragmentShader:`
      uniform float rage, realm, clockTime, detail;
      ${skyLight}
      varying vec3 ray;
      void main() {
        vec3 d = normalize(ray);
        float altitude = max(0., d.y);
        float sun = length(d-normalize(vec3(-.34,.121,-1.)));
        vec3 horizon = mix(vec3(.88,.39,.155),vec3(.57,.105,.06),rage);
        vec3 dusk = mix(vec3(.175,.113,.25),vec3(.10,.035,.105),rage);
        vec3 color = mix(horizon,dusk,smoothstep(.0,.29,altitude));
        color = mix(color,vec3(.026,.036,.105),smoothstep(.25,.65,altitude));
        float drift = sin(10.*d.x+5.*d.z)+.46*sin(24.*d.x-2.*d.z);
        float streak = sin(altitude*119.+drift*3.)+.52*sin(altitude*260.+drift*4.);
        color += vec3(.11,.048,.032)*smoothstep(.55,1.5,streak)*smoothstep(.01,.24,altitude);
        color += vec3(.48,.23,.072)*exp(-sun*6.);
        color = mix(color,vec3(1.,.835,.47),1.-smoothstep(.045,.047,sun));
        if(realm==1.){
          // Dramatic midnight Arctic Twilight + shimmering Emerald/Cyan/Violet Aurora Borealis & starfield!
          vec3 cell=floor(d*340.);
          float star=fract(sin(dot(cell,vec3(12.9,41.3,29.7)))*713.21);
          color = mix(vec3(.075,.165,.32),vec3(.012,.026,.085),smoothstep(0.,.46,altitude));
          float ribbon = sin(d.x*7.5 + clockTime*.18 + sin(d.z*5.2 + clockTime*.12)*1.6);
          float aurora = smoothstep(.18, .92, ribbon) * smoothstep(.04, .34, altitude) * (1. - smoothstep(.38, .78, altitude));
          vec3 auroraCol = mix(vec3(.06,.78,.72), vec3(.52,.22,.96), clamp(.5+.5*sin(d.x*3.4-clockTime*.22+rage*1.6),0.,1.));
          float fold = 80.*d.x + 7.*drift + 8.*altitude + clockTime*.64;
          float silk = .81 + .12*sin(fold) + .07*sin(fold*2.29);
          float hem = abs(altitude - .155 - .064*ribbon - .017*drift);
          color += auroraCol * silk * (aurora * (.42 + .36*rage) +
            .16 * smoothstep(-.8,.8,ribbon) * (1.-smoothstep(.0,.079,hem)));
          color += vec3(.65,.88,1.) * smoothstep(.994, 1., star) * smoothstep(.08, .35, altitude);
        }else if(realm==2.){
          color = mix(vec3(.72,.103,.021),vec3(.041,.012,.049),smoothstep(0.,.28,altitude));
          color += vec3(.32,.064,.018)*exp(-sun*8.);
        }else if(realm==3.){
          float cloud = .5+.25*sin(17.*d.x+clockTime*.26+drift)+.25*sin(31.*d.y+drift);
          color = mix(vec3(.074,.084,.225),vec3(.009,.011,.04),smoothstep(0.,.36,altitude))* (.55+cloud);
        }else if(realm==4.){
          vec3 cell=floor(d*385.);
          float star=fract(sin(dot(cell,vec3(13.1,43.6,27.9)))*778.19);
          color=mix(vec3(.094,.028,.162),vec3(.008,.004,.035),smoothstep(0.,.32,altitude));
          color+=vec3(.79,.57,.34)*smoothstep(.996,1.,star);
        }else if(realm==5.){
          // Huyết Ngục: Dark volcanic obsidian twilight with pulsing crimson rift aurora & ember haze!
          color=mix(vec3(.42,.035,.068),vec3(.028,.006,.022),smoothstep(0.,.34,altitude));
          float rift=smoothstep(.15,.9,sin(d.x*6.2+clockTime*.22+sin(d.z*4.8)*1.5))*smoothstep(.04,.32,altitude)*(1.-smoothstep(.35,.72,altitude));
          color+=vec3(.72,.08,.14)*rift*(.42+.38*rage);
        }
        gl_FragColor = vec4(atmosphere(color,d),1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled = false;
  sky.renderOrder = 100;
  scene.add(sky);

  // A flat fighting area blends into wind-carved ridges beyond the playable bounds.
  const dunes = new THREE.PlaneGeometry(132,132,144,144);
  dunes.rotateX(-Math.PI/2);
  const points = dunes.attributes.position;
  for (let i=0; i<points.count; i++) {
    const x = points.getX(i), z = points.getZ(i);
    const edge = THREE.MathUtils.smoothstep(Math.hypot(x,z),8,23);
    const ripple = Math.sin(z*.38+Math.sin(x*.34)*1.7+x*.17);
    const crest = 1-Math.abs(ripple*.68+.32*Math.cos(x*.23+z*.14));
    points.setY(i,-.035+edge*(crest*crest*2.35+.68*Math.sin(x*.42-z*.2)-.27));
  }
  dunes.computeVertexNormals();
  const sand = new THREE.Mesh(dunes,new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 p, n;
      void main() {
        p = position;
        n = normal;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float rage, realm, clockTime, detail;
      ${terrainLight}
      varying vec3 p, n;
      void main() {
        float r = length(p.xz);
        float ridge = smoothstep(7.,13.,r);
        float dist = length(cameraPosition-p);
        vec3 light = normalize(vec3(-.55,.33,-1.));
        float key = max(0.,dot(normalize(n),light));
        vec3 umber = mix(vec3(.159,.067,.052),vec3(.235,.065,.032),rage);
        vec3 color = mix(umber,vec3(.93,.46,.18),key);
        float bands = p.z*16.+p.x*4.+3.*sin(p.x*1.23+p.z*.62)+sin(p.x*3.1);
        float wind = sin(bands)+.38*sin(2.*bands+.8);
        color *= 1.+wind*.087*(1.-smoothstep(8.,21.,dist));
        color *= .54+.46*ridge;
        // Broken inlaid brass circles and engraved radial marks.
        float angle = atan(p.z,p.x+.0001);
        float rings = min(abs(r-6.55),abs(r-6.76));
        float ticks = step(.69,cos(angle*64.))*(1.-smoothstep(.08,.12,abs(r-6.31)));
        float inlay = max(ticks,1.-smoothstep(.02,.055,rings));
        color = mix(color,vec3(.72,.33,.105),inlay*.77);
        color = mix(color,vec3(.64,.285,.162),smoothstep(15.,66.,dist)*.81);
        if(realm==1.){
          vec3 ice=mix(vec3(.041,.105,.19),vec3(.33,.58,.75),key);
          float seam=abs(sin(p.x*.96+p.z*.76+sin(p.z*2.1))+.45*cos(p.x*2.2));
          color=ice+vec3(.14,.29,.32)*(.08+.32*ridge)*(1.-smoothstep(.005,.06,seam));
          color+=vec3(.45,.61,.62)*inlay;
        }else if(realm==2.){
          // Black basalt in the playable area. Moving hot seams and a lava moat outside.
          color=vec3(.044,.017,.027)+vec3(.115,.044,.031)*key+vec3(.008)*wind;
          float flow=sin(p.x*1.48+sin(p.z*1.79+clockTime*.61))+cos(p.z*1.63+sin(p.x+clockTime*.77));
          float lava=1.-smoothstep(.09,.49,abs(flow));
          float moat=1.-smoothstep(.39,.91,abs(r-8.19+.21*flow));
          float heat=smoothstep(6.93,7.36,r)*max(lava,moat)*(.76+.21*sin(flow*3.+clockTime));
          color+=vec3(1.,.148,.012)*heat+vec3(.31,.35,.041)*pow(heat,5.);
          color+=vec3(.63,.219,.067)*inlay;
        }else if(realm>=3.){
          vec3 glow=realm==3. ? vec3(.174,.51,.91) : vec3(.89,.544,.168);
          color=(realm==3. ? vec3(.041,.054,.134) : vec3(.047,.014,.093))*(.69+key+.06*wind);
          float arc=1.-smoothstep(.02,.064,abs(r-7.55-.38*sin(angle*8.+clockTime*.52)));
          color+=glow*(inlay*.86+arc*.58);
          if(realm==4.) color+=vec3(.11,.041,.19)*(.5+.5*sin(3.*angle+r*2.-clockTime))*ridge;
        }
        gl_FragColor=vec4(illuminate(color,p,dist,r,angle),1.);
        #include <colorspace_fragment>
      }`
  }));
  sand.name = 'wind-carved-dunes';
  scene.add(sand);
}
