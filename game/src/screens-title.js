// Title screen (the cover): dense market poster — huge name, rule hook,
// content counts, fanned cards, tonight's keeper, modes, recipe book,
// relic tray, and the full campaign ladder. Every number is true in code.
import { fitText, SANS, SERIF } from './text.js';
import { drawBackground, panel, chip, button, lifeBar, footerLine, GOLD, CREAM, INK } from './draw-panels.js';
import { drawCard } from './draw-cards.js';
import { drawFace } from './draw-faces.js';
import { suitedCard, trickCard, DECK_SIZE } from './cards.js';
import { KEEPERS, PHASES } from './keepers.js';
import { MODES } from './modes.js';
import { RECIPES } from './combos.js';
import { MEDAL_TOTAL } from './medals.js';
import { RELIC_COUNT } from './relics.js';
import { countersLine, ladderStrip, relicTray, scoreChip } from './screens-common.js';
import { beatenCount } from './campaign.js';

const STATS = () => [
  ['12x3', 'STALL-KEEPERS', 'x TEMPER PHASES'],
  [String(DECK_SIZE), 'CARDS', '6 SUITS + 4 TRICK KINDS'],
  [String(MEDAL_TOTAL), 'MEDALS', '12 CATEGORIES x 8 TIERS'],
  [String(RELIC_COUNT), 'RELICS', 'BETWEEN STALLS'],
  ['4', 'MODES', 'LOWBALL TO GRAND AUDIT'],
  ['8', 'COMBO RECIPES', 'IN THE RECIPE BOOK'],
];

export function drawTitle(ctx, state) {
  drawBackground(ctx);
  const keeper = KEEPERS[state.campaign.current];
  // Poster headline
  fitText(ctx, 'LOW LEDGER', 640, 74, 980, 92, { align: 'center', color: GOLD, family: SERIF, weight: 900 });
  chip(ctx, 250, 116, 780, 40, 'LOWEST TOTAL WINS THE TRICK · EVERY POINT UNDER ATTACKS', '#7f1d1d', CREAM, 21);

  // Left: fanned combo + trick cards
  const fan = [suitedCard('leaf', 3), suitedCard('wave', 4), suitedCard('coin', 5), trickCard('feather', 1)];
  fan.forEach((card, i) => {
    ctx.save();
    ctx.translate(88 + i * 66, 300);
    ctx.rotate((i - 1.5) * 0.13);
    drawCard(ctx, card, -62, -92, 124, 184, { selected: i < 3, compact: i < 3 });
    ctx.restore();
  });
  chip(ctx, 34, 408, 300, 34, 'RUN 3-4-5 = TOTAL 3 · DAMAGE x3', '#14532d', CREAM, 17);

  // Left-bottom: combo recipe book
  panel(ctx, 24, 452, 312, 116, '#fff7e0', '#92400e');
  fitText(ctx, 'COMBO RECIPE BOOK', 180, 470, 290, 19, { align: 'center', color: INK, family: SANS, weight: 900 });
  RECIPES.forEach((r, i) => {
    const x = 40 + (i % 2) * 150, y = 494 + Math.floor(i / 2) * 19;
    fitText(ctx, `${r.name} x${r.mult}`, x, y, 146, 15, { color: '#7c2d12', family: SANS, weight: 900 });
  });

  // Centre: content counts panel + duel buttons
  panel(ctx, 352, 168, 576, 274, '#fff7e0', '#92400e');
  STATS().forEach(([num, label, sub], i) => {
    const x = 376 + (i % 2) * 282, y = 196 + Math.floor(i / 2) * 62;
    fitText(ctx, num, x, y + 16, 112, 44, { color: '#b91c1c', family: SERIF, weight: 900 });
    fitText(ctx, label, x + 116, y + 6, 162, 17, { color: INK, family: SANS, weight: 900, min: 11 });
    fitText(ctx, sub, x + 116, y + 27, 162, 13, { color: '#57534e', family: SANS, weight: 700, min: 9 });
  });
  button(ctx, state, 'duel', 384, 378, 330, 54, `DUEL ${keeper.name.toUpperCase()}`, '#b91c1c', 22);
  button(ctx, state, 'campaign', 728, 378, 176, 54, 'LADDER MAP', '#14532d', 20);

  // Centre-bottom: four mode tiles
  MODES.forEach((mode, i) => {
    const x = 352 + (i % 2) * 292, y = 452 + Math.floor(i / 2) * 60;
    const active = state.modeId === mode.id;
    panel(ctx, x, y, 284, 54, active ? '#fef3c7' : '#fff7e0', active ? '#b91c1c' : '#92400e', 12);
    fitText(ctx, `${i + 1} · ${mode.name.toUpperCase()}`, x + 16, y + 18, 254, 19,
      { color: active ? '#b91c1c' : INK, family: SANS, weight: 900 });
    fitText(ctx, mode.tag, x + 16, y + 40, 254, 15, { color: '#57534e', family: SANS, weight: 700 });
    state.buttons.push({ id: `mode:${mode.id}`, x, y, w: 284, h: 54 });
  });

  // Right: tonight's keeper + relic tray + score
  panel(ctx, 944, 168, 312, 274, '#fff7e0', '#92400e');
  fitText(ctx, `STALL ${state.campaign.current + 1} OF 12 · TONIGHT`, 1100, 188, 292, 16,
    { align: 'center', color: '#7c2d12', family: SANS, weight: 900 });
  drawFace(ctx, keeper, 1100, 262, 58, 2);
  fitText(ctx, keeper.name.toUpperCase(), 1100, 338, 296, 27, { align: 'center', color: INK, family: SERIF, weight: 900 });
  fitText(ctx, keeper.stall, 1100, 364, 296, 16, { align: 'center', color: '#57534e', family: SANS, weight: 700 });
  lifeBar(ctx, 968, 384, 264, 30, keeper.life, keeper.life, `KEEPER LIFE ${keeper.life}`);
  fitText(ctx, `PHASES: ${PHASES.map((p) => p.name).join(' → ')}`, 1100, 430, 296, 14,
    { align: 'center', color: '#7c2d12', family: SANS, weight: 900 });
  relicTray(ctx, state, 944, 452, 312, 30);
  scoreChip(ctx, state, 944, 586, 312);

  // Bottom: campaign ladder strip with counters
  panel(ctx, 24, 578, 904, 106, 'rgba(28,25,23,0.92)', '#b45309');
  fitText(ctx, 'CAMPAIGN LADDER', 44, 596, 220, 17,
    { color: GOLD, family: SANS, weight: 900 });
  fitText(ctx, countersLine(state), 908, 596, 470, 14,
    { align: 'right', color: CREAM, family: SANS, weight: 900 });
  ladderStrip(ctx, state, 40, 606, 872, 21, true);

  footerLine(ctx, `Click cards to build a low total inside your ink · ENTER plays · B banks the pot · 1-4 modes · C ladder map · ${beatenCount(state.campaign)} stalls beaten so far`);
}
