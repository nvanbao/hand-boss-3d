import { MathUtils } from 'three';

// Preserve the attack's direction from anticipation to recovery, even on hit.
export function createBossMotion(){
  let elapsed=0, release=0, side=1, kind='', drive=0, turn=0;
  return {
    reset(){ elapsed=release=drive=turn=0; side=1; kind=''; },
    prepare(id){ side=-side; kind=id; elapsed=release=0; },
    launch(seconds){ release=seconds; elapsed=0; },
    update(root,dt,windup,stopped){
      elapsed+=dt;
      const t=release ? elapsed/release : 0;
      const hit=stopped || !release ? 0 :
        MathUtils.smoothstep(t,0,.79)*(1-MathUtils.smoothstep(elapsed,release,release+.34));
      const sweep=['laser','cross','tempest','inferno'].includes(kind);
      const lift=['meteors','glacier','eclipse'].includes(kind);
      drive=MathUtils.damp(drive,hit*(sweep ? .32 : .49)-windup*.104,24,dt);
      turn=MathUtils.damp(turn,side*(sweep ? .54 : .249)*(windup-hit*1.26),18,dt);
      root.position.z=drive;
      root.rotation.y=turn;
      root.rotation.z=turn*.14;
      return {hit,side,sweep,lift};
    }
  };
}
