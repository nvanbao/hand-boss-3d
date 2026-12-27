import { armor, ENERGY } from './armorGeometry.js';
import { regalia } from './regalia.js';
import { sunForge } from './sunForge.js';

const OBSIDIAN = 0x130d19;
const IRON = 0x33273d;
const CRIMSON = 0xa8132a;
const GOLD = 0xe8a436;

/**
 * Sleek Royal Dragon-Crested Guandao / Flame Halberd for Hero #3 (Viêm Hoàng).
 * Clean flowing glaive silhouette angled proudly upward (zero chunky floating axe block!).
 */
export function createFlameHalberd(hand, material) {
  const halberd = armor(hand, sunForge(material.uniforms), g => {
    const { loft, plate, gem } = g;
    const { ring, ribbon } = regalia(g);
    // Long slim forged obsidian-iron polearm shaft + golden butt-spike
    loft(OBSIDIAN, [[-.68, .024, .024], [0, .03, .03], [1.14, .034, .034]], 8);
    loft(GOLD, [[-.88, .005, .005], [-.68, .04, .04], [-.58, .028, .028]], 7);
    // Crimson dragon-collar tassel rings below blade socket
    ring(GOLD, 0, .92, 0, .058, .016, 14);
    ring(GOLD, 0, 1.06, 0, .064, .018, 14);
    ribbon(CRIMSON, [[0, .9, .04, .026], [.08, .72, .05, .042], [.12, .52, .04, .018], [.1, .4, .02, .003]], GOLD);
    gem(ENERGY, 0, 1.12, .046, .04, .07, .026);
    for (let i=0;i<5;i++) {
      const y=.3+i*.105;
      loft(GOLD,[[y,.034,.034],[y+.018,.034,.034]],8);
    }
    g.pair(() => ribbon(GOLD,[[0,1.02,.04,.024],[.09,1.14,.06,.038],
      [.135,1.26,.042,.012],[.11,1.35,.04,.002]],ENERGY));
    // Swept sleek curved Guandao glaive blade tapering gracefully upward!
    ribbon(IRON, [[0, 1.1, 0, .06], [.08, 1.46, 0, .138], [.1, 1.78, 0, .115], [.02, 2.08, 0, .004]], GOLD);
    ribbon(CRIMSON, [[.04, 1.16, .018, .026], [.12, 1.48, .018, .048], [.13, 1.78, .016, .038], [.03, 2.04, .01, .002]], ENERGY);
    // Sharp dragon-horn counter-quill on spine
    ribbon(GOLD, [[-.02, 1.18, 0, .026], [-.14, 1.28, 0, .028], [-.22, 1.42, 0, .003]], ENERGY);
  });
  halberd.name = 'flame-halberd';
  halberd.visible = false;
  return halberd;
}
