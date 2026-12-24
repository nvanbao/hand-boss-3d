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
  isClashing = false,
  spatial = null
) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;
  const w = canvasEl.width;
  const h = canvasEl.height;
  if (!w || !h) return;

  if (spatial?.origin) {
    const {origin,move,dash} = spatial;
    ctx.save();
    ctx.translate(origin.x*w,origin.y*h);
    ctx.lineWidth = w*.006;
    ctx.strokeStyle = dash ? '#ffcf65' : '#66f4ff';
    ctx.fillStyle = '#09172d77';
    for (const radius of [.125,.035]) {
      ctx.beginPath();
      ctx.arc(0,0,w*radius,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
    }
    if (move) {
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(-move.x*w*.125,move.z*w*.125);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-move.x*w*.125,move.z*w*.125,w*.02,0,Math.PI*2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }
    ctx.restore();
  }

  // 1. Vệt kiếm ánh sáng khi vung tay chém gió (Velocity Slash)
  if (slashState && slashState.trail && slashState.trail.length >= 2) {
    const activeTrail = slashState.trail.filter((p) => nowMs - p.t < 260);
    if (activeTrail.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#22d3ee';
      ctx.globalAlpha = slashState.speed >= 3.5 ? 0.9 : 0.36;
      ctx.lineWidth = slashState.speed >= 3.5 ? 9 : 4;
      ctx.beginPath();
      activeTrail.forEach((p, idx) => {
        const px = p.x * w;
        const py = p.y * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      if (slashState.speed >= 3.5) {
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.96;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Luôn vẽ lõi năng lượng Iron Man trên mỗi lòng bàn tay phát hiện được
  if (!Array.isArray(landmarksList) || landmarksList.length === 0) return;
  const spin = nowMs * 0.004;
  for (const lm of landmarksList) {
    if (!lm[9]) continue;
    const px = lm[9].x * w;
    const py = lm[9].y * h;
    const pulseR = 11 + Math.sin(nowMs * 0.015) * 3;
    const coreGrad = ctx.createRadialGradient(px, py, 1, px, py, pulseR * 1.9);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    coreGrad.addColorStop(0.45, 'rgba(34, 211, 238, 0.72)');
    coreGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.save();
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(px, py, pulseR * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Hiệu ứng năng lượng bùng nổ giữa 2 bàn tay thật
  if (landmarksList.length !== 2) return;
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

  if (active === 'DOUBLE_PINCH') {
    // Tia sét chạy giữa 2 đầu ngón trỏ chụm
    drawLightning(ctx, lmA[8].x * w, lmA[8].y * h, lmB[8].x * w, lmB[8].y * h, '#22d3ee', 9);
    ctx.save();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.6;
    for (const pt of [lmA[8], lmB[8]]) {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 12 + Math.sin(nowMs * 0.025) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (active === 'DOUBLE_FIST') {
    // Khiên lục giác vàng ánh sáng giữa 2 nắm đấm
    const shieldR = Math.max(28, Math.min(88, gap * 0.6));
    drawMandala(ctx, midX, midY, shieldR, spin * 0.6, '#fbbf24');
    drawLightning(ctx, ax, ay, bx, by, '#fbbf24', 6);
  } else if (active === 'DOUBLE_OPEN_PALM' || charge > 0.05 || isClashing) {
    // Quả cầu Plasma + Ấn phép Doctor Strange phình to theo khoảng cách 2 tay!
    const energy = isClashing ? 1 : Math.max(0.38, charge);
    const orbR = Math.max(22, Math.min(104, gap * 0.44)) * (0.7 + energy * 0.55);

    const grad = ctx.createRadialGradient(midX, midY, 2, midX, midY, orbR * 1.38);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.35, 'rgba(34, 211, 238, 0.85)');
    grad.addColorStop(0.7, 'rgba(232, 121, 249, 0.58)');
    grad.addColorStop(1, 'rgba(232, 121, 249, 0)');

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(midX, midY, orbR * 1.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawMandala(ctx, midX, midY, orbR * 0.95, spin, '#e879f9');
    drawMandala(ctx, midX, midY, orbR * 0.62, -spin * 1.5, '#22d3ee');
    drawLightning(ctx, ax, ay, bx, by, '#e879f9', 8);
  } else {
    // Ngay khi đưa 2 tay vào khung: nối sẵn tia năng lượng liên kết cyan giữa 2 tay
    drawLightning(ctx, ax, ay, bx, by, '#22d3ee', 6);
  }
}
