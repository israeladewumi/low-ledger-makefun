// Screen router: rebuilds click regions, draws the active screen, and keeps
// the screen-reader status line honest.
import { drawTitle } from './screens-title.js';
import { drawTable } from './screens-table.js';
import { drawCampaign } from './screens-campaign.js';
import { drawVerdict } from './screens-verdict.js';
import { KEEPERS } from './keepers.js';
import { fmt } from './scoring.js';
import { scoreTotal } from './state.js';

export function render(ctx, state) {
  state.buttons = [];
  if (state.screen === 'table' && state.match) drawTable(ctx, state);
  else if (state.screen === 'campaign') drawCampaign(ctx, state);
  else if (state.screen === 'verdict' && state.match) drawVerdict(ctx, state);
  else drawTitle(ctx, state);
  const status = document.getElementById('status');
  if (status) {
    const keeper = KEEPERS[state.campaign.current].name;
    status.textContent = `Low Ledger, ${state.screen} screen. Next stall: ${keeper}. Score ${fmt(scoreTotal(state))}.`;
  }
}
