import { inDanger } from './bossPatterns.js';
import { drops } from './huntLoot.js';

export const reach = 1.95;
export const pickupRange = .88;
const gates = [
  [[2.48,.13],[-2.54,1.15]],
  [[-2.6,2.56],[2.36,2.7]],
  [[2.42,.31],[-2.53,2.52],[0,.15]],
  [[-2.29,.12],[2.45,.23],[0,2.7]],
  [[-2.53,1.33],[2.61,1.26],[0,.04]]
];
const names = ['Bọ giáp','Dơi lửa','Hộ vệ'];
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

export function createScoutHunt() {
  let stage, wave, enemies, target, elapsed, timer, warning, drop;
  function spawn() {
    timer = 2.35;
    elapsed = 0;
    warning = drop = null;
    enemies = gates[wave].map(([x,z],i)=>{
      const kind = (wave+i)%3;
      const maxHp = [68,54,89][kind]+wave*6;
      return {x,z,kind,maxHp,hp:maxHp,name:names[kind]};
    });
    target = enemies[0];
  }
  return {
    get position() { return target; },
    get enemies() { return enemies; },
    get wave() { return wave+1; },
    get drop() { return drop; },
    get remaining() { return enemies.filter(enemy=>enemy.hp>0).length; },
    start(next) {
      stage = next;
      wave = 0;
      spawn();
    },
    distance(player) { return distance(target,player); },
    hit(amount) {
      if (drop || !target.hp) return 'miss';
      target.hp = Math.max(0,target.hp-amount);
      if (target.hp) return 'hit';
      warning = null;
      timer = 1.8;
      const next = enemies.find(enemy=>enemy.hp);
      if (next) {
        target = next;
        return 'kill';
      }
      drop = drops[wave];
      timer = .55;
      return 'drop';
    },
    update(dt,player) {
      timer -= dt;
      if (drop) {
        if (timer>0 || distance(player,target)>pickupRange) return;
        const item = drop;
        if (wave+1 === stage.count) {
          drop = null;
          return {item,boss:true};
        }
        wave++;
        spawn();
        return {item,boss:false};
      }
      elapsed += dt;
      enemies.forEach((enemy,i)=>{
        if (!enemy.hp) return;
        const [x,z] = gates[wave][i];
        const pace = elapsed*[1.65,2.56,.91][enemy.kind]+i;
        enemy.x = x+.52*Math.sin(pace);
        enemy.z = z+.4*Math.sin(pace*1.5);
        // A small margin prevents flipping targets between adjacent enemies.
        if (distance(enemy,player)+.18<distance(target,player)) target = enemy;
      });
      if (timer>0) return;
      if (!warning) {
        timer = 1.32-wave*.065;
        const zones = [{x:player.x,z:player.z,radius:.78+wave*.045}];
        if (wave>=1) zones.push({x:player.x+(player.x>0?-1.86:1.86),z:player.z,radius:.73});
        if (wave>=3) zones.push({x:player.x,z:player.z+(player.z>1.5?-1.9:1.9),radius:.78});
        warning = {id:'scout',zones};
        return {warning};
      }
      const hit = inDanger(warning,player) && !player.invulnerable;
      timer = 2.1-wave*.13;
      warning = null;
      return {hit};
    }
  };
}
