// Whole-game state: career ledger, campaign, current match, screen.
import { makeRng } from './rng.js';
import { newCampaign } from './campaign.js';
import { emptyStats } from './medals.js';

export function newState(seed = 7) {
  return {
    rng: makeRng(seed), seed,
    screen: 'title', modeId: 'duel',
    banked: 0, pot: 0,
    campaign: newCampaign(),
    stats: emptyStats(),
    seen: new Set(),
    match: null, lastDefeat: null,
    buttons: [], // click regions rebuilt by every render
  };
}
export const scoreTotal = (state) => state.banked + state.pot;
