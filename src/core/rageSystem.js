export const MAX_RAGE=300;
export const RAGE_PER_TIER=100;

// Hit times are also the animation beats. The last beat is the finisher.
export const arts={
  fox:[
    {name:'Song Trảo',duration:.9,hits:[[.23,86],[.55,104]]},
    {name:'Hồ Hỏa',duration:1.88,hits:[[.36,100],[.81,110],[1.36,190]]},
    {name:'Thiên Hồ',duration:4.25,hits:[[.74,140],[1.42,140],[2.13,160],[2.76,160],[3.6,300]]}
  ],
  hawk:[
    {name:'Xuyên Vân',duration:1,hits:[[.42,185]]},
    {name:'Lôi Vũ',duration:2,hits:[[.32,75],[.57,75],[.82,75],[1.07,75],[1.55,110]]},
    {name:'Thiên Ưng',duration:4.25,hits:[[.72,125],[1.16,125],[1.6,125],[2.04,125],[2.48,125],[3.55,290]]}
  ]
};

export function createRageSystem() {
  let rage=0;
  return {
    getValue:()=>rage,
    getTier:()=>Math.floor(rage/RAGE_PER_TIER),
    reset(){ rage=0; },
    add(amount){ rage=Math.min(MAX_RAGE,Math.max(0,rage+amount)); },
    spend(hero,tier) {
      const art=arts[hero]?.[tier-1];
      if (!art || !Number.isInteger(tier) || rage<tier*RAGE_PER_TIER) return null;
      rage-=tier*RAGE_PER_TIER;
      return {...art,hero,tier};
    }
  };
}
