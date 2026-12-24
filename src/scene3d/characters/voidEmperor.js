import { armor, ENERGY, joint } from './armorGeometry.js';
import { createArmorMaterial } from './armorMaterial.js';
import { approach } from './stance.js';

const obsidian = 0x0d0918, violet = 0x6d28d9, gold = 0xffd166, white = 0xfff8dc;

/**
 * Boss cuối màn 5 — Hư Vô Đế (Celestial Void Sovereign):
 * Thiết kế lại cực kỳ uy nghi với áo giáp hoàng kim–hắc ám, vương miện 3 gai nhật thực,
 * 6 đại cánh pha lê, 2 vòng hào quang xoay ngược chiều và 2 quả cầu Hư Không vệ tinh.
 */
export function createVoidEmperor(parent) {
  const root = joint(parent, 'void-emperor');
  const material = createArmorMaterial(0xffd166);
  const trunk = joint(root, 'void-trunk', 0, 1.62);
  const head = joint(trunk, 'void-crown', 0, 0.68, 0.14);
  const core = joint(trunk, 'void-heart', 0, 0.12, 0.52);

  armor(trunk, material, ({ loft, plate, pair, gem, disc }) => {
    loft(obsidian, [[-0.92, 0.28, 0.24], [-0.36, 0.52, 0.36], [0.22, 0.78, 0.44], [0.58, 0.56, 0.34]], 6);
    for (let i = 0; i < 4; i += 1) {
      const y = -0.82 + i * 0.2;
      loft(i % 2 ? gold : violet, [[y, 0.5 + i * 0.04, 0.3], [y + 0.12, 0.42 + i * 0.04, 0.28]], 8);
    }
    pair(() => {
      plate(violet, [[0.1, 0.46, 0.42], [0.95, 0.62, 0.1], [0.82, 0.02, 0.24], [0.28, -0.34, 0.36]], [0.62, 0.3, 0.46], 0.14);
      plate(gold, [[0.16, 0.54, 0.36], [1.02, 0.82, 0.02], [0.76, 0.36, 0.2]], [0.66, 0.56, 0.28], 0.06);
    });
    disc(gold, 0, 0.12, 0.45, 0.35, 0.05, 12);
    gem(obsidian, 0, 0.12, 0.5, 0.24, 0.26, 0.06);
    gem(ENERGY, 0, 0.12, 0.56, 0.14, 0.17, 0.05);
  });

  armor(head, material, ({ loft, disc, gem, pair, plate }) => {
    loft(obsidian, [[-0.2, 0.24, 0.24], [0.2, 0.32, 0.28], [0.38, 0.22, 0.22]], 6);
    disc(gold, 0, 0.18, -0.1, 0.5, 0.035, 16);
    gem(white, 0, 0.04, 0.31, 0.22, 0.055, 0.05);
    plate(gold, [[-0.08, 0.36, 0.18], [0, 0.96, 0.04], [0.08, 0.36, 0.18]], [0, 0.62, 0.2]);
    pair(() => plate(gold, [[0.12, 0.34, 0.18], [0.56, 0.88, -0.08], [0.3, 0.28, 0.1]], [0.3, 0.56, 0.18]));
  });

  // 6 Đại Cánh Pha Lê Hoàng Kim–Hư Không
  const wings = [];
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const wing = joint(trunk, 'void-wing', side * (0.76 + tier * 0.22), 0.52 - tier * 0.34, -0.34);
      armor(wing, material, ({ plate }) => {
        plate(tier === 0 ? gold : tier === 1 ? violet : obsidian, [
          [0, 0, 0],
          [side * (1.42 - tier * 0.16), 0.58 - tier * 0.18, -0.18],
          [side * (1.02 - tier * 0.14), -0.34, -0.12]
        ], [side * 0.78, 0.12, -0.22], 0.07);
      });
      wings.push({ wing, side, tier });
    }
  }

  // 2 Vòng Nhật Thực xoay ngược chiều
  const outerRing = joint(trunk, 'void-eclipse-outer', 0, 0.42, -0.62);
  armor(outerRing, material, ({ disc, gem }) => {
    disc(gold, 0, 0, 0, 1.38, 0.045, 20);
    disc(obsidian, 0, 0, 0.025, 1.14, 0.04, 20);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      gem(ENERGY, Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0, 0.14, 0.14, 0.08);
    }
  });

  const innerRing = joint(trunk, 'void-eclipse-inner', 0, 0.42, -0.46);
  armor(innerRing, material, ({ disc }) => {
    disc(violet, 0, 0, 0, 0.92, 0.035, 12);
    disc(obsidian, 0, 0, 0.02, 0.76, 0.03, 12);
  });

  // 2 Quả cầu Hư Không vệ tinh quay quanh Boss
  const orbs = [-1, 1].map((side) => {
    const orb = joint(trunk, 'void-orb', side * 1.5, 0.1, 0.3);
    armor(orb, material, ({ gem }) => {
      gem(obsidian, 0, 0, 0, 0.24, 0.24, 0.24);
      gem(ENERGY, 0, 0, 0, 0.15, 0.28, 0.15);
    });
    return { orb, phase: side > 0 ? 0 : Math.PI };
  });

  return {
    root,
    head,
    core,
    material,
    update({ time, dt, windup, rage, strike, fallen, stunned }) {
      const targetY = fallen ? 0.52 : stunned ? 1.24 : 1.66 + Math.sin(time * 2.2) * 0.2;
      trunk.position.y = approach(trunk.position.y, targetY, 7, dt);
      trunk.rotation.x = approach(trunk.rotation.x, fallen ? -1.18 : strike ? 0.26 : -windup * 0.22, 9, dt);
      outerRing.rotation.z -= dt * (0.65 + rage * 1.8 + windup * 2.8);
      innerRing.rotation.z += dt * (1.1 + rage * 2.5 + windup * 3.4);
      for (const { wing, side, tier } of wings) {
        wing.rotation.z = side * (0.1 + rage * 0.34 + windup * 0.24 + Math.sin(time * 2.6 + tier) * 0.09);
      }
      for (const { orb, phase } of orbs) {
        const a = time * (1.4 + rage * 1.5) + phase;
        orb.position.set(Math.cos(a) * 1.65, 0.28 + Math.sin(a * 2) * 0.26, Math.sin(a) * 0.85 + 0.15);
        orb.rotation.y += dt * 3;
      }
      material.uniforms.strength.value = 1.8 + rage * 1.2 + windup * 1.7;
    }
  };
}
