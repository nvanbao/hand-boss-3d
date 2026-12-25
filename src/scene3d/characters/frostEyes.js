import * as THREE from 'three';

// A curved almond set into each orbit. Paint the slit on the same surface
// as the iris so the pupil stays attached even at grazing angles.
export function createFrostEyes(head) {
  const geometry = new THREE.PlaneGeometry(2, 2, 24, 12);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i);
    const v = position.getY(i) * (1 - .99 * u * u);
    position.setXYZ(i, .17 * u, .088 * v, .062 * (1 - u * u - v * v));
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
        vec2 iris = p * vec2(1.48, 1.);
        float r = length(iris);
        float grain = sin(atan(iris.y, iris.x + .0001) * 31. + 5. * r);
        vec3 ink = vec3(.002, .004, .014);
        vec3 gold = mix(vec3(1., .57, .035), vec3(1., .066, .012), fury);
        vec3 color = mix(vec3(1., .89, .42), gold, smoothstep(.14, .63, r));
        color *= 1. - .43 * smoothstep(.51, 1.1, r) + .083 * grain;
        color *= 1. - .52 * smoothstep(.28, .89, p.y);
        float slit = abs(p.x) + p.y * p.y * .32;
        float aa = clamp(fwidth(slit) * .56, .012, .116);
        color = mix(ink, color, smoothstep(.171 - aa, .171 + aa, slit));
        color = mix(color, ink, smoothstep(.77, .99, edge));
        float glint = length((p - vec2(-.18, .31)) * vec2(1.72, 1.));
        color = mix(color, vec3(1.), 1. - smoothstep(.09, .172, glint));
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
    eye.rotation.set(0, side * .67, side * .34, 'YXZ');
    head.add(eye);
  }
  return rage => { material.uniforms.fury.value = rage; };
}
