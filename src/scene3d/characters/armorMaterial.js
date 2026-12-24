import * as THREE from 'three';

// A studio key, reflected sky and two rim lights in view space keep the
// silhouette readable through a full turn, including on the shadow side.
export function createArmorMaterial(accent, exposure = 1) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      accent: { value: new THREE.Color(accent) },
      exposure: { value: exposure },
      armorStyle: { value: 0 },
      strength: { value: 1.5 },
      flash: { value: 0 }
    },
    vertexShader: `
      attribute vec3 paint;
      attribute float energy;
      uniform float armorStyle;
      varying vec3 vPaint, vNormal, vView;
      varying float vEnergy;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        vView = -view.xyz;
        vNormal = normalMatrix * normal;
        vPaint = paint;
        float metal = max(paint.r,max(paint.g,paint.b));
        if (armorStyle == 1.0 && paint.b > paint.r) {
          vPaint = metal * (paint.r > 0.25 ? vec3(.19,.065,.34) : vec3(.79,.34,.045));
        }
        if (armorStyle == 2.0) vPaint = vec3(1.,.47,.105)*metal;
        if (armorStyle == 3.0) vPaint = vec3(.13,.64,1.)*metal;
        vEnergy = energy;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying vec3 vPaint, vNormal, vView;
      varying float vEnergy;
      uniform vec3 accent;
      uniform float strength, flash, exposure;
      void main() {
        vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 v = normalize(vView);
        vec3 key = normalize(vec3(-0.56, 0.84, 0.62));
        float light = max(0.0, dot(n, key));
        float glint = pow(max(dot(n, normalize(key + v)), 0.0), 36.0);
        float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
        vec3 sky = vec3(0.21, 0.28, 0.47) * (0.90 + 0.48 * n.y);
        vec3 color = vPaint * (sky + vec3(0.83, 0.81, 0.80) * light);
        color += vec3(0.55, 0.72, 1.0) * glint * 0.16;
        color += mix(vec3(0.29, 0.51, 0.86), accent, 0.52) * rim * 0.32;
        color = mix(color, accent * (strength * 0.69) + vec3(0.018), vEnergy);
        color *= exposure;
        color += vec3(0.42, 0.15, 0.08) * flash;
        color /= 1.0 + 0.32 * color;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
