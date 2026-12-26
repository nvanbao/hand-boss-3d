import { ARENA } from './playerMovement.js';

// The warning mesh and damage check share the same immutable world coordinates.
// Lock once, before the windup, so moving out of the marked area always works.
const disc = (x,z,radius) => ({ x,z,radius });
const column = x => ({ x, z: 0, width: 1.55, depth: ARENA.radius*2+.4 });
const row = z => ({ x: 0, z, width: ARENA.radius*2+.4, depth: 1.36 });
const patterns = {
  upheaval: {
    name:'Sơn băng', hint:'Lướt ngang khỏi tâm chấn', damage:29, windup:1.64, flight:.32,
    zones:(x,z)=>[disc(x,z,1.58),row(z+(z>1 ? -2.1 : 2.1))]
  },
  glacier: {
    name:'Băng ngục', hint:'Thoát qua góc chéo', damage:30, windup:1.57, flight:.34,
    zones:(x,z)=>[column(x),row(z),column(x+(x>0 ? -2.76 : 2.76))]
  },
  inferno: {
    name:'Hỏa ngục', hint:'Lướt dọc ra khỏi tâm lửa', damage:32, windup:1.53, flight:.31,
    zones:(x,z)=>[disc(x,z,1.47),column(x-2.22),column(x+2.22)]
  },
  tempest: {
    name:'Tam lôi', hint:'Thoát khỏi đường sét theo chiều dọc', damage:32, windup:1.37, flight:.24,
    zones:(x,z)=>[disc(x,z,1.25),disc(x-1.99,z,1.16),disc(x+1.99,z,1.16)]
  },
  eclipse: {
    name:'Nhật thực', hint:'Lướt chéo qua giao điểm', damage:34, windup:1.72, flight:.28,
    zones:(x,z)=>[row(z),column(x),disc(x,z,1.74)]
  },
  bloodmoon: {
    name:'Huyết nguyệt', hint:'Lướt nhanh ra rìa ngoài tâm đỏ', damage:36, windup:1.62, flight:.26,
    zones:(x,z)=>[disc(x,z,1.72),column(x-2.3),column(x+2.3),row(z+(z>1 ? -2.2 : 2.2))]
  },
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
const fury = ['inferno','cross','bolt','meteors','laser','shards','quake'];

const sequences = {
  sand: [['fault','bolt','quake'],['upheaval','fault','meteors','bolt','cross','shards']],
  frost: [['shards','bolt','laser','meteors'],['glacier','shards','meteors','cross','bolt','fault']],
  oni: [normal,fury],
  storm: [['laser','shards','bolt','meteors'],['tempest','cross','laser','shards','meteors','bolt','glacier']],
  void: [['meteors','cross','laser','fault'],['eclipse','meteors','shards','quake','tempest','inferno','laser','bolt']],
  abyss: [['cross','meteors','inferno','bolt'],['bloodmoon','cross','inferno','meteors','tempest','eclipse','laser','bolt']]
};

export function planAttack(index, enraged, target, boss = 'oni') {
  const order = (sequences[boss] || sequences.oni)[enraged ? 1 : 0];
  const id = order[index % order.length];
  const skill = patterns[id];
  const stageScale = boss === 'abyss' ? 1.42 : boss === 'void' ? 1.32 : boss === 'storm' ? 1.2 : boss === 'oni' ? 1.12 : 1.05;
  const rageDamage = enraged ? 1.42 : 1;
  return {
    ...skill,
    id,
    damage: Math.round(skill.damage * stageScale * rageDamage),
    zones: skill.zones(target.x, target.z),
    windup: Math.max(0.68, skill.windup * (enraged ? 0.72 : 0.92)),
    recovery: enraged ? 0.48 : 0.96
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
