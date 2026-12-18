// Combo recipes and total maths. A combo collapses a handful of cards into
// one low total with a damage multiplier: that collapse is the whole game.
export const RECIPES = [
  { id: 'pair', name: 'PAIR', how: '2 of a rank', total: 'that rank', mult: 2 },
  { id: 'run3', name: 'RUN OF 3', how: '3 in a row', total: 'lowest card', mult: 3 },
  { id: 'suit3', name: 'SUIT TRIO', how: '3 of a suit', total: 'lowest card', mult: 2 },
  { id: 'trio', name: 'TRIO', how: '3 of a rank', total: 'that rank', mult: 4 },
  { id: 'twin', name: 'TWIN PAIRS', how: '2 + 2 ranks', total: 'lower pair', mult: 4 },
  { id: 'run4', name: 'RUN OF 4', how: '4 in a row', total: 'lowest card', mult: 5 },
  { id: 'suit4', name: 'SUIT FOUR', how: '4 of a suit', total: 'lowest card', mult: 4 },
  { id: 'stall', name: 'FULL STALL', how: 'trio + pair', total: 'trio rank', mult: 6 },
];

const counts = (list) => { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return m; };

// Judge the suited part of a play. Returns {name, total, mult, raw}.
export function judgeCombo(suited, relics = []) {
  const raw = suited.reduce((a, c) => a + c.rank, 0);
  if (!suited.length) return { name: 'TRICK ONLY', total: 9, mult: 1, raw: 0 };
  const ranks = suited.map((c) => c.rank).sort((a, b) => a - b);
  const byRank = [...counts(ranks).entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const bySuit = [...counts(suited.map((c) => c.suit)).values()];
  const unique = [...new Set(ranks)];
  const isRun = unique.length === ranks.length && ranks.length >= 3 &&
    ranks[ranks.length - 1] - ranks[0] === ranks.length - 1;
  const has = (id) => relics.includes(id);
  let out = null;
  if (suited.length === 5 && byRank[0][1] === 3 && byRank[1] && byRank[1][1] === 2)
    out = { name: 'FULL STALL', total: byRank[0][0], mult: 6 };
  else if (suited.length === 4 && byRank.length === 2 && byRank[0][1] === 2)
    out = { name: 'TWIN PAIRS', total: Math.min(byRank[0][0], byRank[1][0]), mult: 4 + (has('pair-scales') ? 1 : 0) };
  else if (isRun && ranks.length >= 4)
    out = { name: `RUN OF ${ranks.length}`, total: ranks[0] - (has('low-lantern') ? 1 : 0), mult: 5 };
  else if (isRun)
    out = { name: 'RUN OF 3', total: ranks[0] - (has('low-lantern') ? 1 : 0), mult: 3 };
  else if (byRank[0][1] >= 3 && suited.length === byRank[0][1])
    out = { name: 'TRIO', total: byRank[0][0], mult: 4 };
  else if (bySuit[0] >= 4 && suited.length === bySuit[0])
    out = { name: 'SUIT FOUR', total: ranks[0], mult: 4 + (has('suit-ribbon') ? 1 : 0) };
  else if (bySuit[0] === 3 && suited.length === 3)
    out = { name: 'SUIT TRIO', total: ranks[0], mult: 2 + (has('suit-ribbon') ? 1 : 0) };
  else if (byRank[0][1] === 2 && suited.length === 2)
    out = { name: 'PAIR', total: byRank[0][0], mult: 2 + (has('pair-scales') ? 1 : 0) };
  else if (suited.length === 1)
    out = { name: 'SINGLE', total: ranks[0], mult: 1 };
  else out = { name: 'LOOSE CHANGE', total: raw, mult: 1 };
  return { ...out, total: Math.max(1, out.total), raw };
}

// Full totals for one side's play, trick cards and relics applied.
// opponentShift is what this play does to the other side's total (Toll Bell).
export function playTotals(cards, relics = [], highWins = false, opening = false) {
  const suited = cards.filter((c) => c.kind === 'suit');
  const tricks = cards.filter((c) => c.kind === 'trick');
  const combo = judgeCombo(suited, relics);
  let total = combo.total;
  let opponentShift = 0;
  let swap = false;
  const notes = [];
  for (const t of tricks) {
    if (t.family === 'feather') { total -= 3; notes.push('FEATHER -3'); }
    if (t.family === 'anchor') {
      const cap = relics.includes('iron-anchor') ? 5 : 6;
      if (total > cap) total = cap;
      notes.push(`ANCHOR CAP ${cap}`);
    }
    if (t.family === 'toll') {
      const shift = relics.includes('toll-hammer') ? 5 : 3;
      opponentShift += highWins ? -shift : shift;
      notes.push(`TOLL ${highWins ? '-' : '+'}${shift} TO THEM`);
    }
    if (t.family === 'swap') { swap = true; notes.push('SWAP TOTALS'); }
  }
  if (relics.includes('brass-feather')) { total -= 1; notes.push('BRASS FEATHER -1'); }
  // The challenger opens every trick: a 1-point opening bid, because the
  // keeper answers after seeing your total.
  if (opening) { total += highWins ? 1 : -1; notes.push(`OPENING BID ${highWins ? '+' : '-'}1`); }
  return { total: Math.max(1, total), mult: combo.mult, combo, opponentShift, swap, notes };
}

// Resolve a trick: apply shifts, then a swap, then compare (low wins,
// unless High Bell). Returns both final totals and the margin.
export function resolveTotals(mine, theirs, highWins = false) {
  let myTotal = mine.total + theirs.opponentShift;
  let theirTotal = theirs.total + mine.opponentShift;
  if (mine.swap || theirs.swap) [myTotal, theirTotal] = [theirTotal, myTotal];
  myTotal = Math.max(1, myTotal); theirTotal = Math.max(1, theirTotal);
  const diff = highWins ? myTotal - theirTotal : theirTotal - myTotal;
  return { myTotal, theirTotal, diff, winner: diff > 0 ? 'you' : diff < 0 ? 'keeper' : 'tie' };
}
