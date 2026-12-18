// Shared drawing: market-felt background, panels, bars, chips, buttons.
import { fitText, SANS, SERIF } from './text.js';
import { makeRng } from './rng.js';

export const W = 1280, H = 720;
export const INK = '#241a10', CREAM = '#fff7e0', GOLD = '#e8a812', RED = '#b91c1c', TEAL = '#0f766e';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Rich market felt: awning stripes, ledger ruling, halftone dots, coin flecks.
export function drawBackground(ctx, tint = '#14532d') {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, tint); grad.addColorStop(0.55, '#166534'); grad.addColorStop(1, '#052e16');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // awning stripes across the top
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = i % 2 ? '#b91c1c' : '#fff7e0';
    ctx.beginPath();
    ctx.moveTo(i * 40, 0); ctx.lineTo(i * 40 + 40, 0); ctx.lineTo(i * 40 + 20, 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 26, W, 4);
  // ledger ruling + halftone dots
  ctx.strokeStyle = 'rgba(255,247,224,0.07)'; ctx.lineWidth = 1;
  for (let y = 60; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = 24; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, H); ctx.stroke(); }
  const rng = makeRng(99);
  for (let i = 0; i < 2600; i++) {
    const x = rng() * W, y = 32 + rng() * (H - 32), r = 0.8 + rng() * 2.2;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,230,160,0.13)' : 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // scattered coins with rims
  for (let i = 0; i < 46; i++) {
    const x = rng() * W, y = 40 + rng() * (H - 60), r = 5 + rng() * 9;
    ctx.fillStyle = 'rgba(232,168,18,0.20)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,120,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r - 2, 0, 7); ctx.stroke();
  }
  const vig = ctx.createRadialGradient(640, 340, 300, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

export function panel(ctx, x, y, w, h, fill = '#fff7e0', edge = '#92400e', r = 14) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, r); ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(6, r - 4));
  ctx.strokeStyle = 'rgba(146,64,14,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}

export function chip(ctx, x, y, w, h, text, fill, color = '#fff7e0', size = 17) {
  roundRect(ctx, x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  fitText(ctx, text, x + w / 2, y + h / 2 + 1, w - 18, size, { align: 'center', color, family: SANS, weight: 900 });
}

export function lifeBar(ctx, x, y, w, h, life, max, label) {
  roundRect(ctx, x, y, w, h, h / 2); ctx.fillStyle = '#292524'; ctx.fill();
  const frac = Math.max(0, Math.min(1, life / max));
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, frac > 0.34 ? '#22c55e' : '#ef4444');
  grad.addColorStop(1, frac > 0.34 ? '#a3e635' : '#f97316');
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * frac), h - 4, (h - 4) / 2); ctx.fillStyle = grad; ctx.fill(); }
  ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, h / 2); ctx.stroke();
  fitText(ctx, label, x + w / 2 + 1, y + h / 2 + 2, w - 14, Math.min(19, h - 3),
    { align: 'center', color: 'rgba(0,0,0,0.65)', family: SANS, weight: 900 });
  fitText(ctx, label, x + w / 2, y + h / 2 + 1, w - 14, Math.min(19, h - 3),
    { align: 'center', color: '#ffffff', family: SANS, weight: 900 });
}

export function button(ctx, state, id, x, y, w, h, label, fill = '#b91c1c', size = 22) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 14); ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3; ctx.stroke();
  fitText(ctx, label, x + w / 2, y + h / 2 + 1, w - 20, size, { align: 'center', color: '#fff7e0', family: SANS, weight: 900 });
  state.buttons.push({ id, x, y, w, h });
}

export function headerBar(ctx, state, rightText) {
  ctx.fillStyle = 'rgba(12,10,9,0.82)'; ctx.fillRect(0, 30, W, 52);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 82, W, 3);
  fitText(ctx, 'LOW LEDGER', 24, 57, 300, 36, { color: GOLD, family: SERIF, weight: 900 });
  chip(ctx, 300, 40, 470, 34, 'LOWEST TOTAL WINS · EVERY POINT UNDER ATTACKS', '#7f1d1d', '#fff7e0', 16);
  fitText(ctx, rightText, 1256, 57, 460, 21, { align: 'right', color: CREAM, family: SANS, weight: 900 });
}

export function pips(ctx, x, y, filled, total, color, r = 8, gap = 22) {
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(x + i * gap, y, r, 0, 7);
    ctx.fillStyle = i < filled ? color : 'rgba(255,247,224,0.25)'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

export function footerLine(ctx, text) {
  ctx.fillStyle = 'rgba(12,10,9,0.85)'; ctx.fillRect(0, 692, 1280, 28);
  fitText(ctx, text, 640, 707, 1240, 16, { align: 'center', color: CREAM, family: SANS, weight: 700 });
}
