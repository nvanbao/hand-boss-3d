import { MathUtils } from 'three';

// Wind-up, contact and follow-through. The hit falls near the middle of each arc.
export function weaponMotion(progress,style) {
  const t=MathUtils.clamp(progress,0,1);
  const swing=MathUtils.smoothstep(t,.18,.71);
  const load=MathUtils.smoothstep(t,0,.21);
  const recover=1-MathUtils.smoothstep(t,.69,1);
  const cut=Math.sin(Math.PI*swing);
  const backhand=style===1, overhead=style===2;
  const sign=backhand ? -1 : 1;
  const angle=sign*(swing-.5)*2.63;
  const recoil=MathUtils.smoothstep(t,.28,.41)*(1-MathUtils.smoothstep(t,.41,.9));
  return {
    recoil,cut,weight:load*recover,
    yaw:sign*(.88*load-1.67*swing)*recover,
    lift:overhead ? -2.41+1.63*swing : -1.03-.48*cut-(backhand ? .1 : 0),
    turn:overhead ? -.37+.95*swing : sign*(-1.25+2.33*swing),
    aim:overhead ? [.16-.34*swing,Math.cos(swing*2.7),Math.sin(swing*2.7)+.14]
      : [Math.sin(angle),backhand ? .04+.46*Math.sin(angle) : .14-.76*Math.sin(angle),Math.cos(angle)]
  };
}
