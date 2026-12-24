import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const obsidian = 0x110e1b, violet = 0x5b21b6, gold = 0xffd166, white = 0xfff8dc;

/**
 * Boss cuối màn 5 — Hư Vô Đế (Void Emperor): thực thể hoàng kim–hư không khổng lồ,
 * mũ nhật thực và 4 đại cánh hình học xoay quanh.
 */
export function createVoidEmperor(parent) {
  const root = joint(parent, 'void-emperor');
  const material = createArmorMaterial(0xffd166);
  const trunk = joint(root, 'void-trunk', 0, 1.56);
  const head = joint(trunk, 'void-crown', 0, 0.62, 0.14);
  const core = joint(trunk, 'void-heart', 0, 0.08, 0.48);

  armor(trunk, material, ({ loft, plate, pair, gem, disc }) => {
    loft(obsidian, [[-0.68, 0.26, 0.24], [-0.14, 0.56, 0.36], [0.36, 0.72, 0.42], [0.54, 0.5, 0.3]], 6);
    pair(() => {
      plate(violet, [[0.08, 0.38, 0.42], [0.82, 0.52, 0.12], [0.7, -0.02, 0.24], [0.24, -0.34, 0.34]], [0.54, 0.26, 0.44], 0.14);
      plate(gold, [[0.14, 0.44, 0.38], [0.86, 0.68, 0.04], [0.68, 0.32, 0.22]], [0.58, 0.48, 0.26]);
    });
    disc(gold, 0, 0.08, 0.42, 0.3, 0.045, 12);
    gem(obsidian, 0, 0.08, 0.46, 0.22, 0.22, 0.06);
    gem(ENERGY, 0, 0.08, 0.52, 0.13, 0.13, 0.05);
  });

  armor(head, material, ({ loft, disc, gem, pair, plate }) => {
    loft(obsidian, [[-0.18, 0.22, 0.22], [0.2, 0.3, 0.26], [0.36, 0.2, 0.2]], 6);
    disc(gold, 0, 0.16, -0.08, 0.44, 0.035, 16);
    gem(white, 0, 0.04, 0.29, 0.2, 0.05, 0.05);
    pair(() => plate(gold, [[0.12, 0.32, 0.16], [0.46, 0.78, -0.08], [0.26, 0.28, 0.08]], [0.26, 0.5, 0.14]));
  });

  // 4 cánh hình học Hoàng Kim–Hư Không
  const wings = [];
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 2; tier += 1) {
      const wing = joint(trunk, 'void-wing', side * (0.72 + tier * 0.24), 0.36 - tier * 0.36, -0.32);
      armor(wing, material, ({ plate }) => {
        plate(tier === 0 ? gold : violet, [
          [0, 0, 0],
          [side * 1.15, 0.46 - tier * 0.16, -0.18],
          [side * 0.85, -0.34, -0.1]
        ], [side * 0.68, 0.04, -0.22], 0.06);
      });
      wings.push({ wing, side, tier });
    }
  }

  // Vòng Nhật Thực xoay chậm phía sau
  const eclipse = joint(trunk, 'void-eclipse', 0, 0.38, -0.58);
  armor(eclipse, material, ({ disc, gem }) => {
    disc(gold, 0, 0, 0, 1.22, 0.04, 18);
    disc(obsidian, 0, 0, 0.03, 0.98, 0.04, 18);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      gem(ENERGY, Math.cos(a) * 1.26, Math.sin(a) * 1.26, 0, 0.14, 0.14, 0.1);
    }
  });

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned }) {
      const targetY = fallen ? 0.52 : stunned ? 1.24 : 1.6 + Math.sin(time * 2.2) * 0.18;
      trunk.position.y = approach(trunk.position.y, targetY, 7, dt);
      trunk.rotation.x = approach(trunk.rotation.x, fallen ? -1.18 : strike ? 0.24 : -windup * 0.2, 9, dt);
      eclipse.rotation.z -= dt * (0.55 + rage * 1.4 + windup * 2.5);
      for (const { wing, side, tier } of wings) {
        wing.rotation.z = side * (0.12 + rage * 0.28 + windup * 0.22 + Math.sin(time * 2.6 + tier) * 0.08);
      }
      material.uniforms.uStrength.value = 1.7 + rage * 0.9 + windup * 1.5;
    }
  };
}
