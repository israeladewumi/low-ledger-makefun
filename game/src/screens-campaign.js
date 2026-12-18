// Campaign screen: the twelve-stall ladder map (beaten / current / locked),
// the relic draft between keepers, owned relics, and the combo recipe book.
import { fitText, SANS, SERIF } from './text.js';
import { drawBackground, panel, chip, button, headerBar, footerLine, pips, GOLD, CREAM, INK } from './draw-panels.js';
import { drawFace } from './draw-faces.js';
import { KEEPERS, PHASES } from './keepers.js';
import { keeperState, beatenCount, metCount } from './campaign.js';
import { draftFor, relicById } from './relics.js';
import { RECIPES } from './combos.js';
import { countersLine } from './screens-common.js';
import { nextMedal } from './medals.js';

export function drawCampaign(ctx, state) {
  drawBackground(ctx, '#3b0764');
  headerBar(ctx, state, countersLine(state));
  const current = KEEPERS[state.campaign.current];

  // Ladder map: 12 keeper tiles on a winding market path
  panel(ctx, 16, 92, 828, 402, 'rgba(28,25,23,0.92)', '#b45309');
  fitText(ctx, `CAMPAIGN LADDER — ${beatenCount(state.campaign)}/12 STALLS BEATEN · ${metCount(state.campaign)}/12 MET`,
    36, 114, 700, 22, { color: GOLD, family: SANS, weight: 900 });
  // path behind tiles
  ctx.strokeStyle = 'rgba(250,204,21,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  KEEPERS.forEach((k, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = 36 + col * 202 + 96, cy = 134 + row * 120 + 54;
    i ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy);
  });
  ctx.stroke();
  KEEPERS.forEach((keeper, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 36 + col * 202, y = 134 + row * 120, w = 192, h = 110;
    const st = keeperState(state.campaign, i);
    panel(ctx, x, y, w, h, st === 'locked' ? '#44403c' : '#fff7e0',
      st === 'current' ? '#dc2626' : st === 'beaten' ? '#16a34a' : '#292524', 12);
    if (st !== 'locked') drawFace(ctx, keeper, x + 38, y + 42, 30, st === 'current' ? 2 : 0);
    else fitText(ctx, '?', x + 38, y + 44, 56, 48, { align: 'center', color: '#a8a29e', family: SERIF, weight: 900 });
    fitText(ctx, st === 'locked' ? 'LOCKED STALL' : keeper.name.toUpperCase(), x + 76, y + 26, w - 84, 17,
      { color: st === 'locked' ? '#d6d3d1' : INK, family: SANS, weight: 900 });
    fitText(ctx, st === 'locked' ? 'Beat the stall before it' : keeper.stall, x + 76, y + 48, w - 82, 13,
      { color: st === 'locked' ? '#a8a29e' : '#57534e', family: SANS, weight: 700, min: 9 });
    fitText(ctx, `LIFE ${keeper.life}`, x + 76, y + 68, 80, 15,
      { color: st === 'locked' ? '#a8a29e' : '#b91c1c', family: SANS, weight: 900 });
    pips(ctx, x + 82, y + 90, st === 'beaten' ? 3 : st === 'current' ? 2 : 0, 3, '#dc2626', 6, 15);
    chip(ctx, x + w - 74, y + h - 30, 66, 22,
      st === 'beaten' ? '✓ BEATEN' : st === 'current' ? 'NEXT' : 'LOCKED',
      st === 'beaten' ? '#16a34a' : st === 'current' ? '#b91c1c' : '#292524', '#ffffff', 13);
    fitText(ctx, String(i + 1), x + 16, y + 88, 30, 20, { align: 'center',
      color: st === 'locked' ? '#a8a29e' : '#b45309', family: SERIF, weight: 900 });
  });

  // Relic draft panel
  panel(ctx, 856, 92, 408, 402, '#fff7e0', '#92400e');
  const draftIds = state.campaign.draft;
  const draft = draftIds ? draftIds.map(relicById).filter(Boolean)
    : draftFor(state.campaign.current, state.campaign.relics);
  fitText(ctx, draftIds ? 'RELIC DRAFT — CHOOSE ONE' : 'WIN A STALL, DRAFT A RELIC', 1060, 114, 388, 21,
    { align: 'center', color: '#7c2d12', family: SANS, weight: 900 });
  draft.forEach((relic, i) => {
    const x = 876, y = 132 + i * 92, w = 368, h = 82;
    panel(ctx, x, y, w, h, draftIds ? '#fef3c7' : '#f5f5f4', draftIds ? '#b45309' : '#a8a29e', 12);
    ctx.beginPath(); ctx.arc(x + 42, y + h / 2, 28, 0, 7);
    ctx.fillStyle = '#b45309'; ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
    fitText(ctx, String(i + 1), x + 42, y + h / 2 + 1, 44, 30, { align: 'center', color: '#fff7e0', family: SERIF, weight: 900 });
    fitText(ctx, relic.name.toUpperCase(), x + 84, y + 26, w - 98, 20, { color: INK, family: SANS, weight: 900 });
    fitText(ctx, relic.rule, x + 84, y + 52, w - 98, 16, { color: '#57534e', family: SANS, weight: 700 });
    if (draftIds) state.buttons.push({ id: `relic:${relic.id}`, x, y, w, h });
  });
  const ownedNames = state.campaign.relics.map((id) => relicById(id).name);
  fitText(ctx, `OWNED ${state.campaign.relics.length}/12: ${ownedNames.slice(0, 3).join(' · ') || 'none yet'}`, 876, 416, 368, 14,
    { color: '#7c2d12', family: SANS, weight: 900, min: 10 });
  if (ownedNames.length > 3) fitText(ctx, ownedNames.slice(3).join(' · '), 876, 434, 368, 14,
    { color: '#7c2d12', family: SANS, weight: 900, min: 10 });
  button(ctx, state, 'duel', 876, 446, 368, 40, `DUEL ${current.name.toUpperCase()}`, '#b91c1c', 20);

  // Recipe book + next medal strip
  panel(ctx, 16, 504, 1248, 180, '#fff7e0', '#92400e');
  const next = nextMedal(state.stats);
  fitText(ctx, 'COMBO RECIPE BOOK — COLLAPSE CARDS INTO ONE LOW TOTAL', 36, 526, 760, 21,
    { color: INK, family: SANS, weight: 900 });
  if (next) fitText(ctx, `NEXT MEDAL: ${next.name.toUpperCase()} (${next.value}/${next.target})`, 1244, 526, 520, 17,
    { align: 'right', color: '#b45309', family: SANS, weight: 900 });
  RECIPES.forEach((r, i) => {
    const x = 36 + (i % 4) * 306, y = 544 + Math.floor(i / 4) * 66, w = 294, h = 58;
    panel(ctx, x, y, w, h, '#fef3c7', '#b45309', 10);
    fitText(ctx, `${r.name}  x${r.mult}`, x + 16, y + 20, w - 32, 20, { color: '#b91c1c', family: SANS, weight: 900 });
    fitText(ctx, `${r.how} → total = ${r.total}`, x + 16, y + 42, w - 32, 15, { color: '#44403c', family: SANS, weight: 700 });
  });
  footerLine(ctx, `Phases: ${PHASES.map((p) => `${p.name} +${p.bonus}`).join(' · ')} · ENTER duel · T title · Relics stack for the whole campaign`);
}
