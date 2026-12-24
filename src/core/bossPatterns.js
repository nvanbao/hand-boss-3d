import { ARENA } from './playerMovement.js';

// The warning mesh and damage check share the same immutable world coordinates.
// Lock once, before the windup, so moving out of the marked area always works.
const disc = (x,z,radius) => ({ x,z,radius });
const column = x => ({ x, z: 0, width: 1.55, depth: ARENA.radius*2+.4 });
const row = z => ({ x: 0, z, width: ARENA.radius*2+.4, depth: 1.36 });
const patterns = {
  fault: {
    name: 'Nứt địa tầng', hint: 'Tiến hoặc lùi qua khe đá', damage: 16, windup: 1.46, flight: .35,
    zones: (x,z) => [row(z),row(z>1.4 ? z-2.46 : z+2.46)]
  },
  shards: {
    name: 'Nanh băng', hint: 'Lách giữa các cột', damage: 23, windup: 1.24, flight: .24,
    zones: x => [column(x),column(x-2.9),column(x+2.9)]
  },
  bolt: {
    name: 'Pháo plasma', hint: 'Chém đạn hoặc đỡ', damage: 20, windup: 1.15, flight: .42, parry: true,
    zones: (x,z) => [disc(x,z,.93)]
  },
  laser: {
    name: 'Tia hủy diệt', hint: 'Né ngang', damage: 24, windup: 1.18, flight: .22,
    zones: x => [column(x)]
  },
  meteors: {
    name: 'Mưa thiên thạch', hint: 'Rời các vòng tròn', damage: 26, windup: 1.48, flight: .34,
    zones: (x,z) => [
      disc(x,z,1.13),
      disc(Math.max(-ARENA.radius,x-2.28), Math.min(ARENA.radius,z+.94),.94),
      disc(Math.min(ARENA.radius,x+2.28), Math.max(ARENA.bossFront,z-.94),.94)
    ]
  },
  quake: {
    name: 'Địa chấn', hint: 'Tiến hoặc lùi', damage: 22, windup: 1.22, flight: .23,
    zones: (x,z) => [row(z)]
  },
  cross: {
    name: 'Thập tự diệt', hint: 'Lướt chéo', damage: 31, windup: 1.55, flight: .25,
    zones: (x,z) => [column(x),row(z)]
  }
};
const normal = ['bolt','laser','meteors','quake'];
const fury = ['cross','bolt','meteors','laser','cross','quake'];

const sequences = {
  sand: [['fault','bolt','quake'],['fault','meteors','bolt','fault']],
  frost: [['shards','bolt','laser','meteors'],['shards','meteors','cross','bolt']],
  oni: [normal,fury]
};

export function planAttack(index, enraged, target, boss = 'oni') {
  const order = sequences[boss][enraged ? 1 : 0];
  const id = order[index % order.length];
  const skill = patterns[id];
  return {
    ...skill, id, zones: skill.zones(target.x,target.z),
    windup: skill.windup * (enraged ? .85 : 1),
    recovery: enraged ? .76 : 1.18
  };
}

export function inDanger(attack, position) {
  return attack.zones.some(zone => {
    const dx = Math.abs(position.x-zone.x);
    const dz = Math.abs(position.z-zone.z);
    return zone.radius
      ? dx*dx + dz*dz <= zone.radius*zone.radius
      : dx <= zone.width/2 && dz <= zone.depth/2;
  });
}
