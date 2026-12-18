// Score pace, chain (streak) multiplier, and the unbanked-pot risk rule.
export const SCORE_PER_DAMAGE = 12500;
export const BASE_INK = 6;

export function inkFor(relics = []) { return BASE_INK + (relics.includes('inkwell') ? 2 : 0); }

// Chain: consecutive trick wins. Multiplier steps up every two wins
// (every one with the Chain Link relic), capped at x4.
export function chainMult(chain, relics = []) {
  const step = relics.includes('chain-link') ? 1 : 2;
  return Math.min(4, 1 + Math.floor(chain / step));
}

export function damageFor(diff, comboMult, chain, relics = []) {
  return Math.max(0, diff) * comboMult * chainMult(chain, relics);
}

export function potGain(damage, mode, relics = []) {
  let gain = damage * SCORE_PER_DAMAGE * mode.potMult;
  if (relics.includes('gilded-pot')) gain = Math.round(gain * 1.25);
  return gain;
}

export const fmt = (n) => Math.round(n).toLocaleString('en-GB');
