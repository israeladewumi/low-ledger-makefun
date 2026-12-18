// Four modes. Every parameter is live in the engine: hand size, trick count,
// pot multiplier, life, keeper bonus life, and the High Bell rule flip.
export const MODES = [
  { id: 'duel', name: 'Market Duel', tag: 'The classic stall duel', hand: 7, tricks: 9, potMult: 1, playerLife: 60, keeperLifeAdd: 0, highWins: false },
  { id: 'lowball', name: 'Lowball Ledger', tag: '8 cards, double pot', hand: 8, tricks: 9, potMult: 2, playerLife: 60, keeperLifeAdd: 0, highWins: false },
  { id: 'highbell', name: 'High Bell', tag: 'Highest total wins', hand: 7, tricks: 9, potMult: 2, playerLife: 60, keeperLifeAdd: 0, highWins: true },
  { id: 'audit', name: 'Grand Audit', tag: '15 tricks, triple pot', hand: 7, tricks: 15, potMult: 3, playerLife: 75, keeperLifeAdd: 18, highWins: false },
];
export const modeById = (id) => MODES.find((m) => m.id === id) || MODES[0];
