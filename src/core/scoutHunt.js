import { inDanger } from './bossPatterns.js';

// Patrols guard successive seals. Keep the next target inside the playable
// floor, with alternating lanes so the player must move to reach it.
const routes = [[2.35,.05],[-2.55,2.5],[2.58,2.35],[-2.2,.06]];
export const reach = 1.95;

export function createScoutHunt() {
  let stage, defeated, hp, elapsed, timer, warning;
  const position = { x:0,z:0 };
  function spawn() {
    elapsed = 0;
    timer = 2.5;
    warning = null;
    hp = 80+10*stage.count;
    [position.x,position.z] = routes[defeated];
  }
  return {
    get position() { return position; },
    get count() { return defeated; },
    get hp() { return hp; },
    start(next) {
      stage = next;
      defeated = 0;
      spawn();
    },
    distance(player) {
      return Math.hypot(position.x-player.x,position.z-player.z);
    },
    hit(amount) {
      hp = Math.max(0,hp-amount);
      if (hp) return 'hit';
      defeated++;
      if (defeated === stage.count) return 'boss';
      spawn();
      return 'next';
    },
    update(dt,player) {
      elapsed += dt;
      timer -= dt;
      const [x,z] = routes[defeated];
      position.x = x+.49*Math.sin(1.8*elapsed);
      position.z = z+.38*Math.sin(2.7*elapsed);
      if (timer>0) return null;
      if (!warning) {
        timer = 1.32;
        warning = {id:'scout',zones:[{x:player.x,z:player.z,radius:.81}]};
        return {warning};
      }
      const hit = inDanger(warning,player) && !player.invulnerable;
      timer = 2.55;
      warning = null;
      return { hit };
    }
  };
}
