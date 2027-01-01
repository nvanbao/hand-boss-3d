import * as THREE from 'three';

export function createAbyssPlateMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    defines: { RELIC: 1 },
    uniforms: {
      accent: { value: new THREE.Color(0xc8102e) },
      strength: { value: 1.25 },
      exposure: { value: 1.0 },
      uTime: { value: 0 },
      awakening: { value: 0 },
      phase: { value: 0 },
      flash: { value: 0 }
    },
    vertexShader: /* glsl */ `
      uniform float phase, uTime;
      attribute vec3 paint;
      attribute float energy;
      varying vec3 vPaint;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;
      varying float vEnergy;

      void main() {
        vec3 p=position;
        if(energy < -9.5){
          float chip=-energy-10.;
          float t=smoothstep(.07+.037*chip,.84,phase);
          p+=vec3(.34+.39*sin(chip*2.8),.28+.49*cos(chip*1.34),.43)*t;
        }else if(abs(energy+8.)<.1){
          float trail=smoothstep(.22,1.,uv.y)*smoothstep(.18,.74,abs(p.x));
          p.y+=trail*(.092+.065*phase)*sin(5.*uv.y-uTime*3.+position.z*6.);
          p.z+=trail*.13*sin(uTime*2.7+5.*p.x);
        }else if(energy< -1.5 && energy> -4.5){
          float row=-energy-2.;
          float span=abs(p.x);
          p.y+=span*(.062*sin(uTime*3.6+row*.91-uv.y*2.)+(.14-.123*row)*phase);
          p.z+=.087*uv.y*sin(uTime*4.3+row+span*2.);
        }
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=(instanceMatrix*vec4(p,1.)).xyz;
          n=mat3(instanceMatrix)*n;
        #endif
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vNormalView = normalMatrix * n;
        vViewPos = mv.xyz;
        vLocalPos = position;
        vPaint = paint;
        vUv = uv;
        vEnergy = energy;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float phase;
      uniform float strength;
      uniform float exposure;
      uniform float uTime;
      uniform float awakening;
      uniform float flash;

      varying vec3 vPaint;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      varying vec2 vUv;
      varying float vEnergy;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 V = normalize(-vViewPos);
        vec3 N = normalize(vNormalView);
        if (dot(N, V) < 0.0) N = -N;

        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 3.9);
        float razorRim = pow(1.0 - ndv, 6.2);

        vec3 keyDir = normalize(vec3(-0.56, 0.84, 0.56));
        vec3 backDir = normalize(vec3(0.75, 0.35, -0.45));
        vec3 H = normalize(keyDir + V);

        float key = smoothstep(-0.24, 0.94, dot(N, keyDir));
        float ao = mix(0.48, 1.0, smoothstep(-0.82, 0.58, N.y));
        float backLight = max(0.0, dot(N, backDir));

        vec3 col = vPaint * (vec3(0.24, 0.19, 0.29) + key * vec3(0.88, 0.83, 0.96)) * ao;
        col += vec3(0.18, 0.03, 0.06) * backLight * backLight * 0.45;

        if(vEnergy > 1.9){
          col=vec3(1.6,.89,.43);
        }else if(vEnergy < -8.5){
          if(vEnergy< -9.5 && phase>.59+.021*(-vEnergy-10.)) discard;
          float grain=hash21(floor(vLocalPos.xy*185.));
          float patina=.044*grain*smoothstep(.002,.019,length(fwidth(vLocalPos)));
          col=vPaint*(.52+.59*key-patina);
          float seam=min(min(vUv.x,1.-vUv.x),vUv.y);
          float etch=1.-smoothstep(.0,.028+fwidth(seam),seam);
          col+=vec3(.22,.07,.09)*rim+vec3(.14,.028,.017)*etch;
        }else if(vEnergy< -7.5){
          float strand=sin(vUv.x*29.+vUv.y*5.);
          col=vPaint*(.38+.51*key+.065*strand)*(.69+.31*sin(vUv.x*3.14159));
        }else if(vEnergy< -6.5){
          col=vPaint*(.46+.58*smoothstep(.21,.55,key));
        }else if(vEnergy < -1.5){
          float edge=abs(2.*vUv.x-1.);
          float quill=1.-smoothstep(.0,.064,edge);
          float barb=sin(49.*vUv.y-6.*edge);
          col=vPaint*(.44+key+.16*barb+.72*quill);
          float veins=pow(max(0.,cos(24.*vUv.y-4.*edge-uTime*2.6)),8.);
          col+=vec3(.54,.009,.044)*pow(vUv.y,3.)*(.37+phase+.38*veins);
          col+=vec3(.41,.014,.036)*quill*(.4+phase);
          col+=vec3(.31,.012,.042)*smoothstep(.87,1.,edge)*vUv.y;
        } else {
          // Brushed blackened Damascus steel + antique bronze trim + micro forge pitting.
          float gilt = smoothstep(0.14, 0.42, vPaint.r + vPaint.g * 0.5 - vPaint.b * 1.4) * smoothstep(0.18, 0.5, vPaint.g);
          float detailMask = 1.0 - smoothstep(0.002, 0.018, length(fwidth(vLocalPos)));
          float grain = sin(vLocalPos.y * 62.0 + sin(vLocalPos.x * 42.0 + vLocalPos.z * 36.0) * 2.2);
          float pit = hash21(floor(vLocalPos.xy * 96.0 + vLocalPos.z * 48.0));
          col *= 1.0 + (0.075 * grain + 0.065 * (pit - 0.5)) * detailMask;

          float ndh = max(dot(N, H), 0.0);
          float tightSpec = pow(ndh, 76.0);
          float bronzeSpec = pow(ndh, 28.0) * gilt;
          vec3 specTint = mix(vec3(0.68, 0.72, 0.84), vec3(0.95, 0.68, 0.28), gilt);
          col += vec3(.09,.09,.149)*smoothstep(.52,.82,key)*(.41+rim);
          col += specTint * (tightSpec * (0.119 + 0.17 * gilt) + bronzeSpec * 0.24);

          // Glowing ruby strictly on eyes, heart core, scythe edge & horn tips (no striped chest!).
          float eMask = smoothstep(0.45, 0.98, vEnergy);
          float pulse = 0.88 + 0.12 * sin(uTime * 4.2 - vLocalPos.y * 2.4);
          vec3 hotBlood = mix(vec3(1.46, 0.024, 0.065), vec3(1.0, 0.28, 0.18), clamp(awakening * 0.35 + vEnergy * 0.4, 0.0, 1.0));
          col = mix(col, hotBlood * (0.9 + 0.28 * strength) * pulse, eMask * 0.92);
        }

        // Restrained razor crimson rim (keeps blackened armor DARK and menacing!).
        col += vec3(0.75, 0.05, 0.14) * rim * (0.42 + 0.38 * awakening);
        col += vec3(0.92, 0.32, 0.3) * razorRim * (0.18 + 0.18 * awakening);

        col *= exposure;
        col += flash * vec3(0.42, 0.1, 0.08);
        col = max(col, vec3(0.0));
        gl_FragColor = vec4(col / (1.0 + 0.16 * col), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
