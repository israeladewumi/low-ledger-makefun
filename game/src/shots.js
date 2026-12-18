// Staged late-career states for screenshots (?shot=title|table|campaign|
// verdict&seed=7). One consistent career on every screen: 7 stalls beaten,
// Sister Solace current, 5 relics owned, same score, medals and collection.
import { suitedCard, trickCard, buildDeck } from './cards.js';
import { startMatch } from './engine.js';

export function stageCareer(state) {
  state.banked = 2412500;
  state.pot = 1200000;
  state.campaign.beaten = [0, 1, 2, 3, 4, 5, 6];
  state.campaign.current = 7; // Sister Solace
  state.campaign.relics = ['inkwell', 'mending-thread', 'gilded-pot', 'keepers-debt', 'second-bell'];
  state.campaign.draft = ['pair-scales', 'suit-ribbon', 'toll-hammer'];
  state.stats = {
    matchesWon: 11, matchesLost: 4, tricksWon: 110, tricksLost: 52,
    runs: 17, pairs: 17, suitCombos: 8, feathers: 12, tolls: 8,
    anchors: 8, swaps: 4, bestChain: 6, biggestHit: 36, biggestBank: 2400000,
    relicsDrafted: 5,
  };
  state.seen = new Set(buildDeck().slice(0, 63).map((c) => c.id)); // 63/88 seen
  state.lastDefeat = { keeperIndex: 5, trick: 9,
    line: 'Captain Brine answered 4 to your 9 with a run.' };
  state.modeId = 'duel';
  return state;
}

export function stageShot(state, shot) {
  stageCareer(state);
  if (shot === 'title') { state.screen = 'title'; return state; }
  if (shot === 'campaign') { state.screen = 'campaign'; return state; }
  // Table and verdict share one real match position: trick 8 of 9 against
  // Sister Solace, furious at 11/72, your run of 3-4-5 selected.
  const m = startMatch(state, 7, 'duel');
  m.trick = 8;
  m.yourLife = 24; m.keeperLife = 23;
  m.chain = 3;
  m.deck = m.deck.slice(0, 23);
  m.discard = buildDeck().slice(0, 39);
  m.keeperHand = [
    suitedCard('coin', 7), suitedCard('leaf', 8), suitedCard('wave', 9),
    suitedCard('star', 10), suitedCard('bell', 11), suitedCard('key', 12),
    suitedCard('coin', 12),
  ];
  m.yourHand = [
    suitedCard('leaf', 3), suitedCard('wave', 4), suitedCard('coin', 5),
    trickCard('feather', 1), trickCard('toll', 1),
    suitedCard('star', 9), suitedCard('key', 11),
  ];
  m.selected = [0, 1, 2];
  // Exactly 63/88 seen, including both staged hands.
  const handIds = [...m.yourHand, ...m.keeperHand].map((c) => c.id);
  const rest = buildDeck().map((c) => c.id).filter((id) => !handIds.includes(id));
  state.seen = new Set([...handIds, ...rest.slice(0, 63 - handIds.length)]);
  m.lastLine = 'Sister Solace is furious. One clean run ends the stall.';
  if (shot === 'verdict') {
    m.over = true; m.won = true; m.keeperLife = 0; m.trick = 10;
    state.screen = 'verdict';
  } else state.screen = 'table';
  return state;
}
