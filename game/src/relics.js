// Twelve relics: deck upgrades drafted between keepers. Each one really
// changes the maths in combos.js / engine.js; the tray on screen is your build.
export const RELICS = [
  { id: 'brass-feather', name: 'Brass Feather', icon: 'feather', rule: 'Your total -1 every trick' },
  { id: 'inkwell', name: 'Bottomless Inkwell', icon: 'ink', rule: '+2 ink every trick' },
  { id: 'chain-link', name: 'Chain Link', icon: 'chain', rule: 'Chain multiplier rises twice as fast' },
  { id: 'mending-thread', name: 'Mending Thread', icon: 'thread', rule: 'Heal 2 life when you win a trick' },
  { id: 'gilded-pot', name: 'Gilded Pot', icon: 'pot', rule: 'Pot gains +25%' },
  { id: 'low-lantern', name: 'Low Lantern', icon: 'lantern', rule: 'Runs total 1 lower' },
  { id: 'pair-scales', name: 'Pair of Scales', icon: 'scales', rule: 'Pairs and twin pairs hit x+1' },
  { id: 'suit-ribbon', name: 'Suit Ribbon', icon: 'ribbon', rule: 'Suit combos hit x+1' },
  { id: 'toll-hammer', name: 'Toll Hammer', icon: 'hammer', rule: 'Toll Bell shifts by 5, not 3' },
  { id: 'iron-anchor', name: 'Iron Anchor', icon: 'anchor', rule: 'Anchor caps your total at 5' },
  { id: 'keepers-debt', name: "Keeper's Debt", icon: 'debt', rule: 'Keeper phase bonus is halved' },
  { id: 'second-bell', name: 'Second Bell', icon: 'bell', rule: 'First loss each match keeps your chain' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);
export const RELIC_COUNT = RELICS.length; // 12

// The draft after beating keeper n: three relics, rotating through the shelf,
// never offering one you already own.
export function draftFor(keeperIndex, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  if (!pool.length) return [];
  const start = (keeperIndex * 3) % pool.length;
  const out = [];
  for (let i = 0; i < Math.min(3, pool.length); i++) out.push(pool[(start + i) % pool.length]);
  return out;
}
