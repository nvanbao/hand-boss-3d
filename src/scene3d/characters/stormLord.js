import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const slate = 0x1e2036, indigo = 0x4338ca, cyan = 0x67e8f9, gold = 0xfde047;

/**
 * Boss màn 4 — Lôi Thần (Storm Lord): vị thần sấm sét bay lơ lửng,
 * vòng hào quang sét sau lưng và cặp thương Lôi Kích xoay hai bên.
 */
export function createStormLord(parent) {
  const root = joint(parent, 'storm-lord');
  const material = createArmorMaterial(0x9d7dff);
  const trunk = joint(root, 'storm-trunk', 0, 1.48);
  const head = joint(trunk, 'storm-helm', 0, 0.56, 0.12);
  const core = joint(trunk, 'storm-core', 0, 0.04, 0.44);

  armor(trunk, material, ({ loft, plate, pair, gem }) => {
    loft(slate, [[-0.58, 0.24, 0.22], [-0.15, 0.48, 0.34], [0.32, 0.62, 0.36], [0.48, 0.46, 0.28]], 6);
    pair(() => {
      plate(indigo, [[0.06, 0.32, 0.36], [0.68, 0.48, 0.12], [0.58, 0.06, 0.22], [0.22, -0.28, 0.3]], [0.46, 0.22, 0.42], 0.12);
      plate(cyan, [[0.24, 0.42, 0.28], [0.76, 0.64, -0.02], [0.62, 0.28, 0.14]], [0.5, 0.44, 0.22]);
    });
    gem(gold, 0, 0.04, 0.44, 0.22, 0.28, 0.06);
    gem(ENERGY, 0, 0.04, 0.51, 0.12, 0.19, 0.05);
  });

  armor(head, material, ({ loft, plate, pair, gem }) => {
    loft(slate, [[-0.18, 0.2, 0.2], [0.16, 0.28, 0.24], [0.32, 0.22, 0.2]], 6);
    gem(ENERGY, 0, 0.04, 0.26, 0.18, 0.055, 0.05);
    pair(() => {
      plate(gold, [[0.08, 0.26, 0.18], [0.38, 0.68, -0.04], [0.22, 0.24, 0.12]], [0.22, 0.42, 0.18]);
    });
  });

  // Cặp thương Lôi Kích nổi hai bên
  const spears = [-1, 1].map((side) => {
    const holder = joint(trunk, 'thunder-spear', side * 1.12, 0.22, 0.1);
    armor(holder, material, ({ loft, gem }) => {
      loft(slate, [[-0.95, 0.035, 0.035], [0.55, 0.045, 0.045]], 6);
      loft(cyan, [[0.55, 0.09, 0.09], [1.18, 0.01, 0.01]], 4);
      gem(ENERGY, 0, 0.35, 0, 0.13, 0.22, 0.06);
    });
    return { holder, side };
  });

  // Vòng trống sấm (Taiko lightning halo) sau lưng
  const halo = joint(trunk, 'storm-halo', 0, 0.34, -0.42);
  armor(halo, material, ({ disc, gem }) => {
    disc(indigo, 0, 0, 0, 0.92, 0.04, 12);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      gem(ENERGY, Math.cos(a) * 0.94, Math.sin(a) * 0.94, 0, 0.12, 0.18, 0.08);
    }
  });

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned }) {
      const targetY = fallen ? 0.45 : stunned ? 1.18 : 1.5 + Math.sin(time * 2.8) * 0.14;
      trunk.position.y = approach(trunk.position.y, targetY, 8, dt);
      trunk.rotation.x = approach(trunk.rotation.x, fallen ? -1.15 : strike ? 0.26 : -windup * 0.18, 10, dt);
      halo.rotation.z += dt * (1.2 + rage * 2.2 + windup * 3.5);
      for (const { holder, side } of spears) {
        holder.position.y = 0.24 + Math.sin(time * 3.2 + side) * 0.16 + windup * 0.28;
        holder.rotation.x = approach(holder.rotation.x, strike ? 1.45 : -0.35 - windup * 0.6, 12, dt);
        holder.rotation.z = side * (0.28 + rage * 0.2);
      }
      material.uniforms.uStrength.value = 1.6 + rage * 0.8 + windup * 1.4;
    }
  };
}
