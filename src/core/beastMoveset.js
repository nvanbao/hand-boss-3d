/**
 * Distinct transformed combat movesets for Thiên Hồ, Thiên Ưng and Susanoo:
 * - 3-hit evolving basic combo chains (distinct VFX, motion mode & multiplier per hit)
 * - 3-tier Exclusive Beast Signature Arts castable via Ấn I / II / III during free-combat Beast Form
 * - Transformed Beast Ultimate specs (DOUBLE_OPEN_PALM while in beast form)
 */

// Release time of a regular transformed attack, shared by damage and pose.
export const BEAST_RELEASE = {fox:.13,hawk:.12,flame:.21};

export const BEAST_COMBO = {
  fox: [
    {
      name: 'Hồ Trảo Xé Không',
      short: 'HỒ TRẢO',
      mult: 1.0,
      mode: 'combo0',
      tone: 'cyan'
    },
    {
      name: 'Tam Vĩ Quét Nguyệt',
      short: 'TAM VĨ QUÉT NGUYỆT',
      mult: 1.24,
      mode: 'combo1',
      tone: 'gold'
    },
    {
      name: 'Cửu Vĩ Liên Kích',
      short: '✦ CỬU VĨ LIÊN KÍCH!',
      mult: 1.56,
      mode: 'combo2',
      tone: 'magenta',
      finisher: true
    }
  ],
  hawk: [
    {
      name: 'Lôi Vũ Phi Tiêu',
      short: 'LÔI VŨ',
      mult: 1.0,
      mode: 'combo0',
      tone: 'cyan'
    },
    {
      name: 'Phong Lôi Trảm',
      short: 'PHONG LÔI TRẢM',
      mult: 1.24,
      mode: 'combo1',
      tone: 'gold'
    },
    {
      name: 'Thiên Phạt Lôi Mâu',
      short: '⚡ THIÊN PHẠT LÔI MÂU!',
      mult: 1.58,
      mode: 'combo2',
      tone: 'magenta',
      finisher: true
    }
  ],
  flame: [
    {
      name: 'Liệt Tiễn',
      short: 'LIỆT TIỄN',
      mult: 1.06,
      mode: 'combo0',
      tone: 'gold'
    },
    {
      name: 'Tán Tiễn',
      short: 'TÁN TIỄN',
      mult: 1.3,
      mode: 'combo1',
      tone: 'gold'
    },
    {
      name: 'Thiên Tiễn Phá Nhật',
      short: '🔥 THIÊN TIỄN PHÁ NHẬT!',
      mult: 1.66,
      mode: 'combo2',
      tone: 'magenta',
      finisher: true
    }
  ]
};

// Exclusive Beast Arts castable via Ấn I / II / III AFTER the initial awakening intro finishes.
// Tier 3 extends remaining beast form duration by +30s!
export const BEAST_ARTS = {
  fox: [
    { name:'Hồ Ảnh', fx:'Hút 3 HP mỗi đòn', drain:3, duration:1.15,
      hits:[[.24,98],[.54,108],[.88,128]] },
    { name:'Vĩ Hỏa', fx:'Phá giáp · Hút 4 HP/đòn', drain:4, duration:1.9,
      hits:[[.28,95],[.58,105],[.92,115],[1.26,125],[1.62,175]] },
    { name:'Cửu Vĩ', fx:'Hút 5 HP/đòn · +30s', drain:5, duration:2.45,
      hits:[[.3,125],[.68,135],[1.06,145],[1.44,155],[1.82,170],[2.22,260]] }
  ],
  hawk: [
    { name:'Lôi Vũ', fx:'4 đòn · Hoàn 20 nộ', refund:20, duration:1.02,
      hits:[[.22,78],[.43,82],[.64,86],[.85,104]] },
    { name:'Phong Lôi', fx:'Phá giáp · Hoàn 35 nộ', refund:35, duration:1.48,
      hits:[[.22,96],[.45,108],[.68,116],[.91,128],[1.19,182]] },
    { name:'Vạn Lôi', fx:'Hoàn 50 nộ · +30s', refund:50, duration:1.98,
      hits:[[.25,128],[.49,138],[.73,148],[.97,158],[1.21,175],[1.66,270]] }
  ],
  flame: [
    { name:'Song Tiễn', fx:'2 phát · Xuyên giáp', pierce:true, duration:1.1,
      hits:[[.32,154],[.84,214]] },
    { name:'Vũ Tiễn', fx:'Phá giáp · 3 loạt × 5 tên', duration:1.82,
      hits:[[.32,195],[.87,215],[1.48,265]] },
    { name:'Phá Nhật', fx:'3 loạt · Hắc viêm · +30s', duration:2.36,
      hits:[[.4,248],[1,278],[1.98,558]] }
  ]
};
for (const list of Object.values(BEAST_ARTS)) {
  list.forEach((art,i)=>Object.assign(art,{tier:i+1,mode:'art'+(i+1),extendSec:i===2 ? 30 : 0}));
}

// One manual follow-up per transformation. A full rage bar keeps its
// normal III action and leaves the follow-up available after spending.
export const AWAKENING_SKILLS = {
  fox: {
    name:'Nguyệt Săn', fx:'Miễn phí · Vồ 2 lần, hút 16 HP',
    tier:3, mode:'hunt', duration:1.38, drain:8, hits:[[.46,142],[1.05,186]]
  },
  hawk: {
    name:'Lôi Dực', fx:'Miễn phí · Bổ nhào, hoàn 40 nộ',
    tier:3, mode:'dive', duration:1.25, refund:40, hits:[[.46,104],[.89,208]]
  },
  flame: {
    name:'Amaterasu', fx:'Miễn phí · Hắc viêm thiêu đốt',
    tier:3, mode:'blackfire', duration:1.88, burnFrom:1,
    hits:[[.62,205],[.96,52],[1.3,52],[1.64,52]]
  }
};

export const BEAST_ULTIMATE = {
  fox: {
    beamBanner: '🦊 CỬU VĨ NGUYỆT QUANG PHÁ!',
    meteorBanner: '🔥 THIÊN HỒ VẠN HỎA LIÊN TÂM!',
    beamDmg: 340,
    meteorDmg: 450
  },
  hawk: {
    beamBanner: '🦅 THIÊN LÔI PHÁN QUYẾT!',
    meteorBanner: '⚡ VẠN LÔI TRỜI GIÁNG!',
    beamDmg: 350,
    meteorDmg: 465
  },
  flame: {
    beamBanner: '🔥 NHẤT TIỄN XUYÊN VÂN!',
    meteorBanner: '☄️ THIÊN TIỄN TÁNG NHẬT!',
    beamDmg: 375,
    meteorDmg: 495
  }
};

export function getBeastComboStep(beast, chain = 0) {
  const list = BEAST_COMBO[beast];
  if (!list) return null;
  return list[((chain % list.length) + list.length) % list.length];
}

export function getBeastArt(beast, tier) {
  return BEAST_ARTS[beast]?.[tier - 1] || null;
}
