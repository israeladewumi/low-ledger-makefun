// 96 medals: 12 career categories x 8 tiers, earned from tracked stats.
export const MEDAL_CATEGORIES = [
  { id: 'wins', name: 'Stall Victories', stat: 'matchesWon', tiers: [1, 2, 3, 5, 8, 12, 20, 35] },
  { id: 'tricks', name: 'Tricks Taken', stat: 'tricksWon', tiers: [5, 15, 30, 60, 100, 160, 250, 400] },
  { id: 'runs', name: 'Runs Landed', stat: 'runs', tiers: [1, 3, 6, 10, 16, 25, 40, 60] },
  { id: 'pairs', name: 'Pairs Landed', stat: 'pairs', tiers: [1, 3, 6, 10, 16, 25, 40, 60] },
  { id: 'suits', name: 'Suit Combos', stat: 'suitCombos', tiers: [1, 2, 4, 7, 11, 17, 26, 40] },
  { id: 'feathers', name: 'Feathers Played', stat: 'feathers', tiers: [1, 2, 4, 7, 11, 17, 26, 40] },
  { id: 'tolls', name: 'Toll Bells Rung', stat: 'tolls', tiers: [1, 2, 4, 7, 11, 17, 26, 40] },
  { id: 'anchors', name: 'Anchors Dropped', stat: 'anchors', tiers: [1, 2, 4, 7, 11, 17, 26, 40] },
  { id: 'swaps', name: 'Swaps Sealed', stat: 'swaps', tiers: [1, 2, 3, 5, 8, 12, 18, 28] },
  { id: 'chain', name: 'Longest Chain', stat: 'bestChain', tiers: [2, 3, 4, 5, 6, 7, 8, 10] },
  { id: 'damage', name: 'Biggest Hit', stat: 'biggestHit', tiers: [8, 12, 18, 24, 32, 45, 60, 90] },
  { id: 'bank', name: 'Biggest Bank', stat: 'biggestBank', tiers: [100000, 250000, 500000, 1000000, 2000000, 3500000, 6000000, 10000000] },
];
export const MEDAL_TOTAL = MEDAL_CATEGORIES.length * 8; // 96
export const TIER_NAMES = ['Tin', 'Copper', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ledger'];

export function emptyStats() {
  return { matchesWon: 0, matchesLost: 0, tricksWon: 0, tricksLost: 0, runs: 0, pairs: 0,
    suitCombos: 0, feathers: 0, tolls: 0, anchors: 0, swaps: 0, bestChain: 0,
    biggestHit: 0, biggestBank: 0, relicsDrafted: 0 };
}

export function medalsEarned(stats) {
  let n = 0;
  for (const cat of MEDAL_CATEGORIES) for (const t of cat.tiers) if ((stats[cat.stat] || 0) >= t) n++;
  return n;
}

// The next medal within reach, for the "NEXT MEDAL" line on screen.
export function nextMedal(stats) {
  let best = null;
  for (const cat of MEDAL_CATEGORIES) {
    const value = stats[cat.stat] || 0;
    for (let i = 0; i < cat.tiers.length; i++) {
      if (value < cat.tiers[i]) {
        const gap = cat.tiers[i] - value;
        if (!best || gap < best.gap) best = { name: `${TIER_NAMES[i]} ${cat.name}`, gap, target: cat.tiers[i], value };
        break;
      }
    }
  }
  return best;
}
