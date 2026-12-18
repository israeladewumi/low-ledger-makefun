// Shared HUD systems drawn on several screens: career counters, the relic
// tray (your build), the campaign ladder strip, and the chain meter.
import { fitText, SANS, SERIF } from './text.js';
import { panel, chip, roundRect, pips, GOLD, CREAM } from './draw-panels.js';
import { KEEPERS } from './keepers.js';
import { keeperState, beatenCount, metCount } from './campaign.js';
import { relicById, RELIC_COUNT } from './relics.js';
import { medalsEarned, MEDAL_TOTAL } from './medals.js';
import { DECK_SIZE } from './cards.js';
import { chainMult, fmt } from './scoring.js';
import { scoreTotal } from './state.js';

export function countersLine(state) {
  return `MEDALS ${medalsEarned(state.stats)}/${MEDAL_TOTAL} · CARDS SEEN ${state.seen.size}/${DECK_SIZE} · KEEPERS BEATEN ${beatenCount(state.campaign)}/${KEEPERS.length} · RELICS ${state.campaign.relics.length}/${RELIC_COUNT}`;
}

export function scoreChip(ctx, state, x, y, w) {
  chip(ctx, x, y, w, 38, `SCORE ${fmt(scoreTotal(state))}`, '#1c1917', GOLD, 21);
}

// Relic tray: owned relics as named tiles, empty slots as outlines.
export function relicTray(ctx, state, x, y, w, tileH = 44) {
  const owned = state.campaign.relics;
  fitText(ctx, `YOUR RELICS ${owned.length}/${RELIC_COUNT}`, x, y + 11, w, 16,
    { color: GOLD, family: SANS, weight: 900 });
  const cols = 2, gap = 6;
  const tw = (w - gap * (cols - 1)) / cols;
  for (let i = 0; i < 6; i++) {
    const tx = x + (i % cols) * (tw + gap), ty = y + 24 + Math.floor(i / cols) * (tileH + gap);
    const id = owned[i];
    roundRect(ctx, tx, ty, tw, tileH, 9);
    ctx.fillStyle = id ? '#fef3c7' : 'rgba(255,247,224,0.10)'; ctx.fill();
    ctx.strokeStyle = id ? '#b45309' : 'rgba(255,247,224,0.35)';
    ctx.lineWidth = 2; ctx.stroke();
    if (id) {
      const relic = relicById(id);
      fitText(ctx, relic.name.toUpperCase(), tx + tw / 2, ty + tileH / 2 - (tileH >= 42 ? 9 : 0), tw - 10, 14,
        { align: 'center', color: '#7c2d12', family: SANS, weight: 900, min: 10 });
      if (tileH >= 42) fitText(ctx, relic.rule, tx + tw / 2, ty + tileH / 2 + 11, tw - 10, 12,
        { align: 'center', color: '#57534e', family: SANS, weight: 700, min: 9 });
    } else {
      fitText(ctx, 'EMPTY SLOT', tx + tw / 2, ty + tileH / 2, tw - 10, 13,
        { align: 'center', color: 'rgba(255,247,224,0.55)', family: SANS, weight: 900 });
    }
  }
  return 24 + 3 * tileH + 2 * gap;
}

// Horizontal campaign ladder: 12 stall nodes, beaten ticked, current ringed,
// locked greyed, joined by a market path.
export function ladderStrip(ctx, state, x, y, w, nodeR = 26, labels = true) {
  const step = w / KEEPERS.length;
  ctx.strokeStyle = 'rgba(250,204,21,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < KEEPERS.length; i++) {
    const cx = x + step * i + step / 2, cy = y + nodeR + (i % 2 ? 10 : -6);
    i ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy);
  }
  ctx.stroke();
  KEEPERS.forEach((keeper, i) => {
    const cx = x + step * i + step / 2, cy = y + nodeR + (i % 2 ? 10 : -6);
    const st = keeperState(state.campaign, i);
    ctx.beginPath(); ctx.arc(cx, cy, nodeR, 0, 7);
    ctx.fillStyle = st === 'beaten' ? '#16a34a' : st === 'current' ? '#b91c1c' : '#44403c';
    ctx.fill();
    ctx.strokeStyle = st === 'current' ? '#facc15' : '#fff7e0';
    ctx.lineWidth = st === 'current' ? 5 : 3; ctx.stroke();
    fitText(ctx, st === 'beaten' ? '✓' : String(i + 1),
      cx, cy + 1, nodeR * 2 - 6, nodeR * 0.95,
      { align: 'center', color: '#ffffff', family: SANS, weight: 900 });
    if (labels) {
      const short = keeper.name.replace('The ', '').split(' ').slice(-1)[0].toUpperCase();
      fitText(ctx, st === 'locked' ? '???' : short, cx, cy + nodeR + 14, step - 4, 13,
        { align: 'center', color: st === 'locked' ? 'rgba(255,247,224,0.5)' : CREAM, family: SANS, weight: 900 });
    }
  });
  return nodeR * 2 + (labels ? 34 : 16);
}

export function chainMeter(ctx, state, x, y, w) {
  const m = state.match;
  const chain = m ? m.chain : 0;
  const mult = chainMult(chain, state.campaign.relics);
  panel(ctx, x, y, w, 64, '#1c1917', '#b45309', 12);
  fitText(ctx, `CHAIN x${mult}`, x + 16, y + 20, w - 32, 24, { color: GOLD, family: SANS, weight: 900 });
  fitText(ctx, `${chain} WIN STREAK`, x + w - 16, y + 20, 170, 16,
    { align: 'right', color: CREAM, family: SANS, weight: 900 });
  pips(ctx, x + 24, y + 46, Math.min(chain, 8), 8, '#f97316', 8, 26);
  fitText(ctx, 'LOSE = CHAIN BREAKS', x + w - 16, y + 46, 220, 13,
    { align: 'right', color: 'rgba(255,247,224,0.75)', family: SANS, weight: 700 });
}

