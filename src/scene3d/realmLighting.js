import * as THREE from 'three';

// The terrain receives one short-lived pool of coloured light. No shadow map,
// second render of the arena or extra WebGL light is needed.
export function createRealmLighting(){
  const impact={value:new THREE.Vector4(0,0,0,1)};
  const ink={value:new THREE.Color()};
  const detail={value:1};
  return {
    uniforms:{impact,impactColor:ink,detail},
    strike(point,color,energy=1){
      if(impact.value.z>energy) return;
      impact.value.set(point.x,point.z,energy,0);
      ink.value.setHex(color);
    },
    reset(){ impact.value.z=0; },
    update(dt){
      impact.value.w+=dt;
      impact.value.z=Math.max(0,impact.value.z-dt*2.8);
    },
    setDetail(on){ detail.value=on ? 1 : 0; }
  };
}

// Distant clouds are projected on a high plane so they do not slide with
// the camera. Use a small two-octave field only on the upper sky.
export const skyLight = `
  float skyHash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
    v+=dot(v,v.yzx+19.19);
    return fract((v.x+v.y)*v.z);
  }
  float vapor(vec2 p){
    vec2 cell=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(skyHash(cell),skyHash(cell+vec2(1,0)),f.x),
      mix(skyHash(cell+vec2(0,1)),skyHash(cell+vec2(1)),f.x),f.y);
  }
  vec3 atmosphere(vec3 sky,vec3 d){
    float h=max(0.,d.y);
    if(detail>.5 && h>.007){
      vec2 p=d.xz*vec2(2.2,1.35)/(.18+h);
      p.x+=clockTime*(realm==3. ? .092 : .032);
      float cover=.7*vapor(p)+.3*vapor(p*2.63+vec2(.0,clockTime*.031));
      float haze=smoothstep(.007,.11,h)*(1.-smoothstep(.38,.86,h));
      float edge=1.-smoothstep(.0,.082,abs(cover-.53));
      vec3 lit=realm==0. || realm==2. ? vec3(.81,.29,.088) :
        realm==1. ? vec3(.11,.52,.64) : vec3(.28,.21,.68);
      sky=mix(sky,sky*.29+lit*.055,haze*smoothstep(.47,.78,cover)*.84);
      sky+=lit*edge*haze*.088;
    }
    if(realm==1.){
      float moon=length(d-normalize(vec3(.41,.216,-1.)));
      sky+=vec3(.31,.53,.72)*exp(-moon*12.);
      sky=mix(sky,vec3(.72,.88,1.),1.-smoothstep(.046,.048,moon));
    }
    return sky;
  }
`;

export const terrainLight = `
  uniform vec4 impact;
  uniform vec3 impactColor;
  vec3 illuminate(vec3 ground,vec3 p,float dist,float radius,float angle){
    vec3 horizon=realm==1. ? vec3(.079,.16,.311) :
      realm==2. ? vec3(.36,.055,.023) :
      realm==3. ? vec3(.05,.061,.177) : vec3(.087,.029,.145);
    if(realm>.5) ground=mix(ground,horizon,.91*smoothstep(17.,61.,dist));
    float footprint=fwidth(radius);
    if(radius<8. && detail>.5){
      // Fluted, segmented bronze / sapphire / amethyst inlay at the edge of play.
      float sector=cos(angle*16.);
      float groove=abs(radius-6.05-.19*sector);
      float fine=1.-smoothstep(.007,.025+footprint,groove);
      vec3 metal=realm==1. ? vec3(.23,.73,1.) : realm==3. ?
        vec3(.61,.44,1.) : vec3(1.,.65,.23);
      ground+=metal*fine*(.12+.12*rage)*smoothstep(-.52,.09,sector);
      // Broken sky reflections on wet basalt and a polished ice surface.
      if(realm==1. || realm==3.){
        vec3 eye=normalize(cameraPosition-p);
        float waves=sin(p.z*12.+sin(p.x*3.4+clockTime*.4));
        float path=abs(eye.x+.33+.06*waves);
        float sheen=1.-smoothstep(.0,.3,path);
        ground+=metal*(.026+.09*sheen)*(.7+.3*waves)*(1.-abs(eye.y));
      }
    }
    if(impact.z>0.){
      float d=length(p.xz-impact.xy);
      float wave=1.-smoothstep(.0,.32,abs(d-impact.w*8.));
      ground+=impactColor*impact.z*(.29+.12*wave)/(1.+d*d*.55);
    }
    return ground;
  }
`;
