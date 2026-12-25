/**
 * Mirror-Match AR Overlay helpers for webcam hand tracking:
 * 1) 5-frame ghost motion trail behind both palms (masks webcam jitter/latency).
 * 2) Translucent 2-hand silhouette ghost showing exactly where to align hands for HORSE / RAM / BIRD.
 * 3) Diegetic low-light / lost-tracking warning on the camera frame edge.
 */
const trails = [[], []];
let missingSince = 0;

export function resetGhostTrails() {
  trails[0].length = 0;
  trails[1].length = 0;
  missingSince = 0;
}

export function drawHandTrail(ctx, landmarksList, w, h, nowMs) {
  const maxAge = 240;
  for (let side = 0; side < 2; side += 1) {
    const lm = landmarksList?.[side];
    const buf = trails[side];
    if (lm?.[9]) {
      buf.push({ x: lm[9].x * w, y: lm[9].y * h, t: nowMs });
      if (buf.length > 7) buf.shift();
    }
    while (buf.length && nowMs - buf[0].t > maxAge) buf.shift();
    if (buf.length < 2) continue;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < buf.length; i += 1) {
      const a = buf[i - 1];
      const b = buf[i];
      const alpha = (i / buf.length) * 0.42;
      ctx.strokeStyle = side === 0 ? `rgba(114, 243, 255, ${alpha})` : `rgba(255, 209, 102, ${alpha})`;
      ctx.lineWidth = Math.max(2, (i / buf.length) * w * 0.018);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draws a clean translucent Mirror-Match silhouette guiding the two hands into
 * the active Naruto seal pose (HORSE / RAM / BIRD).
 */
export function drawSealGhost(ctx, w, h, sign, progress = 0, nowMs = 0) {
  if (!sign) return;
  const cx = w * 0.5;
  const cy = h * 0.48;
  const s = Math.min(w, h) * 0.24;
  const pulse = 0.55 + 0.25 * Math.sin(nowMs * 0.006);
  const color = sign === 'BIRD' ? '#e879f9' : sign === 'RAM' ? '#fbbf24' : '#38bdf8';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Alignment ring fills up with seal progress (0..1)
  ctx.globalAlpha = 0.24 + progress * 0.55;
  ctx.strokeStyle = color;
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.beginPath();
  ctx.arc(0, 0, s * 1.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (progress > 0.02) {
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = Math.max(3, s * 0.065);
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
    ctx.stroke();
  }

  // Draw two translucent target hand poses (Cyan = left, Gold = right)
  ctx.globalAlpha = Math.min(0.85, pulse * 0.65 + progress * 0.4);
  ctx.lineWidth = Math.max(2.5, s * 0.075);

  if (sign === 'HORSE') {
    ctx.strokeStyle = '#72f3ff';
    ctx.beginPath(); ctx.moveTo(-s * 0.58, s * 0.52); ctx.lineTo(-s * 0.34, 0); ctx.lineTo(-s * 0.04, -s * 0.72); ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(s * 0.58, s * 0.52); ctx.lineTo(s * 0.34, 0); ctx.lineTo(s * 0.04, -s * 0.72); ctx.stroke();
  } else if (sign === 'RAM') {
    ctx.strokeStyle = '#72f3ff';
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, s * 0.48); ctx.lineTo(-s * 0.14, -s * 0.76);
    ctx.moveTo(s * 0.12, s * 0.48); ctx.lineTo(s * 0.12, -s * 0.76);
    ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.beginPath(); ctx.roundRect(-s * 0.68, s * 0.08, s * 1.36, s * 0.42, s * 0.18); ctx.stroke();
  } else {
    for (const [dir, col] of [[-1, '#72f3ff'], [1, '#ffd166']]) {
      ctx.strokeStyle = col;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(dir * (s * (0.72 - i * 0.12)), s * 0.56);
        ctx.lineTo(dir * s * 0.05, -s * (0.76 - i * 0.18));
        ctx.stroke();
      }
    }
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, -s * 0.76, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * Diegetic low-light / lost-hands hint when MediaPipe sees no hands for >1.4s.
 */
export function drawLowLightHint(ctx, w, h, handCount, nowMs) {
  if (handCount > 0) {
    missingSince = 0;
    return;
  }
  if (!missingSince) missingSince = nowMs;
  if (nowMs - missingSince < 1400) return;
  const pulse = 0.35 + 0.25 * Math.sin(nowMs * 0.005);
  ctx.save();
  ctx.strokeStyle = `rgba(125, 211, 252, ${pulse})`;
  ctx.lineWidth = Math.max(4, w * 0.012);
  ctx.strokeRect(0, 0, w, h);
  // .camera-overlay is CSS-mirrored (scaleX(-1)); flip horizontally so text reads left-to-right!
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(9, 17, 36, 0.84)';
  const bw = Math.min(w * 0.86, Math.max(w * 0.62, 180));
  const bh = Math.max(24, h * 0.12);
  const bx = (w - bw) * 0.5;
  const by = h * 0.28;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, bh * 0.45);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = Math.max(1.5, w * 0.004);
  ctx.stroke();
  ctx.fillStyle = '#d4f5ff';
  ctx.font = `700 ${Math.round(Math.max(11, Math.min(18, h * 0.055)))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Cần thêm ánh sáng cho tay', w * 0.5, by + bh * 0.52);
  ctx.restore();
}
