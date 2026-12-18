// Six suits, told apart by colour AND shape: coin, bell, leaf, wave, star, key.
export const SUITS = [
  { id: 'coin', name: 'Coin', shape: 'coin', color: '#e8a812', dark: '#8a5c00', paper: '#fff3cf' },
  { id: 'bell', name: 'Bell', shape: 'bell', color: '#e4572e', dark: '#93300f', paper: '#ffe3d6' },
  { id: 'leaf', name: 'Leaf', shape: 'leaf', color: '#2e9e4f', dark: '#14532d', paper: '#dcf5e3' },
  { id: 'wave', name: 'Wave', shape: 'wave', color: '#2470c9', dark: '#123f74', paper: '#dbeafe' },
  { id: 'star', name: 'Star', shape: 'star', color: '#8b3fc9', dark: '#4c1d95', paper: '#f0e2ff' },
  { id: 'key', name: 'Key', shape: 'key', color: '#d92b4f', dark: '#7f1d2d', paper: '#ffe0e8' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id) || SUITS[0];
export const RANK_NAMES = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen'];
