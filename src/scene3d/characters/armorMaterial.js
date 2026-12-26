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
      varying vec3 localPoint;
      attribute vec3 paint;
      attribute float energy;
      uniform float armorStyle;
      varying vec3 vPaint, vNormal, vView, vWorldPos;
      varying float vEnergy;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 view = viewMatrix * worldPos;
        localPoint = position;
        vView = -view.xyz;
        vNormal = normalMatrix * normal;
        vPaint = paint;
        float metal = max(paint.r,max(paint.g,paint.b));
        if (armorStyle == 1.0 && paint.b > paint.r) {
          // Silver ceramic, violet enamel and warm brass stay distinct on the archer.
          vPaint = metal * (paint.r>.25 ? vec3(.58,.65,.96) :
            paint.g>paint.r ? vec3(.24,.085,.62) : vec3(.46,.14,.91));
        } else if (armorStyle == 2.0) {
          // Viêm Hoàng: volcanic obsidian plate, blazing crimson lacquer & molten imperial gold.
          vPaint = paint.b > paint.r + 0.08
            ? metal * (paint.r > .28 ? vec3(.24,.18,.22) : vec3(.66,.08,.11))
            : paint.r > .55 && paint.g > .45
              ? vec3(.95,.64,.16)
              : mix(paint, vec3(.14,.09,.12), 0.35);
        }
        vEnergy = energy;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying vec3 localPoint;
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
        // High-contrast dark-fantasy lighting: deep obsidian shadows + crisp metallic key + blazing rim!
        float wrap = clamp((dot(n, key) + 0.14) / 1.14, 0.0, 1.0);
        float fillLight = clamp((dot(n, fill) + 0.22) / 1.22, 0.0, 1.0);
        float ao = mix(0.42, 1.0, smoothstep(-0.78, 0.62, n.y));
        // Sharp dual-lobe forged alloy specular
        float ndh = max(dot(n, hKey), 0.0);
        float sheen = pow(ndh, 18.0);
        float spec = pow(ndh, 68.0);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.4);
        float microRim = pow(1.0 - ndv, 4.6);
        // Ethereal galaxy mist & stardust shimmer for "hư thực / thiên hà" depth.
        float swirl = sin(vWorldPos.y * 2.4 - uTime * 1.4 + sin(vWorldPos.x * 2.0 + vWorldPos.z * 1.7) * 1.5);
        float nebula = smoothstep(-0.2, 0.9, swirl);
        vec2 armorUV=vec2(localPoint.x+.37*localPoint.z,localPoint.y+.25*localPoint.z);
        vec2 starCell = floor(armorUV * 16.0);
        float sSeed = hash21(starCell);
        float stars = smoothstep(0.972, 0.997, sSeed) * (0.5 + 0.5 * sin(uTime * 3.8 + sSeed * 25.0));
        vec3 nebulaHue = mix(vec3(0.14, 0.10, 0.42), mix(accent, vec3(0.56, 0.34, 1.0), 0.45), nebula);
        vec3 sky = vec3(0.13, 0.19, 0.34) * (0.78 + 0.45 * n.y);
        vec3 bounce = vec3(0.10, 0.08, 0.15) * (0.55 - 0.45 * n.y);
        float lowerMist = 1.0-smoothstep(.08,1.25,vWorldPos.y);
        vec3 color;
        #ifndef RELIC
        float metallic = smoothstep(0.18, 0.65, max(vPaint.r, max(vPaint.g, vPaint.b)));
        color = vPaint * (sky + bounce + vec3(1.04, 0.98, 0.94) * wrap + vec3(0.24, 0.28, 0.42) * fillLight) * ao;
        vec3 specTint = mix(vec3(0.88, 0.94, 1.0), vPaint * 1.2 + vec3(0.32), metallic * 0.58);
        // Staggered scale engraving in the lacquer, filtered out when a
        // whole scale is narrower than a few screen samples.
        vec2 row=armorUV*vec2(14.,19.);
        float footprint=length(fwidth(row));
        row.x+=mod(floor(row.y),2.)*.5;
        vec2 tile=fract(row)-.5;
        float groove=abs(tile.y+.27-.86*tile.x*tile.x);
        float line=(1.-smoothstep(.012,.046+.37*footprint,groove))*
          (1.-smoothstep(.1,.46,footprint));
        float lacquer=smoothstep(.045,.28,vPaint.b-vPaint.r);
        color+=specTint*(sheen*.1+spec*(.19+.19*metallic));
        color=mix(color,color*.5+accent*.17,line*lacquer*.7);
        color = mix(color, nebulaHue * (0.58 + 0.72 * rim), clamp(lowerMist * 0.24 + rim * (0.20 + 0.24 * awakening), 0.0, 0.54));
        color += mix(vec3(0.32, 0.64, 1.0), accent, 0.68) * rim * (0.46 + 0.36 * awakening);
        color += vec3(0.92, 0.96, 1.0) * microRim * 0.28;
        color += mix(accent, vec3(1.0), 0.6) * stars * (0.08 + 0.32 * rim + 0.46 * awakening);
        #else
          // Heavyweight dark-fantasy forged obsidian steel, molten gold inlays & fierce elemental fissures.
          float gilt = smoothstep(.09,.43,vPaint.r-vPaint.b);
          float bossAO = mix(0.20, 1.0, smoothstep(-0.78, 0.62, n.y));
          float grain = fract(sin(dot(floor(localPoint*122.),vec3(17.13,61.7,35.9)))*693.17);
          float forgePit = sin(localPoint.x*58.+sin(localPoint.y*44.+localPoint.z*39.)*2.2);
          float weave = sin(localPoint.y*184.+sin(localPoint.x*33.)*2.);
          float detailMask = 1.-smoothstep(.002,.016,length(fwidth(localPoint)));
          float metalRough = 1.+(.095*(grain-.5)+.042*forgePit+.022*weave)*detailMask;
          float razorSpec = pow(ndh, 92.0);
          vec3 metalTint = mix(vec3(.52,.74,1.),vec3(1.,.74,.28),gilt);
          vec3 darkSky = sky * 0.56;
          vec3 darkBounce = bounce * 0.52;
          // Deepen shadow side to kill any pastel plastic appearance while letting forged highlights pop!
          vec3 baseAlloy = mix(vPaint * 0.58, vPaint * 0.96, wrap);
          color = baseAlloy*(darkSky+darkBounce+vec3(1.12,.98,.9)*pow(wrap,1.18)+vec3(.14,.18,.28)*fillLight)*bossAO*metalRough;
          color += metalTint*(sheen*(.08+.22*gilt)+spec*(.26+.54*gilt)+razorSpec*(.48+.72*gilt)+rim*(.14+.22*gilt));
          color = mix(color, nebulaHue * (0.48 + 0.72 * rim), clamp(lowerMist * 0.22 + rim * (0.14 + 0.28 * awakening), 0.0, 0.52));
          // Menacing boss backlight halo around silhouette even in Phase 1
          color += accent*rim*(.38 + .52 * awakening);
          color += mix(accent, vec3(1.0), 0.55) * stars * (0.14 + 0.42 * rim + 0.88 * awakening);
          // Deep forged molten/arcane veins pulsing beneath armor seams and erupting in Phase 2!
          float etch=abs(sin(localPoint.y*28.+abs(localPoint.x)*13.+localPoint.z*5. - uTime*(0.95 + 1.9*awakening)));
          float veins=(1.-smoothstep(.016,.115,etch))*(1.-smoothstep(.1,.64,fwidth(etch)));
          float phaseScan=pow(.5+.5*sin(vWorldPos.y*3.2-uTime*5.2),9.)*(.16 + .84*awakening);
          color+=accent*(veins*(.14+.46*awakening)+phaseScan*.48);
          color+=awakening*(accent*(rim*.86+.1)+metalTint*gilt*.28+nebulaHue*.18*nebula);
        #endif
        // White-hot glowing eyes, runes & weapon cores!
        vec3 hotCore = accent * (strength * 0.92) + vec3(0.18, 0.16, 0.14) * max(0.0, strength - 1.1);
        color = mix(color, hotCore, clamp(vEnergy,0.,1.));
        color *= exposure;
        color += vec3(0.42, 0.15, 0.08) * flash;
        color /= 1.0 + 0.26 * color;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
