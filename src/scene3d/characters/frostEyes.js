import * as THREE from 'three';

// Fierce predator dragon eyes: narrow V-slanted glowing slit irises burning inside
// obsidian shadow sockets (no cute Pixar white sclera or cartoon glint).
export function createFrostEyes(head) {
  const geometry = new THREE.PlaneGeometry(2, 2, 24, 12);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i);
    const v = position.getY(i) * (1 - .98 * u * u);
    // Sharper, narrower predatory slit height (.043 vs cute round .058), keeping center (0,0,.062) intact.
    position.setXYZ(i, .158 * u, .043 * v, .062 * (1 - u * u - v * v));
    uv.setXY(i, u, v);
  }
  geometry.computeVertexNormals();
  const material = new THREE.ShaderMaterial({
    uniforms: { fury: { value: 0 } },
    vertexShader: `
      varying vec2 coords;
      void main() {
        coords = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 coords;
      uniform float fury;
      void main() {
        vec2 p = coords;
        float edge = abs(p.y) + p.x * p.x;
        vec2 iris = p * vec2(1.55, 1.05);
        float r = length(iris);
        float grain = sin(atan(iris.y, iris.x + .0001) * 38. + 7. * r);
        vec3 ink = vec3(.003, .006, .018);
        // Blazing glacial icefire -> crimson-violet hellfire on Phase 2 rage
        vec3 outerFire = mix(vec3(.02, .72, 1.), vec3(.95, .08, .38), fury);
        vec3 coreFire = mix(vec3(.78, 1., 1.), vec3(1., .76, .25), fury);
        vec3 color = mix(coreFire, outerFire, smoothstep(.08, .55, r));
        color *= 1.15 - .68 * smoothstep(.38, .98, r) + .12 * grain;
        // Heavy furious brow shadow over upper eye for intimidating predator scowl
        color *= 1. - .76 * smoothstep(.04, .68, p.y);
        // Razor-thin vertical reptilian slit pupil
        float slit = abs(p.x) + p.y * p.y * .22;
        float aa = clamp(fwidth(slit) * .56, .01, .09);
        color = mix(ink, color * (1.28 + .42 * fury), smoothstep(.088 - aa, .088 + aa, slit));
        // Dark smoky socket rim
        color = mix(color, ink, smoothstep(.66, .94, edge));
        gl_FragColor = vec4(color, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(geometry, material);
    eye.name = 'frost-iris';
    eye.position.set(side * .302, .061, .392);
    // Sharper V-scowl slant (.48 roll) gives a fierce glaring expression from straight ahead!
    eye.rotation.set(0, side * .65, side * .48, 'YXZ');
    head.add(eye);
  }
  return rage => { material.uniforms.fury.value = rage; };
}
