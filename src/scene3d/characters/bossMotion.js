import { MathUtils } from 'three';

// Preserve the attack's direction from anticipation to recovery, even on hit,
// with smooth weight-transfer lean & damped anticipation recoil.
export function createBossMotion(){
  let elapsed=0, release=0, side=1, kind='', drive=0, turn=0, lean=0;
  return {
    reset(){ elapsed=release=drive=turn=lean=0; side=1; kind=''; },
    prepare(id){ side=-side; kind=id; elapsed=release=0; },
    launch(seconds){ release=seconds; elapsed=0; },
    update(root,dt,windup,stopped){
      elapsed+=dt;
      const t=release ? MathUtils.clamp(elapsed/release,0,1.2) : 0;
      const hit=stopped || !release ? 0 :
        MathUtils.smoothstep(t,0,.74)*(1-MathUtils.smoothstep(elapsed,release,release+.42));
      const sweep=['laser','cross','tempest','inferno'].includes(kind);
      const lift=['meteors','glacier','eclipse'].includes(kind);
      drive=MathUtils.damp(drive,hit*(sweep ? .34 : .52)-windup*.12,18,dt);
      turn=MathUtils.damp(turn,side*(sweep ? .56 : .26)*(windup-hit*1.28),14,dt);
      lean=MathUtils.damp(lean,(lift ? -.12 : -.07)*windup+hit*(sweep ? .06 : .11),14,dt);
      root.position.z=drive;
      root.rotation.y=turn;
      root.rotation.z=turn*.14;
      root.rotation.x=lean;
      return {hit,side,sweep,lift};
    }
  };
}
