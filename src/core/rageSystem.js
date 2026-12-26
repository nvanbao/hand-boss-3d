export const MAX_RAGE=300;
export const RAGE_PER_TIER=100;

// Hit times are also the animation beats. The last beat is the finisher.
export const arts={
  fox:[
    {name:'Song Trảo',duration:.9,hits:[[.23,86],[.55,104]]},
    {name:'Hồ Hỏa',duration:1.88,hits:[[.36,100],[.81,110],[1.36,190]]},
    {name:'Thiên Hồ',duration:120,hits:[[.85,120],[1.8,120],[2.75,130],[3.7,135],[4.65,140],[5.6,150],[6.6,160],[8,320]]}
  ],
  hawk:[
    {name:'Xuyên Vân',duration:1,hits:[[.42,185]]},
    {name:'Lôi Vũ',duration:2,hits:[[.32,75],[.57,75],[.82,75],[1.07,75],[1.55,110]]},
    {name:'Thiên Ưng',duration:120,hits:[[.8,110],[1.6,110],[2.4,115],[3.2,115],[4,120],[4.8,120],[5.6,125],[6.5,140],[8,310]]}
  ],
  flame:[
    {name:'Viêm Trảm',duration:.96,hits:[[.24,102],[.58,126]]},
    {name:'Hỏa Ngục',duration:1.9,hits:[[.34,112],[.78,124],[1.34,215]]},
    {name:'Viêm Thần',duration:120,hits:[[.82,130],[1.75,130],[2.7,138],[3.65,145],[4.6,152],[5.55,160],[6.55,172],[8,350]]}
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
