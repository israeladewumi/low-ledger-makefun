// Mouse and keyboard: click cards and buttons; keys mirror every action.
import { startMatch, toggleSelect, playTrick, bankPot } from './engine.js';
import { takeRelic } from './campaign.js';
import { MODES } from './modes.js';
import { saveCareer } from './storage.js';
import { sfx } from './audio.js';

export function doAction(state, id, redraw) {
  if (!id) return;
  if (id === 'duel') { startMatch(state, state.campaign.current, state.modeId); sfx.bell(); }
  else if (id === 'campaign') state.screen = 'campaign';
  else if (id === 'title') state.screen = 'title';
  else if (id.startsWith('mode:')) { state.modeId = id.slice(5); sfx.pick(); }
  else if (id.startsWith('card:')) { if (toggleSelect(state, Number(id.slice(5)))) sfx.pick(); }
  else if (id === 'play') {
    const result = playTrick(state);
    if (result) (result.res.winner === 'you' ? sfx.play : sfx.bell)();
    if (state.screen === 'verdict') (state.match.won ? sfx.win : sfx.lose)();
  }
  else if (id === 'bank') { if (bankPot(state)) sfx.bank(); }
  else if (id.startsWith('relic:')) {
    takeRelic(state.campaign, id.slice(6));
    state.stats.relicsDrafted++;
    sfx.win();
  }
  saveCareer(state);
  redraw();
}

export function attachInput(canvas, state, redraw) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * 1280 / rect.width,
      y: (event.clientY - rect.top) * 720 / rect.height,
    };
  };
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toGame(event);
    const hit = [...state.buttons].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) doAction(state, hit.id, redraw);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      doAction(state, state.screen === 'table' ? 'play' : 'duel', redraw);
    }
    else if (key === 'b') doAction(state, 'bank', redraw);
    else if (key === 'c') doAction(state, 'campaign', redraw);
    else if (key === 't') doAction(state, 'title', redraw);
    else if (key >= '1' && key <= '4' && state.screen !== 'table')
      doAction(state, `mode:${MODES[Number(key) - 1].id}`, redraw);
    else if (key >= '1' && key <= '8' && state.screen === 'table')
      doAction(state, `card:${Number(key) - 1}`, redraw);
  });
}
