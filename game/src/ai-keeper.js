// Keeper AI: enumerates every legal play inside the ink budget, scores each
// against the total it must beat, then answers with sharpness by temper phase.
// Calm keepers misread; furious keepers find the exact card.
import { inkCost } from './cards.js';
import { playTotals, resolveTotals } from './combos.js';
import { BASE_INK } from './scoring.js';

function subsets(hand, maxCards) {
  const out = [];
  const n = hand.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    const cards = [];
    let ink = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) { cards.push(hand[i]); ink += inkCost(hand[i]); }
    if (cards.length <= maxCards && ink <= BASE_INK) out.push(cards);
  }
  return out;
}

// Best total this hand can answer with (for the on-screen preview maths).
export function bestAnswerTotal(hand, highWins = false) {
  let best = highWins ? -Infinity : Infinity;
  for (const cards of subsets(hand, 4)) {
    const t = playTotals(cards, [], highWins).total;
    best = highWins ? Math.max(best, t) : Math.min(best, t);
  }
  return best;
}

export function chooseKeeperPlay(hand, yourPlay, mode, phase, keeper, rng) {
  const options = subsets(hand, 4).map((cards) => {
    const totals = playTotals(cards, [], mode.highWins);
    const res = resolveTotals(yourPlay, totals, mode.highWins);
    // Keeper wants diff (your margin) as low as possible, cheaply.
    const ink = cards.reduce((a, c) => a + inkCost(c), 0);
    const hoard = cards.reduce((a, c) => a + (c.kind === 'suit' && c.rank <= 3 ? keeper.caution * 2 : 0), 0);
    return { cards, totals, res, score: res.diff + ink * 0.05 + hoard };
  }).sort((a, b) => a.score - b.score);
  if (!options.length) return { cards: [hand[0]], totals: playTotals([hand[0]], [], mode.highWins) };
  // Sharpness: probability of taking the true best answer; else a near miss.
  const roll = rng();
  let idx = 0;
  if (roll > phase.sharpness) idx = Math.min(options.length - 1, 1 + Math.floor(rng() * 3));
  return options[idx];
}
