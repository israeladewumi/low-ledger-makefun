// The 88-card market deck: 72 suited (6 suits x ranks 1-12) + 16 trick cards.
import { SUITS, RANK_NAMES } from './suits.js';

export const TRICK_FAMILIES = [
  { id: 'feather', name: 'Feather', glyph: 'FEATHER', rule: 'YOUR TOTAL -3', color: '#0e9488', paper: '#ccfbf1', cost: 2 },
  { id: 'toll', name: 'Toll Bell', glyph: 'TOLL BELL', rule: 'THEIR TOTAL +3', color: '#b45309', paper: '#fef3c7', cost: 2 },
  { id: 'anchor', name: 'Anchor', glyph: 'ANCHOR', rule: 'YOUR TOTAL CAPPED AT 6', color: '#334155', paper: '#e2e8f0', cost: 2 },
  { id: 'swap', name: 'Swap Seal', glyph: 'SWAP SEAL', rule: 'SWAP THE TWO TOTALS', color: '#be185d', paper: '#fce7f3', cost: 3 },
];
export const trickById = (id) => TRICK_FAMILIES.find((t) => t.id === id);

// Ink cost: cheap low cards, dear high cards. Six ink a trick (relics can add).
export function inkCost(card) {
  if (card.kind === 'trick') return trickById(card.family).cost;
  return card.rank <= 4 ? 1 : card.rank <= 8 ? 2 : 3;
}

export function suitedCard(suitId, rank) {
  return { id: `${suitId}-${rank}`, kind: 'suit', suit: suitId, rank,
    name: `${RANK_NAMES[rank]} of ${suitId[0].toUpperCase() + suitId.slice(1)}s` };
}
export function trickCard(family, copy) {
  const f = trickById(family);
  return { id: `${family}-${copy}`, kind: 'trick', family, rank: 0, name: f.name };
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (let rank = 1; rank <= 12; rank++) deck.push(suitedCard(suit.id, rank));
  for (const fam of TRICK_FAMILIES) for (let copy = 1; copy <= 4; copy++) deck.push(trickCard(fam.id, copy));
  return deck; // 72 + 16 = 88
}
export const DECK_SIZE = 88;
