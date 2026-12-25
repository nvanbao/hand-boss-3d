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
      awakening: { value: 0 },
      flash: { value: 0 }
    },
    vertexShader: `
      #ifdef RELIC
        varying vec3 localPoint;
      #endif
      attribute vec3 paint;
      attribute float energy;
      uniform float armorStyle;
      varying vec3 vPaint, vNormal, vView;
      varying float vEnergy;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        #ifdef RELIC
          localPoint = position;
        #endif
        vView = -view.xyz;
        vNormal = normalMatrix * normal;
        vPaint = paint;
        float metal = max(paint.r,max(paint.g,paint.b));
        if (armorStyle == 1.0 && paint.b > paint.r) {
          vPaint = metal * (paint.r > 0.25 ? vec3(.19,.065,.34) : vec3(.79,.34,.045));
        }
        vEnergy = energy;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      #ifdef RELIC
        varying vec3 localPoint;
      #endif
      varying vec3 vPaint, vNormal, vView;
      varying float vEnergy;
      uniform vec3 accent;
      uniform float strength, flash, exposure, awakening;
      void main() {
        vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 v = normalize(vView);
        vec3 key = normalize(vec3(-0.56, 0.84, 0.62));
        vec3 fill = normalize(vec3(0.72, -0.18, 0.45));
        vec3 hKey = normalize(key + v);
        // Soft wrap diffuse eliminates harsh faceted shadow bands on rounded armor.
        float wrap = clamp((dot(n, key) + 0.28) / 1.28, 0.0, 1.0);
        float fillLight = clamp((dot(n, fill) + 0.35) / 1.35, 0.0, 1.0);
        float ao = mix(0.68, 1.0, smoothstep(-0.75, 0.65, n.y));
        // Dual-lobe satin + metallic specular reads like lacquered alloy instead of plastic.
        float ndh = max(dot(n, hKey), 0.0);
        float sheen = pow(ndh, 14.0);
        float spec = pow(ndh, 58.0);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.7);
        float microRim = pow(1.0 - ndv, 5.2);
        vec3 sky = vec3(0.24, 0.32, 0.52) * (0.85 + 0.42 * n.y);
        vec3 bounce = vec3(0.18, 0.14, 0.22) * (0.55 - 0.45 * n.y);
        float metallic = smoothstep(0.18, 0.65, max(vPaint.r, max(vPaint.g, vPaint.b)));
        vec3 color = vPaint * (sky + bounce + vec3(0.92, 0.88, 0.84) * wrap + vec3(0.32, 0.36, 0.50) * fillLight) * ao;
        vec3 specTint = mix(vec3(0.86, 0.92, 1.0), vPaint * 1.15 + vec3(0.28), metallic * 0.55);
        color += specTint * (sheen * 0.095 + spec * (0.16 + 0.16 * metallic));
        color += mix(vec3(0.38, 0.62, 0.95), accent, 0.5) * rim * 0.26;
        color += vec3(0.88, 0.95, 1.0) * microRim * 0.14;
        #ifdef RELIC
          // Gilded edges, woven cloth and brushed alloy have distinct realistic responses.
          float gilt = smoothstep(.09,.43,vPaint.r-vPaint.b);
          float grain = fract(sin(dot(floor(localPoint*122.),vec3(17.13,61.7,35.9)))*693.17);
          float weave = sin(localPoint.y*184.+sin(localPoint.x*33.)*2.);
          vec3 metalTint = mix(vec3(.58,.74,.95),vec3(1.,.76,.36),gilt);
          color = vPaint*(sky+bounce+vec3(.96,.90,.84)*wrap+vec3(.28,.34,.46)*fillLight)*ao*(.96+.08*grain+.026*weave);
          color += metalTint*(sheen*(.06+.14*gilt)+spec*(.12+.36*gilt)+rim*(.12+.18*gilt));
          color += accent*rim*.095;
          // Luminous engraved bands stay local to the surface, catching the curve smoothly.
          float etch=abs(sin(localPoint.y*31.+abs(localPoint.x)*13.+localPoint.z*5.));
          float veins=1.-smoothstep(.02,.125,etch);
          color+=awakening*(accent*(rim*.56+veins*.29+.044)+metalTint*gilt*.155);
        #endif
        color = mix(color, accent * (strength * 0.72) + vec3(0.022), vEnergy);
        color *= exposure;
        color += vec3(0.42, 0.15, 0.08) * flash;
        color /= 1.0 + 0.30 * color;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
