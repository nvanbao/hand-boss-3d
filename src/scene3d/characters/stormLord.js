import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const obsidian = 0x13162b, royal = 0x3730a3, steel = 0x64748b, cyan = 0x38bdf8, gold = 0xfbbf24;

/**
 * Boss màn 4 — Lôi Thần (Raijin Shogun):
 * Thiết kế lại hầm hố theo phong cách Shogun Sấm Sét với mũ Kabuto sừng vàng,
 * giáp vai tầng, 8 trống sấm Taiko nối sét sau lưng và cặp kích sét chẻ nhánh.
 */
export function createStormLord(parent) {
  const root = joint(parent, 'storm-lord');
  const material = createArmorMaterial(0x67e8f9);
  const trunk = joint(root, 'storm-trunk', 0, 1.5);
  const head = joint(trunk, 'storm-kabuto', 0, 0.62, 0.14);
  const core = joint(trunk, 'storm-core', 0, 0.08, 0.5);

  // Thân giáp Samurai tầng + khố giáp dài
  armor(trunk, material, ({ loft, plate, pair, gem, disc }) => {
    loft(obsidian, [[-0.78, 0.24, 0.22], [-0.28, 0.44, 0.34], [0.22, 0.68, 0.42], [0.54, 0.58, 0.34]], 6);
    for (let i = 0; i < 3; i += 1) {
      const y = -0.72 + i * 0.17;
      loft(i === 2 ? gold : royal, [[y, 0.48 + i * 0.05, 0.32], [y + 0.12, 0.42 + i * 0.05, 0.28]], 8);
    }
    pair(() => {
      // Giáp vai Shogun kép lớn
      plate(royal, [[0.14, 0.46, 0.42], [0.92, 0.64, 0.08], [0.84, 0.12, 0.18], [0.34, -0.18, 0.36]], [0.58, 0.34, 0.48], 0.14);
      plate(gold, [[0.2, 0.56, 0.36], [0.98, 0.78, -0.02], [0.86, 0.44, 0.14]], [0.64, 0.58, 0.28], 0.06);
      plate(obsidian, [[0.28, 0.28, 0.44], [0.72, 0.32, 0.28], [0.6, -0.14, 0.36]], [0.56, 0.1, 0.46]);
    });
    disc(gold, 0, 0.08, 0.44, 0.32, 0.04, 8);
    gem(obsidian, 0, 0.08, 0.49, 0.22, 0.24, 0.05);
    gem(ENERGY, 0, 0.08, 0.54, 0.13, 0.19, 0.05);
  });

  // Mũ Kabuto sừng lưỡi liềm vàng
  armor(head, material, ({ loft, plate, pair, gem }) => {
    loft(obsidian, [[-0.22, 0.24, 0.24], [0.14, 0.32, 0.28], [0.34, 0.24, 0.24]], 6);
    gem(ENERGY, 0, 0.04, 0.3, 0.22, 0.06, 0.05);
    gem(gold, 0, 0.26, 0.26, 0.08, 0.16, 0.05);
    pair(() => {
      plate(obsidian, [[0.14, 0.18, 0.22], [0.46, 0.12, -0.04], [0.34, -0.22, 0.06]], [0.3, 0.04, 0.2]);
      plate(gold, [[0.06, 0.24, 0.24], [0.58, 0.86, -0.08], [0.34, 0.42, 0.08]], [0.32, 0.52, 0.22], 0.05);
    });
  });

  // 2 tay giáp cầm cặp Kích Sấm chẻ nhánh
  const spears = [-1, 1].map((side) => {
    const holder = joint(trunk, 'raijin-halberd', side * 1.18, 0.22, 0.16);
    armor(holder, material, ({ loft, plate, gem }) => {
      loft(steel, [[-1.15, 0.04, 0.04], [0.68, 0.05, 0.05]], 6);
      loft(gold, [[0.52, 0.12, 0.12], [0.7, 0.1, 0.1]], 6);
      loft(cyan, [[0.68, 0.11, 0.11], [1.42, 0.01, 0.01]], 4);
      plate(ENERGY, [[0, 0.62, 0], [0.38, 1.05, 0], [0.12, 0.72, 0.04]], [0.18, 0.82, 0.06]);
      plate(ENERGY, [[0, 0.62, 0], [-0.38, 1.05, 0], [-0.12, 0.72, 0.04]], [-0.18, 0.82, 0.06]);
      gem(ENERGY, 0, 0.35, 0.06, 0.13, 0.22, 0.05);
    });
    return { holder, side };
  });

  // Vòng 8 Trống Sấm Taiko sau lưng (Raijin Drums)
  const halo = joint(trunk, 'raijin-drums', 0, 0.42, -0.52);
  armor(halo, material, ({ disc, gem }) => {
    disc(royal, 0, 0, 0, 1.12, 0.04, 16);
    disc(obsidian, 0, 0, 0.02, 0.96, 0.04, 16);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const dx = Math.cos(a) * 1.18;
      const dy = Math.sin(a) * 1.18;
      disc(gold, dx, dy, 0.02, 0.21, 0.09, 10);
      gem(ENERGY, dx, dy, 0.08, 0.1, 0.1, 0.06);
    }
  });

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned }) {
      const targetY = fallen ? 0.46 : stunned ? 1.16 : 1.54 + Math.sin(time * 2.8) * 0.16;
      trunk.position.y = approach(trunk.position.y, targetY, 8, dt);
      trunk.rotation.x = approach(trunk.rotation.x, fallen ? -1.18 : strike ? 0.28 : -windup * 0.18, 10, dt);
      halo.rotation.z += dt * (1.1 + rage * 2.8 + windup * 4.2);
      for (const { holder, side } of spears) {
        holder.position.y = 0.26 + Math.sin(time * 3.4 + side) * 0.18 + windup * 0.3;
        holder.rotation.x = approach(holder.rotation.x, strike ? 1.52 : -0.35 - windup * 0.65, 13, dt);
        holder.rotation.z = side * (0.28 + rage * 0.22);
      }
      material.uniforms.strength.value = 1.7 + rage * 1.1 + windup * 1.6;
    }
  };
}
