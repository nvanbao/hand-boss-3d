import * as THREE from 'three';
import { smoothMesh } from './smoothGeometry.js';

// A warm inner fan and long, separated flight feathers. Both sides share the
// same shader and each side remains a single draw call, including the quills.
export function createSolarWingMaterial(time, power) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { time, power },
    vertexShader: `
      attribute vec3 paint;
      attribute float energy;
      uniform float time, power;
      varying vec3 dye, viewNormal, viewPos;
      varying vec2 st;
      varying float heat;
      void main(){
        st = uv;
        dye = paint;
        heat = energy;
        vec3 p = position;
        float wave = time * 3.8 - abs(p.x) * 2.6 + p.y * 1.8;
        p.z += sin(wave) * uv.y * uv.y * (.07 + .12 * power);
        vec4 mv = modelViewMatrix * vec4(p,1.);
        viewNormal = normalMatrix * normal;
        viewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float time, power;
      varying vec3 dye, viewNormal, viewPos;
      varying vec2 st;
      varying float heat;
      void main(){
        vec3 n = normalize(viewNormal);
        vec3 v = normalize(viewPos);
        if (dot(n,v)<0.) n=-n;
        float rim = pow(1. - clamp(dot(n,v),0.,1.), 3.);
        float key = .5 + .5 * dot(n,normalize(vec3(-.45,.8,.6)));
        float x = abs(st.x * 2. - 1.);
        float fw = max(.015, fwidth(x));
        float quill = 1. - smoothstep(.012,.04+fw,x);
        float barbs = (st.y - .23 * x) * 96.;
        float fiber = sin(barbs) * (1. - smoothstep(.5,2.8,fwidth(barbs)));
        float pulse = .5 + .5 * sin(st.y*8. - time*4.);
        vec3 gold = vec3(1.,.52,.12);
        vec3 c = dye * (.35 + .68 * key + .08 * fiber);
        c += gold * (.32 * quill + .42 * rim + smoothstep(.62,1.,heat) * (.32 + .32*power));
        c += vec3(.42,.085,.01) * pulse * power * st.y;
        gl_FragColor = vec4(c/(1.+.21*c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

export function solarWing(parent, material, side) {
  smoothMesh(parent, material, b => {
    for (let row=0; row<2; row++) {
      const count = row ? 7 : 10;
      for (let i=0; i<count; i++) {
        const u = i/(count-1);
        const angle = .84 - 1.83*u;
        b.feather({
          origin: [side * (.08 + .44 * (1-u)), .38 - .49*u, -.12 + .19*row + .026*i],
          dir: [side*Math.cos(angle), Math.sin(angle), -.22],
          length: (row ? 1.48 : 2.74) * (1 - .47*u),
          width: (row ? .51 : .65) * (1 - .32*u),
          arch: .11, sweep: side * (.24 - .55*u), camber: .085,
          colorBase: row ? 0x422037 : 0x47152e,
          colorTip: row ? 0xe79232 : i%3 ? 0xff5723 : 0xffb542,
          energyBase: .02, energyTip: row ? .52 : .86,
          segL: 10, segW: 4
        });
      }
    }
  }, 'solar-flight-feathers');
}
