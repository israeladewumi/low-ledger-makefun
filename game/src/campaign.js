// The campaign ladder: twelve stalls in a row. Beat a keeper to unlock the
// next stall and draft a relic; the ladder state is drawn on every screen.
import { KEEPERS } from './keepers.js';

export function newCampaign() {
  return { beaten: [], current: 0, loops: 0, relics: [], draft: null };
}
export const keeperState = (campaign, i) =>
  campaign.beaten.includes(i) ? 'beaten' : i === campaign.current ? 'current' : i < campaign.current ? 'beaten' : 'locked';
export const metCount = (campaign) => Math.min(KEEPERS.length, campaign.current + 1 + campaign.loops * 0);
export const beatenCount = (campaign) => campaign.beaten.length;

// Record a win: mark beaten, advance the ladder, open the relic draft.
export function recordWin(campaign, keeperIndex, draft) {
  if (!campaign.beaten.includes(keeperIndex)) campaign.beaten.push(keeperIndex);
  campaign.current = Math.min(KEEPERS.length - 1, Math.max(campaign.current, keeperIndex + 1));
  if (keeperIndex === KEEPERS.length - 1) { campaign.loops++; campaign.beaten = []; campaign.current = 0; }
  campaign.draft = draft && draft.length ? draft.map((r) => r.id) : null;
}
export function takeRelic(campaign, relicId) {
  if (relicId && !campaign.relics.includes(relicId)) campaign.relics.push(relicId);
  campaign.draft = null;
}
