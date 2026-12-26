import { hawkInlay, flameInlay } from './heroInlays.js';
import { armor, ENERGY } from './armorGeometry.js';

function hawk(g) {
  const {loft,plate,pair,gem}=g;
  hawkInlay(g);
  loft(0x271439,[[-.2,.12,.14],[-.1,.23,.2],[.14,.25,.23],[.27,.11,.12]]);
  // Hooked beak, swept cheek feathers and split gold crest.
  plate(0xffb540,[[-.106,.026,.23],[0,.13,.239],[.106,.026,.23],[0,-.235,.33]],[0,-.03,.42],.09);
  pair(()=>{
    plate(0xfabb48,[[0,.09,.235],[.14,.21,.18],[.39,.32,-.25],[.22,.05,.16]], [.17,.18,.26],.06);
    plate(ENERGY,[[.04,.04,.246],[.21,.09,.21],[.13,-.01,.24]],[.12,.04,.27]);
    for (let i=0;i<3;i++) {
      const y = -.09+i*.077;
      plate(0xac6cfc,[[.12,y,.2],[.23,y+.06,.2],[.35,y+.1,-.38],[.22,y-.074,.08]],
        [.27,y,.08],.05);
    }
  });
  gem(ENERGY,0,.24,.196,.055,.17);
}

function flame(g) {
  const {loft,plate,pair,gem}=g;
  flameInlay(g);
  // Sculpted volcanic obsidian war-dragon helm with towering curved crimson-gold horns & glowing slit visor!
  loft(0x140b16,[[-.21,.14,.15],[-.08,.24,.22],[.15,.26,.24],[.29,.12,.13]]);
  plate(0x8f0d26,[[-.12,-.02,.24],[0,.09,.27],[.12,-.02,.24],[0,-.21,.28]],[0,-.06,.34],.08);
  pair(()=>{
    plate(0xe59624,[[.02,.12,.25],[.18,.28,.16],[.38,.58,-.2],[.22,.16,.14]],[.2,.26,.18],.07);
    plate(0xb8162c,[[.12,.04,.23],[.28,.12,.18],[.42,.26,-.28],[.24,-.06,.14]],[.28,.08,.12],.06);
    plate(ENERGY,[[.04,.025,.268],[.21,.075,.23],[.15,-.02,.255]],[.12,.03,.29]);
  });
  gem(ENERGY,0,.24,.21,.05,.15);
}

const helm = {hawk, flame};

// Reuse the articulated skeleton and material. Only build a new head once.
export function createHuntHelms(head,material) {
  const base = head.children[0];
  const masks = new Map();
  return id => {
    material.uniforms.armorStyle.value = id === 'flame' ? 2 : id === 'hawk' ? 1 : 0;
    if (helm[id] && !masks.has(id)) masks.set(id,armor(head,material,helm[id]));
    base.visible = !masks.has(id);
    for (const [key,mask] of masks) mask.visible = key===id;
  };
}
