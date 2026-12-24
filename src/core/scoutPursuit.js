import { ARENA } from './playerMovement.js';

// Different ranges keep the three silhouettes apart as they converge.
const approaches = [
  { speed:1.75, range:1.45, strafe:.52 },
  { speed:2.18, range:2.82, strafe:-1.47 },
  { speed:1.28, range:2.13, strafe:.86 }
];

export function pursue(enemy,player,dt) {
  const {speed,range,strafe} = approaches[enemy.kind];
  const dx = player.x-enemy.x, dz = player.z-enemy.z;
  const distance = Math.hypot(dx,dz);
  const x = distance ? dx/distance : 1, z = distance ? dz/distance : 0;
  const step = Math.min(speed*dt,Math.max(-speed*dt,distance-range));
  const side = strafe*dt*Math.min(1,3/Math.max(distance,.01));
  enemy.x += x*step-z*side;
  enemy.z += z*step+x*side;
  const edge = ARENA.radius-.25;
  const scale = edge/Math.max(edge,Math.hypot(enemy.x,enemy.z));
  enemy.x *= scale;
  enemy.z *= scale;
}
