// Shared linework for the gallery seals and the boss life bar.
export const heraldry = {
  sand: {
    tint:'#ffcb7c',title:'Trấn thủ hoang mạc',
    mark:'M3 24 9 10l4 6 4-11 5 12 3-6 5 13ZM9 24l7-6 7 6M16 1v2M4 5l3 3m21-3-3 3',
    tip:'Đôi búa giáng xuống theo hai dải ngang. Tiến hoặc lùi khỏi vết nứt.'
  },
  frost: {
    tint:'#87efff',title:'Chúa tể trời băng',
    mark:'M16 2v28M4 9l24 14M4 23 28 9M11 5l5 5 5-5M11 27l5-5 5 5M4 15l6-3-1-6m14 20-1-6 6-3M4 17l6 3-1 6M23 6l-1 6 6 3',
    tip:'Khi Băng Long vỗ cánh, lách giữa các cột băng. Lướt để thoát đóng băng.'
  },
  oni: {
    tint:'#ff9379',title:'Quỷ tướng hỏa thành',
    mark:'M7 12 3 4l10 6 3-5 3 5 10-6-4 8 2 5-5 9-6 4-6-4-5-9ZM9 15l5 3m9-3-5 3m-7 4 2 4 3-4 3 4 2-4',
    tip:'Lướt chéo khỏi đòn thập tự. Khi đọ chưởng, giữ Bao hoặc phím tuyệt chiêu.'
  },
  storm: {
    tint:'#c1b2ff',title:'Hộ pháp thiên lôi',
    mark:'M18 2 7 18h8l-2 12 12-17h-9ZM9 6Q0 10 4 21m19-15q9 4 5 15M9 25l-2-2m16 2 2-2',
    tip:'Né ngang khi tia sét khóa vị trí. Đợi cột điện tắt rồi tiến vào tầm chém.'
  },
  void: {
    tint:'#ffda8b',title:'Đế quân nhật thực',
    mark:'M2 16Q16 0 30 16 16 32 2 16ZM16 10a6 6 0 1 1 0 12 6 6 0 1 1 0-12ZM16 3v3m0 20v3M6 5l3 3m14 16 3 3M6 27l3-3M23 8l3-3M16 14v4',
    tip:'Rời vòng thiên thạch trước, giữ một lần lướt để thoát đòn thập tự kế tiếp.'
  },
  abyss: {
    tint:'#ff4b64',title:'Huyết ngục ma đế',
    mark:'M6 6 12 13 16 4 20 13 26 6 22 18 28 24 16 29 4 24 10 18ZM16 13a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z',
    tip:'Né vòng huyết nguyệt mở rộng rồi lướt chéo thoát khỏi song trảm của Huyết Đế.'
  }
};

export function sealIcon(id) {
  return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+heraldry[id].mark+'"/></svg>';
}
