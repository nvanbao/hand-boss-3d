import * as THREE from 'three';

// Camera-relative sky and sun. All colours below are in linear space.
export function createDuskValley(scene, rage, winter) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90,40,22),new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite:false, uniforms:{ rage, winter },
    vertexShader:`
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition,1.);
      }`,
    fragmentShader:`
      uniform float rage, winter;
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
        color = mix(color,color.bgr*vec3(.75,1.3,1.05),winter);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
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
    uniforms:{ rage, winter },
    vertexShader:`
      varying vec3 p, n;
      void main() {
        p = position;
        n = normal;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float rage, winter;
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
        color = mix(color,color.bgr*vec3(.91,1.55,1.31),winter);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sand.name = 'wind-carved-dunes';
  scene.add(sand);
}
