import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHeroAttack, approachTarget } from '../src/core/heroAttack.js';
import { heroes } from '../src/core/huntCampaign.js';

test('auto-approach respects steering and evasions, including a neutral stick',()=>{
  const pose={x:0,z:0}, target={x:3,z:-4};
  assert.equal(approachTarget({move:{x:0,z:0}},pose,target,2).move.z,-4);
  for (const input of [{dash:true},{move:{x:-1,z:0}}]) {
    assert.equal(approachTarget(input,pose,target,2),input);
  }
});

test('a sword never fires, checks range at contact and times its third finisher',t=>{
  globalThis.window={};
  t.after(()=>{delete globalThis.window;});
  const hits=[], styles=[];
  let distance=1;
  const playerRig={
    aimAt(){},
    setState(state,duration,style){this.state=state; styles.push(style);}
  };
  const weapon=createHeroAttack({playerRig,vfx:{spawnBladeContact(){}}});
  const args={
    hero:heroes[0],target:{},anchor:()=>({}),range:()=>distance,reach:2,
    active:'DOUBLE_PINCH',equipped:{attack:{}},valid:()=>true,impact:n=>hits.push(n)
  };
  weapon.update(.01,args);
  assert.equal(hits.length,0);
  distance=3;
  weapon.update(.2,args);
  assert.equal(hits.length,0);
  weapon.reset();
  styles.length=0;
  distance=1;
  for(let i=0;i<3;i++){
    weapon.update(.31,args);
    weapon.update(.25,args);
  }
  assert.equal(hits.length,3);
  assert.equal(hits[0],hits[1]);
  assert.ok(hits[2]>hits[0]);
  weapon.update(1.2,args);
  assert.equal(styles.join(','),'0,1,2,0');
});
