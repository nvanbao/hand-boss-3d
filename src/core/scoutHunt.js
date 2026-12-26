import { inDanger } from './bossPatterns.js';
import { pursue } from './scoutPursuit.js';
import { drops } from './huntLoot.js';

export const reach = 1.95;
export const pickupRange = 1.35;
const autoPickup = 2;
const magnetDelay = .75;
const gates = [
  [[2.48,.13],[-2.54,1.15]],
  [[-2.6,2.56],[2.36,2.7]],
  [[2.42,.31],[-2.53,2.52],[0,.15]],
  [[-2.29,.12],[2.45,.23],[0,2.7]],
  [[-2.53,1.33],[2.61,1.26],[0,.04]],
  [[-2.8,0.2],[2.8,0.2],[0,2.8],[0,-1.2]]
];
const names = ['Bọ giáp','Dơi lửa','Hộ vệ'];
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

export function createScoutHunt() {
  let stage, wave, enemies, target, timer, warning, flying, drop;
  function spawn() {
    timer = .38;
    flying = false;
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
    get pickupProgress() { return drop ? 1-Math.max(0,timer)/autoPickup : 0; },
    get pickupSeconds() { return drop ? Math.max(0,timer) : 0; },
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
      const next = enemies.find(enemy=>enemy.hp);
      if (next) {
        target = next;
        return 'kill';
      }
      warning = null;
      drop = drops[wave];
      timer = autoPickup;
      return 'drop';
    },
    update(dt,player) {
      timer -= dt;
      if (drop) {
        // The relic can be collected early. At the deadline it reaches even a dashing hero.
        if (timer<autoPickup-magnetDelay) {
          const fraction = dt/Math.max(dt,timer+dt,.0001);
          target.x += (player.x-target.x)*fraction;
          target.z += (player.z-target.z)*fraction;
        }
        if (timer>autoPickup-.35 || (timer>0 && distance(player,target)>pickupRange)) return;
        const item = drop;
        if (wave+1 === stage.count) {
          drop = null;
          return {item,boss:true};
        }
        wave++;
        spawn();
        return {item,boss:false};
      }
      enemies.forEach(enemy=>{
        if (!enemy.hp) return;
        pursue(enemy,player,dt);
        // A small margin prevents flipping targets between adjacent enemies.
        if (distance(enemy,player)+.18<distance(target,player)) target = enemy;
      });
      if (timer>0) return;
      if (!warning) {
        timer = .63-wave*.045;
        const zones = [{x:player.x,z:player.z,radius:.78+wave*.045}];
        if (wave>=1) zones.push({x:player.x+(player.x>0?-1.86:1.86),z:player.z,radius:.73});
        if (wave>=3) zones.push({x:player.x,z:player.z+(player.z>1.5?-1.9:1.9),radius:.78});
        warning = {id:'scout',zones,windup:timer,flight:.42};
        return {warning};
      }
      if (!flying) {
        flying = true;
        timer = warning.flight;
        return {launch:warning};
      }
      flying = false;
      const hit = inDanger(warning,player) && !player.invulnerable;
      timer = 1.15-wave*.09;
      warning = null;
      return {hit};
    }
  };
}
