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
      flash: { value: 0 },
      uTime: { value: 0 }
    },
    vertexShader: `
      #ifdef RELIC
        varying vec3 localPoint;
      #endif
      attribute vec3 paint;
      attribute float energy;
      uniform float armorStyle;
      varying vec3 vPaint, vNormal, vView, vWorldPos;
      varying float vEnergy;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 view = viewMatrix * worldPos;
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
      varying vec3 vPaint, vNormal, vView, vWorldPos;
      varying float vEnergy;
      uniform vec3 accent;
      uniform float strength, flash, exposure, awakening, uTime;
      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }
      void main() {
        vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 v = normalize(vView);
        vec3 key = normalize(vec3(-0.56, 0.84, 0.62));
        vec3 fill = normalize(vec3(0.72, -0.18, 0.45));
        vec3 hKey = normalize(key + v);
        // Soft wrap diffuse eliminates harsh faceted shadow bands on rounded armor.
        float wrap = clamp((dot(n, key) + 0.28) / 1.28, 0.0, 1.0);
        float fillLight = clamp((dot(n, fill) + 0.35) / 1.35, 0.0, 1.0);
        float ao = mix(0.62, 1.0, smoothstep(-0.75, 0.65, n.y));
        // Dual-lobe satin + metallic specular reads like lacquered alloy instead of plastic.
        float ndh = max(dot(n, hKey), 0.0);
        float sheen = pow(ndh, 14.0);
        float spec = pow(ndh, 58.0);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.5);
        float microRim = pow(1.0 - ndv, 4.8);
        // Ethereal galaxy mist & stardust shimmer for "hư thực / thiên hà" depth.
        float swirl = sin(vWorldPos.y * 2.4 - uTime * 1.4 + sin(vWorldPos.x * 2.0 + vWorldPos.z * 1.7) * 1.5);
        float nebula = smoothstep(-0.2, 0.9, swirl);
        vec2 starCell = floor((vWorldPos.xy + vec2(vWorldPos.z * 0.7)) * 16.0);
        float sSeed = hash21(starCell);
        float stars = smoothstep(0.972, 0.997, sSeed) * (0.5 + 0.5 * sin(uTime * 3.8 + sSeed * 25.0));
        vec3 nebulaHue = mix(vec3(0.18, 0.14, 0.48), mix(accent, vec3(0.56, 0.38, 1.0), 0.45), nebula);
        vec3 sky = vec3(0.24, 0.32, 0.52) * (0.85 + 0.42 * n.y);
        vec3 bounce = vec3(0.18, 0.14, 0.22) * (0.55 - 0.45 * n.y);
        float metallic = smoothstep(0.18, 0.65, max(vPaint.r, max(vPaint.g, vPaint.b)));
        // Lower silhouette ethereal fade blends edges gently into cosmic shadow (nổi chìm).
        float lowerMist = smoothstep(1.25, 0.08, vWorldPos.y);
        vec3 color = vPaint * (sky + bounce + vec3(0.92, 0.88, 0.84) * wrap + vec3(0.32, 0.36, 0.50) * fillLight) * ao;
        vec3 specTint = mix(vec3(0.86, 0.92, 1.0), vPaint * 1.15 + vec3(0.28), metallic * 0.55);
        color += specTint * (sheen * 0.095 + spec * (0.16 + 0.16 * metallic));
        // Soft ethereal galaxy fade at grazing rims and bottom hem.
        color = mix(color, nebulaHue * (0.55 + 0.65 * rim), clamp(lowerMist * 0.28 + rim * (0.18 + 0.22 * awakening), 0.0, 0.52));
        color += mix(vec3(0.38, 0.62, 0.95), accent, 0.55) * rim * (0.28 + 0.24 * awakening);
        color += vec3(0.88, 0.95, 1.0) * microRim * 0.16;
        color += mix(accent, vec3(1.0), 0.6) * stars * (0.22 + 0.58 * rim + 0.65 * awakening);
        #ifdef RELIC
          // Gilded edges, woven cloth and brushed alloy have distinct realistic responses.
          float gilt = smoothstep(.09,.43,vPaint.r-vPaint.b);
          float grain = fract(sin(dot(floor(localPoint*122.),vec3(17.13,61.7,35.9)))*693.17);
          float weave = sin(localPoint.y*184.+sin(localPoint.x*33.)*2.);
          vec3 metalTint = mix(vec3(.58,.74,.95),vec3(1.,.76,.36),gilt);
          color = vPaint*(sky+bounce+vec3(.96,.90,.84)*wrap+vec3(.28,.34,.46)*fillLight)*ao*(.96+.08*grain+.026*weave);
          color += metalTint*(sheen*(.06+.14*gilt)+spec*(.12+.36*gilt)+rim*(.12+.18*gilt));
          // Cosmic ethereal veil makes transformed bosses look half-solid, half-galaxy.
          color = mix(color, nebulaHue * (0.62 + 0.72 * rim), clamp(lowerMist * 0.24 + rim * (0.14 + 0.28 * awakening), 0.0, 0.56));
          color += accent*rim*(.11 + .22 * awakening);
          color += mix(accent, vec3(1.0), 0.58) * stars * (0.18 + 0.45 * rim + 0.9 * awakening);
          // Luminous galaxy-engraved veins & Phase-2 scanline pulse surge brightly.
          float etch=abs(sin(localPoint.y*28.+abs(localPoint.x)*13.+localPoint.z*5. - uTime*1.8*awakening));
          float veins=1.-smoothstep(.02,.13,etch);
          float phaseScan=pow(.5+.5*sin(vWorldPos.y*3.2-uTime*5.2),10.)*awakening;
          color+=awakening*(accent*(rim*.68+veins*.38+phaseScan*.62+.06)+metalTint*gilt*.19+nebulaHue*.16*nebula);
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
