// Card faces: huge rank numeral, suit shape (colour + shape), name, ink cost.
import { suitById } from './suits.js';
import { trickById, inkCost } from './cards.js';
import { fitText, SANS, SERIF } from './text.js';
import { roundRect } from './draw-panels.js';

// Draw one suit glyph centred at (x,y) with radius r.
export function suitGlyph(ctx, shape, x, y, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (shape === 'coin') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, 7); ctx.fill();
  } else if (shape === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.75);
    ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.5, x, y - r);
    ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.5, x + r, y + r * 0.75);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + r * 0.95, r * 0.28, 0, 7); ctx.fill();
    ctx.fillRect(x - r * 1.08, y + r * 0.68, r * 2.16, r * 0.22);
  } else if (shape === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 1.05, y - r * 0.1, x, y + r);
    ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.1, x, y - r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x, y + r * 0.85); ctx.stroke();
  } else if (shape === 'wave') {
    ctx.lineWidth = r * 0.42; ctx.lineCap = 'round';
    for (const dy of [-0.45, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * dy);
      ctx.quadraticCurveTo(x - r * 0.5, y + r * (dy - 0.65), x, y + r * dy);
      ctx.quadraticCurveTo(x + r * 0.5, y + r * (dy + 0.65), x + r, y + r * dy);
      ctx.stroke();
    }
  } else if (shape === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (shape === 'key') {
    ctx.lineWidth = r * 0.34;
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.55, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + r * 0.95, y + r * 0.95);
    ctx.moveTo(x + r * 0.55, y + r * 0.55); ctx.lineTo(x + r * 0.95, y + r * 0.35);
    ctx.moveTo(x + r * 0.8, y + r * 0.8); ctx.lineTo(x + r * 1.1, y + r * 0.62);
    ctx.stroke();
  } else if (shape === 'feather') {
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.quadraticCurveTo(x - r, y - r * 0.2, x + r * 0.4, y - r);
    ctx.quadraticCurveTo(x + r * 0.9, y - r * 0.1, x, y + r);
    ctx.fill();
  } else if (shape === 'anchor') {
    ctx.lineWidth = r * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - r * 0.7, r * 0.3, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.4); ctx.lineTo(x, y + r * 0.8);
    ctx.moveTo(x - r * 0.6, y - r * 0.1); ctx.lineTo(x + r * 0.6, y - r * 0.1);
    ctx.moveTo(x - r * 0.9, y + r * 0.25);
    ctx.quadraticCurveTo(x - r * 0.85, y + r, x, y + r);
    ctx.quadraticCurveTo(x + r * 0.85, y + r, x + r * 0.9, y + r * 0.25);
    ctx.stroke();
  } else if (shape === 'swap') {
    ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r * 0.45); ctx.lineTo(x + r * 0.7, y - r * 0.45);
    ctx.moveTo(x + r * 0.35, y - r * 0.85); ctx.lineTo(x + r * 0.8, y - r * 0.45); ctx.lineTo(x + r * 0.35, y - r * 0.05);
    ctx.moveTo(x + r, y + r * 0.5); ctx.lineTo(x - r * 0.7, y + r * 0.5);
    ctx.moveTo(x - r * 0.35, y + r * 0.1); ctx.lineTo(x - r * 0.8, y + r * 0.5); ctx.lineTo(x - r * 0.35, y + r * 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

const TRICK_GLYPH = { feather: 'feather', toll: 'bell', anchor: 'anchor', swap: 'swap' };

// One card face. opts: selected (raised ring + tick), dim.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const trick = card.kind === 'trick';
  const suit = trick ? null : suitById(card.suit);
  const fam = trick ? trickById(card.family) : null;
  const color = trick ? fam.color : suit.color;
  const dark = trick ? fam.color : suit.dark;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = opts.selected ? 18 : 8; ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 14);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fffdf4'); grad.addColorStop(0.75, trick ? fam.paper : suit.paper);
  grad.addColorStop(1, '#f5e6c4');
  ctx.fillStyle = grad; ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = opts.selected ? '#facc15' : dark;
  ctx.lineWidth = opts.selected ? 6 : 3; ctx.stroke();
  // patterned inner border
  ctx.save();
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 10); ctx.clip();
  ctx.fillStyle = color + '22'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color + '30';
  for (let px = x + 10; px < x + w - 6; px += 16)
    for (let py = y + 10; py < y + h - 6; py += 16) {
      ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 7); ctx.fill();
    }
  ctx.restore();
  if (trick) {
    suitGlyph(ctx, TRICK_GLYPH[card.family], x + w / 2, y + h * 0.34, Math.min(w, h) * 0.24, color);
    fitText(ctx, fam.glyph, x + w / 2, y + h * 0.62, w - 16, Math.min(30, w * 0.21),
      { align: 'center', color: dark, family: SANS, weight: 900 });
    fitText(ctx, fam.rule, x + w / 2, y + h * 0.78, w - 14, Math.min(19, w * 0.14),
      { align: 'center', color: '#44403c', family: SANS, weight: 900 });
  } else {
    // huge rank, suit shape top-right and centre, pip row, name
    fitText(ctx, String(card.rank), x + w * 0.30, y + h * 0.30, w * 0.55, Math.min(74, h * 0.42),
      { align: 'center', color: dark, family: SERIF, weight: 900 });
    suitGlyph(ctx, suit.shape, x + w * 0.76, y + h * 0.24, Math.min(w, h) * 0.17, color);
    suitGlyph(ctx, suit.shape, x + w / 2, y + h * 0.52, Math.min(w, h) * 0.16, color);
    if (!opts.compact) {
      const pips = Math.min(card.rank, 6);
      for (let i = 0; i < pips; i++)
        suitGlyph(ctx, suit.shape, x + w / 2 + (i - (pips - 1) / 2) * (w * 0.13), y + h * 0.66, w * 0.045, color);
      fitText(ctx, card.name.toUpperCase(), x + w / 2 + 18, y + h * 0.79, w - 82, Math.min(17, w * 0.125),
        { align: 'center', color: '#44403c', family: SANS, weight: 900, min: 10 });
    }
  }
  // ink cost badge, bottom-left; suit/family word bottom-right
  const cost = inkCost(card);
  ctx.beginPath(); ctx.arc(x + 20, y + h - 20, 15, 0, 7);
  ctx.fillStyle = '#1c1917'; ctx.fill();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
  fitText(ctx, String(cost), x + 20, y + h - 19, 26, 19, { align: 'center', color: '#facc15', family: SANS, weight: 900 });
  if (!opts.compact) fitText(ctx, 'INK', x + 44, y + h - 19, 44, 13, { color: '#57534e', family: SANS, weight: 900 });
  if (opts.selected) {
    ctx.beginPath(); ctx.arc(x + w - 20, y + 20, 16, 0, 7);
    ctx.fillStyle = '#16a34a'; ctx.fill();
    ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3; ctx.stroke();
    fitText(ctx, '✓', x + w - 20, y + 21, 28, 22, { align: 'center', color: '#ffffff', family: SANS, weight: 900 });
  }
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 14); ctx.fillStyle = '#7f1d1d'; ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 14); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); roundRect(ctx, x + 7, y + 7, w - 14, h - 14, 10); ctx.clip();
  ctx.strokeStyle = 'rgba(250,204,21,0.5)'; ctx.lineWidth = 2;
  for (let d = -h; d < w + h; d += 18) {
    ctx.beginPath(); ctx.moveTo(x + d, y); ctx.lineTo(x + d + h, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + d + h, y); ctx.lineTo(x + d, y + h); ctx.stroke();
  }
  ctx.restore();
  fitText(ctx, 'LOW', x + w / 2, y + h / 2 - 16, w - 20, 30, { align: 'center', color: '#facc15', family: SERIF, weight: 900 });
  fitText(ctx, 'LEDGER', x + w / 2, y + h / 2 + 18, w - 20, 24, { align: 'center', color: '#fff7e0', family: SERIF, weight: 900 });
}
