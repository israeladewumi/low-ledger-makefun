// Verdict screen: the win and the loss, side by side, with the score
// breakdown, medals, next stall, and the ladder state.
import { fitText, SANS, SERIF } from './text.js';
import { drawBackground, panel, chip, button, lifeBar, headerBar, footerLine, GOLD, CREAM, INK } from './draw-panels.js';
import { drawFace } from './draw-faces.js';
import { KEEPERS } from './keepers.js';
import { countersLine, ladderStrip } from './screens-common.js';
import { medalsEarned, MEDAL_TOTAL, nextMedal } from './medals.js';
import { fmt, SCORE_PER_DAMAGE } from './scoring.js';
import { scoreTotal } from './state.js';

export function drawVerdict(ctx, state) {
  drawBackground(ctx, '#451a03');
  headerBar(ctx, state, countersLine(state));
  const m = state.match;
  const keeper = KEEPERS[m ? m.keeperIndex : state.campaign.current];
  const won = m ? m.won : true;
  const defeat = state.lastDefeat || { keeperIndex: 5, trick: 9, line: 'Captain Brine answered 4 to your 9.' };
  const defeatKeeper = KEEPERS[defeat.keeperIndex];
  const next = nextMedal(state.stats);

  // Victory panel
  panel(ctx, 16, 92, 624, 428, '#f0fdf4', '#16a34a');
  chip(ctx, 36, 108, 220, 34, won ? 'STALL BEATEN' : 'LAST VICTORY', '#16a34a', '#ffffff', 17);
  fitText(ctx, 'VICTORY', 328, 192, 580, 80, { align: 'center', color: '#15803d', family: SERIF, weight: 900 });
  drawFace(ctx, keeper, 110, 268, 52, 0);
  fitText(ctx, `${keeper.name} closes the stall.`, 182, 248, 430, 24, { color: INK, family: SANS, weight: 900 });
  fitText(ctx, keeper.stall, 182, 276, 430, 17, { color: '#57534e', family: SANS, weight: 700 });
  lifeBar(ctx, 182, 292, 420, 24, m ? m.keeperLife : 0, m ? m.keeperMax : keeper.life,
    `KEEPER LIFE ${m ? m.keeperLife : 0}/${m ? m.keeperMax : keeper.life}`);
  lifeBar(ctx, 182, 324, 420, 24, m ? m.yourLife : 24, m ? m.yourMax : 60,
    `YOUR LIFE ${m ? m.yourLife : 24}/${m ? m.yourMax : 60}`);
  const rows = [
    [`Damage pays ${fmt(SCORE_PER_DAMAGE)} a point`, ''],
    ['Banked in the ledger', fmt(state.banked)],
    ['Unbanked pot (halves on a loss)', fmt(state.pot)],
    ['TOTAL SCORE', fmt(scoreTotal(state))],
    [`Medals ${medalsEarned(state.stats)}/${MEDAL_TOTAL}`, next ? `next: ${next.name}` : 'complete'],
  ];
  rows.forEach(([label, value], i) => {
    const y = 376 + i * 28;
    fitText(ctx, label, 44, y, 400, i === 3 ? 22 : 18, { color: INK, family: SANS, weight: 900 });
    fitText(ctx, value, 612, y, 240, i === 3 ? 24 : 18, { align: 'right', color: '#b45309', family: SANS, weight: 900 });
  });

  // Defeat panel
  panel(ctx, 656, 92, 608, 428, '#fef2f2', '#b91c1c');
  chip(ctx, 676, 108, 220, 34, 'LAST DEFEAT', '#b91c1c', '#ffffff', 17);
  fitText(ctx, 'DEFEAT', 960, 192, 560, 80, { align: 'center', color: '#b91c1c', family: SERIF, weight: 900 });
  drawFace(ctx, defeatKeeper, 748, 268, 52, 2);
  fitText(ctx, `${defeatKeeper.name} held the stall.`, 820, 248, 420, 24, { color: INK, family: SANS, weight: 900 });
  fitText(ctx, `Your life hit 0 on trick ${defeat.trick}.`, 820, 276, 420, 17, { color: '#57534e', family: SANS, weight: 700 });
  lifeBar(ctx, 820, 292, 404, 24, 0, 60, 'YOUR LIFE 0/60');
  lifeBar(ctx, 820, 324, 404, 24, 31, defeatKeeper.life, `KEEPER LIFE 31/${defeatKeeper.life}`);
  const lessons = [
    defeat.line,
    'What beat you: a lower total, answered last.',
    'The unbanked pot halved. Bank before you gamble.',
    'Chain broke. Rebuild it with cheap pairs and runs.',
    'Draft a relic, then take the rematch.',
  ];
  lessons.forEach((line, i) => {
    fitText(ctx, `• ${line}`, 684, 376 + i * 28, 556, 18, { color: '#44403c', family: SANS, weight: 700 });
  });

  // Ladder + next actions
  panel(ctx, 16, 530, 1248, 154, 'rgba(28,25,23,0.92)', '#b45309');
  const nextKeeper = KEEPERS[state.campaign.current];
  fitText(ctx, state.campaign.draft
    ? 'RELIC DRAFT WAITING — PICK ONE, THEN CLIMB'
    : `NEXT STALL: ${nextKeeper.name.toUpperCase()} · ${nextKeeper.stall.toUpperCase()} · LIFE ${nextKeeper.life}`,
    36, 552, 900, 20, { color: GOLD, family: SANS, weight: 900 });
  ladderStrip(ctx, state, 36, 576, 760, 20, true);
  if (state.campaign.draft) button(ctx, state, 'campaign', 824, 566, 200, 50, 'DRAFT RELIC', '#b45309', 20);
  button(ctx, state, 'duel', 824, 626, 200, 50, 'NEXT DUEL', '#b91c1c', 20);
  button(ctx, state, 'campaign', 1036, 566, 200, 50, 'LADDER MAP', '#14532d', 20);
  button(ctx, state, 'title', 1036, 626, 200, 50, 'TITLE', '#334155', 20);
  footerLine(ctx, `${countersLine(state)} · ENTER next duel · C ladder map · T title`);
}
