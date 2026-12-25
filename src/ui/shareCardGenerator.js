import { heraldry } from './bossHeraldry.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Generates a 1080x1350 (4:5 Story/TikTok-ready) Holographic Cyber Flex Poster PNG
 * and triggers Web Share API on mobile or instant PNG download on desktop.
 */
export async function exportFlexPoster({
  type = 'VICTORY',
  rank = 'S',
  maxStyle = 'S',
  maxCombo = 0,
  rhythmHits = 0,
  durationSec = 0,
  parries = 0,
  coresEarned = 0,
  heroName = 'Bạch Hồ',
  bossName = 'Băng Long',
  areaName = 'Cầu Băng',
  stageId = 'frost'
} = {}) {
  if (typeof document === 'undefined') return 'unsupported';
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'unsupported';

  const tint = heraldry[stageId]?.tint || '#64faff';
  const isWin = type === 'VICTORY';

  // Deep cyber background + realm aura
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#050816');
  bg.addColorStop(0.5, '#0b1229');
  bg.addColorStop(1, '#120826');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const aura = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.34, 560);
  aura.addColorStop(0, isWin ? `${tint}55` : '#f43f5e44');
  aura.addColorStop(0.55, '#a855f71c');
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Subtle cyber perspective grid
  ctx.strokeStyle = 'rgba(114, 243, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 72) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Diagonal anime speed slashes
  ctx.save();
  ctx.strokeStyle = `${tint}44`;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-60, 210 + i * 190);
    ctx.lineTo(W + 60, 40 + i * 190);
    ctx.stroke();
  }
  ctx.restore();

  // Outer chamfered neon frame
  ctx.save();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 6;
  roundRect(ctx, 42, 42, W - 84, H - 84, 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  roundRect(ctx, 58, 58, W - 116, H - 116, 26);
  ctx.stroke();
  ctx.restore();

  // Top Header Tag
  ctx.fillStyle = tint;
  ctx.font = '800 30px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAND BOSS 3D  //  AI GESTURE BATTLE', W / 2, 128);

  // Status Pill
  roundRect(ctx, W / 2 - 210, 158, 420, 62, 31);
  ctx.fillStyle = isWin ? 'rgba(34, 211, 238, 0.16)' : 'rgba(248, 113, 113, 0.18)';
  ctx.fill();
  ctx.strokeStyle = isWin ? tint : '#fb7185';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.fillText(isWin ? '✦ VICTORY CLEAR ✦' : 'DEFEAT // TRY AGAIN', W / 2, 200);

  // Giant Holographic Rank Ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, 468, 196, 0, Math.PI * 2);
  ctx.strokeStyle = `${tint}66`;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, 468, 174, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.setLineDash([18, 12]);
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  const rankGrad = ctx.createLinearGradient(W / 2 - 120, 320, W / 2 + 120, 610);
  rankGrad.addColorStop(0, '#fef08a');
  rankGrad.addColorStop(0.45, tint);
  rankGrad.addColorStop(1, '#e879f9');
  ctx.fillStyle = rankGrad;
  ctx.font = 'italic 900 260px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.fillText(rank, W / 2, 558);

  // Style Badge Pill under Rank
  roundRect(ctx, W / 2 - 180, 636, 360, 56, 28);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 28px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.fillText(`MAX STYLE · ${maxStyle}`, W / 2, 674);

  // Matchup Line
  ctx.fillStyle = '#eef6ff';
  ctx.font = '900 46px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`${heroName.toUpperCase()}  VS  ${bossName.toUpperCase()}`, W / 2, 772);
  ctx.fillStyle = '#93a7c6';
  ctx.font = '700 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`ĐẤU TRƯỜNG: ${areaName.toUpperCase()}`, W / 2, 818);

  // 2x2 Stats Grid
  const stats = [
    { label: 'THỜI GIAN', val: `${durationSec}s`, color: '#67e8f9' },
    { label: 'MAX COMBO', val: `x${maxCombo}`, color: '#fde047' },
    { label: 'PARRY', val: `${parries}`, color: '#34d399' },
    { label: 'NHỊP CHUẨN', val: `${rhythmHits}`, color: '#f0abfc' }
  ];
  const cardW = 446;
  const cardH = 148;
  stats.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 82 + col * (cardW + 24);
    const y = 868 + row * (cardH + 22);
    roundRect(ctx, x, y, cardW, cardH, 22);
    ctx.fillStyle = 'rgba(10, 17, 36, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.font = '900 56px "Chakra Petch", "Segoe UI", sans-serif';
    ctx.fillText(item.val, x + cardW / 2, y + 76);
    ctx.fillStyle = '#93a7c6';
    ctx.font = '700 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(item.label, x + cardW / 2, y + 120);
  });

  // Footer reward & link
  ctx.fillStyle = '#fde047';
  ctx.font = '800 34px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.fillText(`+${coresEarned} CYBER CORES`, W / 2, 1236);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = '700 24px "Chakra Petch", "Segoe UI", sans-serif';
  ctx.fillText('CHƠI NGAY TẠI · hand-boss-3d.vercel.app', W / 2, 1284);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'failed';
  const filename = `hand-boss-3d-rank-${rank}.png`;

  if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Hand Boss 3D · Rank ${rank}`,
          text: `${heroName} vs ${bossName} — Rank ${rank} · Style ${maxStyle} · ${durationSec}s`,
          files: [file]
        });
        return 'shared';
      }
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
