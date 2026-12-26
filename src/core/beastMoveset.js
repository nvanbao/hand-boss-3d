/**
 * Distinct transformed combat movesets for Thiên Hồ (Fox) & Thiên Ưng (Hawk):
 * - 3-hit evolving basic combo chains (distinct VFX, motion mode & multiplier per hit)
 * - 3-tier Exclusive Beast Signature Arts castable via Ấn I / II / III during free-combat Beast Form
 * - Transformed Beast Ultimate specs (DOUBLE_OPEN_PALM while in beast form)
 */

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
      name: 'Thái Dương Trảm',
      short: 'THÁI DƯƠNG TRẢM',
      mult: 1.06,
      mode: 'combo0',
      tone: 'gold'
    },
    {
      name: 'Tu La Hỏa Xung',
      short: 'TU LA HỎA XUNG',
      mult: 1.3,
      mode: 'combo1',
      tone: 'gold'
    },
    {
      name: 'Viêm Thần Phá Thiên',
      short: '🔥 VIÊM THẦN PHÁ THIÊN!',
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
    {
      tier: 1,
      name: 'Hồ Ảnh Huyễn Vũ',
      fx: '6 cầu Hồ Hỏa xoáy',
      duration: 1.15,
      mode: 'art1',
      heal: 0,
      extendSec: 0,
      hits: [[0.24, 98], [0.54, 108], [0.88, 128]]
    },
    {
      tier: 2,
      name: 'Cửu Vĩ Phần Thiên',
      fx: 'Phá giáp · Xoáy lửa 9 đuôi',
      duration: 1.9,
      mode: 'art2',
      heal: 12,
      extendSec: 0,
      hits: [[0.28, 95], [0.58, 105], [0.92, 115], [1.26, 125], [1.62, 175]]
    },
    {
      tier: 3,
      name: 'Thái Cổ Cửu Vĩ · Diệt Thế',
      fx: 'Tối thượng +30s Linh Thú',
      duration: 2.45,
      mode: 'art3',
      heal: 25,
      extendSec: 30,
      hits: [[0.3, 125], [0.68, 135], [1.06, 145], [1.44, 155], [1.82, 170], [2.22, 260]]
    }
  ],
  hawk: [
    {
      tier: 1,
      name: 'Lôi Vũ Loạn Tiễn',
      fx: '8 lông sét xuyên phá',
      duration: 1.12,
      mode: 'art1',
      heal: 0,
      extendSec: 0,
      hits: [[0.22, 78], [0.46, 82], [0.7, 86], [0.94, 104]]
    },
    {
      tier: 2,
      name: 'Cuồng Phong Thiên Nộ',
      fx: 'Phá giáp · Lốc sét trời giáng',
      duration: 1.92,
      mode: 'art2',
      heal: 12,
      extendSec: 0,
      hits: [[0.28, 96], [0.6, 108], [0.94, 116], [1.28, 128], [1.64, 182]]
    },
    {
      tier: 3,
      name: 'Lôi Đế Giáng Thế · Vạn Lôi',
      fx: 'Tối thượng +30s Linh Thú',
      duration: 2.48,
      mode: 'art3',
      heal: 25,
      extendSec: 30,
      hits: [[0.3, 128], [0.68, 138], [1.06, 148], [1.44, 158], [1.84, 175], [2.24, 270]]
    }
  ],
  flame: [
    {
      tier: 1,
      name: 'Hỏa Vũ Cuồng Phong',
      fx: '6 cầu dung nham nổ',
      duration: 1.15,
      mode: 'art1',
      heal: 0,
      extendSec: 0,
      hits: [[0.24, 108], [0.54, 118], [0.88, 142]]
    },
    {
      tier: 2,
      name: 'Dung Nham Phần Thiên',
      fx: 'Phá giáp · Cột lửa Thái Dương',
      duration: 1.92,
      mode: 'art2',
      heal: 14,
      extendSec: 0,
      hits: [[0.28, 104], [0.58, 114], [0.92, 124], [1.26, 138], [1.62, 195]]
    },
    {
      tier: 3,
      name: 'Tu La Viêm Thần · Diệt Thế',
      fx: 'Tối thượng +30s Pháp Thân',
      duration: 2.48,
      mode: 'art3',
      heal: 28,
      extendSec: 30,
      hits: [[0.3, 136], [0.68, 146], [1.06, 158], [1.44, 168], [1.84, 186], [2.24, 290]]
    }
  ]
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
    beamBanner: '🔥 THÁI DƯƠNG HỎA LÂN PHÁ!',
    meteorBanner: '☄️ THIÊN HỎA DIỆT THẾ!',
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
