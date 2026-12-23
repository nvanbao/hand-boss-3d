/**
 * AR Hand Energy Overlay (phong cách Doctor Strange / Iron Man) vẽ trực tiếp
 * lên 2 bàn tay thật trên canvas webcam (không dùng shadowBlur để giữ 60+ FPS).
 */
function drawLightning(ctx, x1, y1, x2, y2, color, segments = 8) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(Math.hypot(dx, dy), 1);
  const nx = -dy / len;
  const ny = dx / len;
  const jitter = Math.min(26, len * 0.16);

  const pts = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i += 1) {
    const t = i / segments;
    const offset = (Math.random() - 0.5) * 2 * jitter;
    pts.push({
      x: x1 + dx * t + nx * offset,
      y: y1 + dy * t + ny * offset
    });
  }
  pts.push({ x: x2, y: y2 });

  // Outer glow
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  // Bright white core
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function drawMandala(ctx, cx, cy, radius, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  // Vòng ngoài
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Hình vuông kép tạo ấn phép Cyber
  const sq = radius * 0.7;
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);

  // Vòng trong
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawHandEnergyAR(
  canvasEl,
  landmarksList,
  visionState,
  slashState,
  nowMs,
  isClashing = false
) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;
  const w = canvasEl.width;
  const h = canvasEl.height;
  if (!w || !h) return;

  // 1. Vệt kiếm ánh sáng khi vung tay chém gió (Velocity Slash)
  if (slashState && slashState.trail && slashState.trail.length >= 2) {
    const activeTrail = slashState.trail.filter((p) => nowMs - p.t < 240);
    if (activeTrail.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#22d3ee';
      ctx.globalAlpha = slashState.speed >= 6 ? 0.85 : 0.32;
      ctx.lineWidth = slashState.speed >= 6 ? 8 : 3.5;
      ctx.beginPath();
      activeTrail.forEach((p, idx) => {
        const px = p.x * w;
        const py = p.y * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      if (slashState.speed >= 6) {
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Hiệu ứng năng lượng giữa 2 bàn tay thật
  if (!Array.isArray(landmarksList) || landmarksList.length !== 2) return;
  const lmA = landmarksList[0];
  const lmB = landmarksList[1];
  if (!lmA[9] || !lmB[9] || !lmA[8] || !lmB[8]) return;

  const active = visionState?.activeGesture || 'NONE';
  const charge = visionState?.chargeProgress || 0;

  const ax = lmA[9].x * w;
  const ay = lmA[9].y * h;
  const bx = lmB[9].x * w;
  const by = lmB[9].y * h;
  const midX = (ax + bx) * 0.5;
  const midY = (ay + by) * 0.5;
  const gap = Math.hypot(bx - ax, by - ay);
  const spin = nowMs * 0.004;

  if (active === 'DOUBLE_PINCH') {
    // Tia sét chạy giữa 2 đầu ngón trỏ chụm
    drawLightning(ctx, lmA[8].x * w, lmA[8].y * h, lmB[8].x * w, lmB[8].y * h, '#22d3ee', 9);
    ctx.save();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.4;
    for (const pt of [lmA[8], lmB[8]]) {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 10 + Math.sin(nowMs * 0.025) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (active === 'DOUBLE_FIST') {
    // Khiên lục giác vàng ánh sáng giữa 2 nắm đấm
    const shieldR = Math.max(24, Math.min(82, gap * 0.58));
    drawMandala(ctx, midX, midY, shieldR, spin * 0.6, '#fbbf24');
  } else if (active === 'DOUBLE_OPEN_PALM' || charge > 0.05 || isClashing) {
    // Quả cầu Plasma + Ấn phép Doctor Strange phình to theo khoảng cách 2 tay!
    const energy = isClashing ? 1 : Math.max(0.28, charge);
    const orbR = Math.max(18, Math.min(96, gap * 0.42)) * (0.65 + energy * 0.55);

    const grad = ctx.createRadialGradient(midX, midY, 2, midX, midY, orbR * 1.35);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.35, 'rgba(34, 211, 238, 0.85)');
    grad.addColorStop(0.7, 'rgba(232, 121, 249, 0.55)');
    grad.addColorStop(1, 'rgba(232, 121, 249, 0)');

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(midX, midY, orbR * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawMandala(ctx, midX, midY, orbR * 0.95, spin, '#e879f9');
    drawMandala(ctx, midX, midY, orbR * 0.62, -spin * 1.5, '#22d3ee');
    drawLightning(ctx, ax, ay, bx, by, '#e879f9', 8);
  }
}
