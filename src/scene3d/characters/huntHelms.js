import { armor, ENERGY } from './armorGeometry.js';

function hawk({loft,plate,pair,gem}) {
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

function stone({loft,plate,pair,disc}) {
  loft(0x71412a,[[-.22,.25,.19],[.17,.31,.27],[.25,.29,.23]],6);
  disc(0x291420,0,.034,.29,.191,.03);
  disc(0xe88427,0,.034,.33,.133,.02);
  disc(ENERGY,0,.034,.36,.088,.04);
  pair(()=>{
    plate(0xc78c42,[[.09,-.26,.2],[.24,-.15,.32],[.41,.07,.21],[.27,.56,-.12],[.16,.12,.25]],
      [.31,.01,.31],.2);
  });
  loft(0xffb540,[[.22,.17,.13],[.3,.11,.14],[.47,.09,.11]],5);
}

function serpent({loft,plate,pair,gem}) {
  loft(0x1c426e,[[-.22,.14,.24,.12],[.03,.2,.27],[.24,.18,.18]]);
  pair(()=>{
    plate(0x54c9f4,[[.08,.16,.14],[.42,.42,-.23],[.54,.19,-.12],[.36,-.31,-.14],[.12,-.04,.14]],
      [.32,.09,.08],.1);
    plate(ENERGY,[[.05,.006,.28],[.19,.106,.186],[.141,.02,.24]], [.11,.04,.29]);
    plate(0xd8fcff,[[.05,-.104,.34],[.14,-.09,.32],[.11,-.35,.39]],[.1,-.14,.37],.06);
  });
  gem(ENERGY,0,.21,.2,.054,.19);
}

const helm = {hawk, sand:stone, frost:serpent};

// Reuse the articulated skeleton and material. Only build a new head once.
export function createHuntHelms(head,material) {
  const base = head.children[0];
  const masks = new Map();
  return id => {
    material.uniforms.armorStyle.value = ({hawk:1,sand:2,frost:3})[id] || 0;
    if (helm[id] && !masks.has(id)) masks.set(id,armor(head,material,helm[id]));
    base.visible = !masks.has(id);
    for (const [key,mask] of masks) mask.visible = key===id;
  };
}
