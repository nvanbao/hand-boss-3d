import { armor, ENERGY } from './armorGeometry.js';
import { regalia } from './regalia.js';

const OBSIDIAN = 0x130d19;
const IRON = 0x2c2036;
const CRIMSON = 0x9e1128;
const GOLD = 0xe59826;

/**
 * Dedicated Dragon-Crested Flame Halberd / War-Glaive for Hero #3 (Viêm Hoàng),
 * giving him a completely distinct weapon silhouette from Bạch Hồ's katana and Lôi Ưng's crossbow.
 */
export function createFlameHalberd(hand, material) {
  const halberd = armor(hand, material, g => {
    const { loft, plate, gem } = g;
    const { ring, ribbon } = regalia(g);
    // Long forged obsidian-iron polearm shaft + golden butt-spike counterweight
    loft(OBSIDIAN, [[-.72, .028, .028], [0, .034, .034], [1.28, .038, .038]], 8);
    loft(GOLD, [[-.92, .006, .006], [-.72, .045, .045], [-.62, .032, .032]], 7);
    ring(GOLD, 0, .98, 0, .072, .022, 16);
    gem(ENERGY, 0, 1.18, .052, .048, .082, .032);
    // Towering double-edged crimson-gold spearhead
    plate(IRON, [[-.068, 1.12, .01], [0, 1.98, 0], [.068, 1.12, .01]], [0, 1.48, .07], .038);
    plate(ENERGY, [[-.022, 1.18, .042], [0, 1.92, .018], [.022, 1.18, .042]], [0, 1.5, .08]);
    // Sweeping crescent Dragon-Flame Halberd Axe-Blade curving from the collar!
    plate(CRIMSON, [[.03, 1.54, .01], [.36, 1.38, .02], [.42, 1.06, .02], [.16, .88, .01], [.03, 1.08, .01]], [.22, 1.22, .08], .042);
    plate(ENERGY, [[.24, 1.46, .03], [.44, 1.32, .025], [.48, 1.04, .025], [.26, .88, .025], [.34, 1.16, .035]], [.38, 1.18, .08]);
    // Reverse dragon-hook counter-prong
    ribbon(GOLD, [[-.03, 1.28, .01, .028], [-.18, 1.22, .01, .034], [-.26, 1.02, .01, .004]], ENERGY);
  });
  halberd.name = 'flame-halberd';
  halberd.visible = false;
  return halberd;
}
