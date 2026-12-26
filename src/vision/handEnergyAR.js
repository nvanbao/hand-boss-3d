import { joystick } from './palmCenter.js';
import { drawHandTrail, drawSealGhost, drawLowLightHint } from './sealGhostOverlay.js';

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
  spatial = null,
  sealState = null
) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;
  const w = canvasEl.width;
  const h = canvasEl.height;
  if (!w || !h) return;

  if (spatial?.origin || spatial?.palm) {
    const { origin, palm, dash, radii, recenterProgress = 0, recentered = false } = spatial;
    const rx = radii?.x || joystick.x;
    const ry = radii?.y || joystick.y;
    ctx.save();
    ctx.lineWidth = w * 0.005;
    ctx.strokeStyle = !origin || dash || recentered ? '#ffcf65' : '#66f4ff';
    ctx.fillStyle = '#09172d55';
    if (origin) {
      for (const r of [1, joystick.deadZone]) {
        ctx.beginPath();
        ctx.ellipse(origin.x * w, origin.y * h, rx * w * r, ry * h * r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (palm) {
      if (origin) {
        ctx.beginPath();
        ctx.moveTo(origin.x * w, origin.y * h);
        ctx.lineTo(palm.x * w, palm.y * h);
        ctx.stroke();
      }
      // Show golden progress ring around FIST when auto re-locking center under the hand!
      if (recenterProgress > 0.12) {
        ctx.beginPath();
        ctx.lineWidth = w * 0.009;
        ctx.strokeStyle = '#ffcf65';
        ctx.arc(palm.x * w, palm.y * h, w * 0.045, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * recenterProgress);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(palm.x * w, palm.y * h, w * 0.018, 0, Math.PI * 2);
      ctx.fillStyle = recenterProgress > 0.12 ? '#ffcf65' : ctx.strokeStyle;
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

  // 0. Ghost palm trails + low-light diegetic hint + Mirror-Match seal silhouette
  drawHandTrail(ctx, landmarksList, w, h, nowMs);
  drawLowLightHint(ctx, w, h, landmarksList?.length || 0, nowMs);
  if (sealState?.sign && !isClashing) {
    drawSealGhost(ctx, w, h, sealState.sign, sealState.progress || 0, nowMs);
  }

  // Keep combat effects on the attack hand, clear of the steering circle.
  const hand = landmarksList?.[visionState?.attackIndex];
  if (!hand) return;
  const x = hand[9].x*w, y = hand[9].y*h;
  const spin = nowMs*.004;
  const active = visionState.activeGesture;
  if (
    sealState?.active &&
    Array.isArray(landmarksList) &&
    landmarksList.length === 2 &&
    landmarksList[0]?.[9] &&
    landmarksList[1]?.[9]
  ) {
    // Link the two separate hands while a tier is being selected.
    const ax = landmarksList[0][9].x * w;
    const ay = landmarksList[0][9].y * h;
    const bx = landmarksList[1][9].x * w;
    const by = landmarksList[1][9].y * h;
    const midX = (ax + bx) * 0.5;
    const midY = (ay + by) * 0.5;
    const p = Math.max(0.25, sealState.progress || 0);
    const sealR = Math.max(26, Math.min(92, 46 + p * 44));
    const sealColor =
      sealState.tier === 3 ? '#e879f9' :
      sealState.tier === 2 ? '#fbbf24' :
      '#22d3ee';
    drawMandala(ctx, midX, midY, sealR, spin * 2.2, sealColor);
    drawMandala(ctx, midX, midY, sealR * 0.65, -spin * 3.1, '#ffffff');
    drawLightning(ctx, ax, ay, bx, by, sealColor, 10);
  } else if (active === 'DOUBLE_PINCH') {
    drawLightning(ctx,hand[8].x*w,hand[8].y*h,hand[12].x*w,hand[12].y*h,'#ffcf63',6);
  } else if (active === 'DOUBLE_FIST') {
    drawMandala(ctx,x,y,w*.11,spin*.6,'#fbbf24');
  } else if (visionState.chargeProgress > 0 || isClashing) {
    // Continuous Spatial Energy Orb swells between both palms as hands pull apart!
    const both = Array.isArray(landmarksList) && landmarksList.length === 2 && landmarksList[0]?.[9] && landmarksList[1]?.[9];
    const spread = both
      ? Math.min(1, Math.hypot(landmarksList[0][9].x - landmarksList[1][9].x, landmarksList[0][9].y - landmarksList[1][9].y) * 1.4)
      : 0.4;
    const cx = both ? (landmarksList[0][9].x + landmarksList[1][9].x) * 0.5 * w : x;
    const cy = both ? (landmarksList[0][9].y + landmarksList[1][9].y) * 0.5 * h : y;
    const radius = w * (0.055 + 0.08 * (isClashing ? 1 : visionState.chargeProgress * (0.65 + 0.65 * spread)));
    drawMandala(ctx, cx, cy, radius, spin * (1 + spread), '#e879f9');
    drawMandala(ctx, cx, cy, radius * 0.65, -spin * 1.5, '#22d3ee');
    if (both) {
      drawLightning(ctx, landmarksList[0][9].x * w, landmarksList[0][9].y * h, landmarksList[1][9].x * w, landmarksList[1][9].y * h, '#a855f7', 7);
    }
  }
}
