// Match engine: deal, select within ink, play a trick, chain, pot, verdict.
import { buildDeck, inkCost } from './cards.js';
import { KEEPERS, PHASES, phaseFor } from './keepers.js';
import { modeById } from './modes.js';
import { playTotals, resolveTotals } from './combos.js';
import { chooseKeeperPlay } from './ai-keeper.js';
import { chainMult, damageFor, inkFor, potGain, fmt } from './scoring.js';
import { draftFor } from './relics.js';
import { recordWin } from './campaign.js';
import { shuffle } from './rng.js';

export function startMatch(state, keeperIndex, modeId) {
  const mode = modeById(modeId);
  const keeper = KEEPERS[keeperIndex];
  const deck = shuffle(buildDeck(), state.rng);
  const loopBonus = state.campaign.loops * 12;
  state.match = {
    keeperIndex, mode, trick: 1,
    deck, discard: [],
    yourHand: deck.splice(0, mode.hand),
    keeperHand: deck.splice(0, mode.hand),
    yourLife: mode.playerLife, yourMax: mode.playerLife,
    keeperLife: keeper.life + mode.keeperLifeAdd + loopBonus,
    keeperMax: keeper.life + mode.keeperLifeAdd + loopBonus,
    selected: [], chain: 0, secondBellUsed: false,
    lastLine: `${keeper.name} opens the stall. Lowest total wins the trick.`,
    lastMath: '', over: false, won: false,
  };
  for (const c of [...state.match.yourHand, ...state.match.keeperHand]) state.seen.add(c.id);
  state.screen = 'table';
  return state.match;
}

export const selectedCards = (m) => m.selected.map((i) => m.yourHand[i]).filter(Boolean);
export const selectedInk = (m) => selectedCards(m).reduce((a, c) => a + inkCost(c), 0);

export function toggleSelect(state, index) {
  const m = state.match;
  if (!m || m.over) return false;
  const at = m.selected.indexOf(index);
  if (at >= 0) { m.selected.splice(at, 1); return true; }
  if (selectedInk(m) + inkCost(m.yourHand[index]) > inkFor(state.campaign.relics)) return false;
  if (m.selected.length >= 5) return false;
  m.selected.push(index);
  return true;
}

function drawUp(state, hand, size) {
  const m = state.match;
  while (hand.length < size) {
    if (!m.deck.length) { m.deck = shuffle(m.discard.splice(0), state.rng); if (!m.deck.length) break; }
    const card = m.deck.pop();
    hand.push(card); state.seen.add(card.id);
  }
}

export function bankPot(state) {
  if (state.pot <= 0) return 0;
  const amount = state.pot;
  state.banked += amount;
  state.pot = 0;
  state.stats.biggestBank = Math.max(state.stats.biggestBank, amount);
  if (state.match) state.match.lastLine = `Banked ${fmt(amount)}. The pot is safe in the ledger.`;
  return amount;
}

export function playTrick(state) {
  const m = state.match;
  if (!m || m.over || !m.selected.length) return null;
  const relics = state.campaign.relics;
  const keeper = KEEPERS[m.keeperIndex];
  const phase = PHASES[phaseFor(m.keeperLife, m.keeperMax)];
  const mine = selectedCards(m);
  const yourPlay = playTotals(mine, relics, m.mode.highWins, true);
  const answer = chooseKeeperPlay(m.keeperHand, yourPlay, m.mode, phase, keeper, state.rng);
  const res = resolveTotals(yourPlay, answer.totals, m.mode.highWins);
  const stats = state.stats;
  const comboName = yourPlay.combo.name;
  if (comboName.startsWith('RUN')) stats.runs++;
  if (comboName.includes('PAIR')) stats.pairs++;
  if (comboName.startsWith('SUIT')) stats.suitCombos++;
  for (const c of mine) {
    if (c.family === 'feather') stats.feathers++;
    if (c.family === 'toll') stats.tolls++;
    if (c.family === 'anchor') stats.anchors++;
    if (c.family === 'swap') stats.swaps++;
  }
  let damage = 0, gain = 0;
  if (res.winner === 'you') {
    damage = damageFor(res.diff, yourPlay.mult, m.chain, relics);
    m.keeperLife = Math.max(0, m.keeperLife - damage);
    gain = potGain(damage, m.mode, relics);
    state.pot += gain;
    m.chain++;
    stats.tricksWon++;
    stats.bestChain = Math.max(stats.bestChain, m.chain);
    stats.biggestHit = Math.max(stats.biggestHit, damage);
    if (relics.includes('mending-thread')) m.yourLife = Math.min(m.yourMax, m.yourLife + 2);
    m.lastMath = `${m.mode.highWins ? 'OVER' : 'UNDER'} BY ${res.diff} x ${comboName} x${yourPlay.mult} x CHAIN x${chainMult(m.chain - 1, relics)} = ${damage} DAMAGE · +${fmt(gain)} POT`;
    m.lastLine = `Your ${comboName} total ${res.myTotal} beats ${res.theirTotal}. ${keeper.name} pays ${damage}.`;
  } else if (res.winner === 'keeper') {
    let bonus = phase.bonus;
    if (relics.includes('keepers-debt')) bonus = Math.floor(bonus / 2);
    damage = damageFor(-res.diff, answer.totals.mult, 0, []) + bonus;
    m.yourLife = Math.max(0, m.yourLife - damage);
    const halved = Math.floor(state.pot / 2);
    m.lastMath = `${keeper.name.toUpperCase()} ${m.mode.highWins ? 'OVER' : 'UNDER'} BY ${-res.diff} x${answer.totals.mult} + ${phase.name} ${bonus} = ${damage} DAMAGE · POT HALVED ${fmt(state.pot)} TO ${fmt(halved)}`;
    state.pot = halved;
    if (relics.includes('second-bell') && !m.secondBellUsed) { m.secondBellUsed = true; m.lastLine += ' Second Bell keeps your chain.'; }
    else m.chain = 0;
    stats.tricksLost++;
    m.lastLine = `${keeper.name} answers ${res.theirTotal} to your ${res.myTotal}. You take ${damage}.`;
  } else {
    m.lastMath = `TIED AT ${res.myTotal}. NO DAMAGE, CHAIN HOLDS AT ${m.chain}.`;
    m.lastLine = `Dead level at ${res.myTotal}. The stall holds its breath.`;
  }
  // Discard played cards, draw back up.
  m.discard.push(...mine, ...answer.cards);
  m.yourHand = m.yourHand.filter((c) => !mine.includes(c));
  m.keeperHand = m.keeperHand.filter((c) => !answer.cards.includes(c));
  m.selected = [];
  m.trick++;
  const finished = m.keeperLife <= 0 || m.yourLife <= 0 || m.trick > m.mode.tricks;
  if (finished) finishMatch(state);
  else { drawUp(state, m.yourHand, m.mode.hand); drawUp(state, m.keeperHand, m.mode.hand); }
  return { res, damage, gain, yourPlay, answer };
}

export function finishMatch(state) {
  const m = state.match;
  m.over = true;
  m.won = m.keeperLife <= 0 || (m.yourLife > 0 && m.keeperLife < m.yourLife && m.trick > m.mode.tricks && m.keeperLife <= m.yourLife);
  if (m.yourLife <= 0) m.won = false;
  if (m.keeperLife <= 0) m.won = true;
  if (m.won) {
    state.stats.matchesWon++;
    recordWin(state.campaign, m.keeperIndex, draftFor(m.keeperIndex, state.campaign.relics));
  } else {
    state.stats.matchesLost++;
    state.lastDefeat = { keeperIndex: m.keeperIndex, trick: Math.min(m.trick - 1, m.mode.tricks),
      line: m.lastLine };
  }
  state.screen = 'verdict';
}
