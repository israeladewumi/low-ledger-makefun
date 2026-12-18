// The table: both hands face-up and large, keeper temper and life, chain
// meter, the damage maths in a full-width band, ink budget, pot and bank.
import { fitText, SANS, SERIF } from './text.js';
import { drawBackground, panel, chip, button, lifeBar, headerBar, footerLine, pips, GOLD, CREAM, INK } from './draw-panels.js';
import { drawCard } from './draw-cards.js';
import { drawFace } from './draw-faces.js';
import { KEEPERS, PHASES, phaseFor } from './keepers.js';
import { playTotals, resolveTotals } from './combos.js';
import { bestAnswerTotal } from './ai-keeper.js';
import { selectedCards, selectedInk } from './engine.js';
import { chainMult, damageFor, inkFor, potGain, fmt } from './scoring.js';
import { countersLine } from './screens-common.js';

const CARD_W = 150, CARD_H = 168, GAP = 12;
const handX = (n) => (1280 - (n * CARD_W + (n - 1) * GAP)) / 2;

export function drawTable(ctx, state) {
  drawBackground(ctx, '#134e4a');
  const m = state.match;
  const keeper = KEEPERS[m.keeperIndex];
  const phaseIdx = phaseFor(m.keeperLife, m.keeperMax);
  const phase = PHASES[phaseIdx];
  headerBar(ctx, state, `TRICK ${Math.min(m.trick, m.mode.tricks)}/${m.mode.tricks} · ${m.mode.name.toUpperCase()}`);

  // Keeper strip: portrait, name, life, temper, quote
  panel(ctx, 16, 92, 856, 84, '#fff7e0', '#92400e');
  drawFace(ctx, keeper, 62, 134, 36, phaseIdx);
  fitText(ctx, keeper.name.toUpperCase(), 112, 116, 330, 27, { color: INK, family: SERIF, weight: 900 });
  fitText(ctx, `${keeper.stall} · STALL ${m.keeperIndex + 1}/12`, 112, 142, 330, 15,
    { color: '#57534e', family: SANS, weight: 700 });
  lifeBar(ctx, 112, 152, 330, 18, m.keeperLife, m.keeperMax, '');
  fitText(ctx, `LIFE ${m.keeperLife}/${m.keeperMax}`, 452, 161, 140, 17,
    { color: '#b91c1c', family: SANS, weight: 900 });
  fitText(ctx, `TEMPER ${phaseIdx + 1}/3 ${phase.name}`, 452, 116, 240, 21,
    { color: phaseIdx === 2 ? '#b91c1c' : '#7c2d12', family: SANS, weight: 900 });
  pips(ctx, 462, 142, phaseIdx + 1, 3, '#dc2626', 10, 30);
  fitText(ctx, phase.bonus ? `+${phase.bonus} DAMAGE WHEN SHE WINS` : 'NO PHASE BONUS YET', 560, 142, 300, 15,
    { color: '#57534e', family: SANS, weight: 900 });
  fitText(ctx, `"${keeper.line}"`, 856, 116, 200, 15, { align: 'right', color: '#57534e', family: SERIF, weight: 700 });
  fitText(ctx, 'HER HAND · SHE ANSWERS LAST', 856, 161, 260, 15,
    { align: 'right', color: '#7c2d12', family: SANS, weight: 900 });

  // Chain meter panel
  const mult = chainMult(m.chain, state.campaign.relics);
  panel(ctx, 888, 92, 376, 84, '#1c1917', '#b45309');
  fitText(ctx, `CHAIN x${mult}`, 908, 116, 200, 30, { color: GOLD, family: SANS, weight: 900 });
  fitText(ctx, `${m.chain} WIN STREAK`, 1244, 116, 200, 18, { align: 'right', color: CREAM, family: SANS, weight: 900 });
  pips(ctx, 918, 150, Math.min(m.chain, 8), 8, '#f97316', 9, 22);
  fitText(ctx, 'LOSE = CHAIN BREAKS', 1244, 150, 170, 14,
    { align: 'right', color: 'rgba(255,247,224,0.8)', family: SANS, weight: 700 });

  // Keeper hand, face-up and readable
  const kx = handX(m.keeperHand.length);
  m.keeperHand.forEach((card, i) => drawCard(ctx, card, kx + i * (CARD_W + GAP), 186, CARD_W, CARD_H));

  // Maths band: live preview of the selected play vs her best answer
  panel(ctx, 16, 362, 1248, 68, '#450a0a', GOLD);
  const mine = selectedCards(m);
  if (mine.length) {
    const yourPlay = playTotals(mine, state.campaign.relics, m.mode.highWins, true);
    const best = bestAnswerTotal(m.keeperHand, m.mode.highWins);
    const preview = resolveTotals(yourPlay, { total: best, opponentShift: 0, swap: false }, m.mode.highWins);
    const notes = yourPlay.notes.length ? ` · ${yourPlay.notes.join(' · ')}` : '';
    fitText(ctx, `YOUR ${yourPlay.combo.name} ${yourPlay.combo.raw} → TOTAL ${preview.myTotal}${notes} · HER BEST ANSWER ${preview.theirTotal} · ${m.mode.highWins ? 'OVER' : 'UNDER'} BY ${preview.diff}`,
      640, 380, 1210, 25, { align: 'center', color: CREAM, family: SANS, weight: 900 });
    if (preview.diff > 0) {
      const dmg = damageFor(preview.diff, yourPlay.mult, m.chain, state.campaign.relics);
      fitText(ctx, `PLAY IT: ${preview.diff} x ${yourPlay.combo.name} x${yourPlay.mult} x CHAIN x${mult} = ${dmg} DAMAGE · +${fmt(potGain(dmg, m.mode, state.campaign.relics))} TO THE POT`,
        640, 410, 1210, 22, { align: 'center', color: GOLD, family: SANS, weight: 900 });
    } else {
      fitText(ctx, preview.diff === 0 ? 'THAT ONLY TIES HER BEST — FIND A LOWER TOTAL' : 'SHE BEATS THAT — LOWER YOUR TOTAL OR ADD A TRICK CARD',
        640, 410, 1210, 22, { align: 'center', color: '#fca5a5', family: SANS, weight: 900 });
    }
  } else {
    fitText(ctx, m.lastMath || 'PICK CARDS: COMBOS COLLAPSE MANY CARDS INTO ONE LOW TOTAL', 640, 384, 1210, 27,
      { align: 'center', color: CREAM, family: SANS, weight: 900 });
    fitText(ctx, m.lastLine, 640, 414, 1210, 21, { align: 'center', color: GOLD, family: SANS, weight: 700 });
  }

  // Your hand; selected cards rise with a tick
  const px = handX(m.yourHand.length);
  m.yourHand.forEach((card, i) => {
    const selected = m.selected.includes(i);
    const x = px + i * (CARD_W + GAP), y = 438 - (selected ? 16 : 0);
    drawCard(ctx, card, x, y, CARD_W, 176, { selected });
    state.buttons.push({ id: `card:${i}`, x, y, w: CARD_W, h: 176 });
  });

  // Bottom bar: your life, ink, pot/bank, play, deck counts
  panel(ctx, 16, 622, 1248, 62, '#fff7e0', '#92400e');
  fitText(ctx, 'YOU', 36, 642, 80, 22, { color: INK, family: SANS, weight: 900 });
  lifeBar(ctx, 36, 656, 250, 20, m.yourLife, m.yourMax, `LIFE ${m.yourLife}/${m.yourMax}`);
  const inkMax = inkFor(state.campaign.relics);
  fitText(ctx, `INK ${selectedInk(m)}/${inkMax}`, 306, 642, 150, 20, { color: '#7c2d12', family: SANS, weight: 900 });
  pips(ctx, 316, 666, selectedInk(m), inkMax, '#1c1917', 8, 20);
  fitText(ctx, mine.length ? `${playTotals(mine, state.campaign.relics, m.mode.highWins, true).combo.name} SELECTED` : 'NO CARDS PICKED',
    478, 653, 200, 17, { color: INK, family: SANS, weight: 900 });
  fitText(ctx, `UNBANKED POT ${fmt(state.pot)}`, 690, 642, 280, 21, { color: '#b45309', family: SANS, weight: 900 });
  fitText(ctx, `BANKED ${fmt(state.banked)} · LOSE = POT HALVES`, 690, 666, 300, 14,
    { color: '#57534e', family: SANS, weight: 700 });
  button(ctx, state, 'bank', 980, 632, 128, 42, 'BANK POT', '#14532d', 19);
  button(ctx, state, 'play', 1118, 632, 132, 42, mine.length ? `PLAY ${mine.length}` : 'PLAY', '#b91c1c', 21);
  footerLine(ctx, `${countersLine(state)} · DECK ${m.deck.length} · DISCARD ${m.discard.length} · SCORE ${fmt(state.banked + state.pot)} · ENTER play · B bank · T title`);
}
