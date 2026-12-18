// Twelve stall-keepers on the campaign ladder, each with a stall, a temper
// curve, a face, and a way of haggling. Beat one to unlock the next stall.
export const KEEPERS = [
  { name: 'Nana Buttons', stall: 'Button & Thread Stall', life: 54, caution: 0.2, hue: '#e8a812', skin: '#8d5524', hair: 'bun', hairColor: '#e5e7eb', extra: 'glasses', line: 'Mind the pins, dear.' },
  { name: 'Pip the Porter', stall: 'Crate & Rope Corner', life: 56, caution: 0.3, hue: '#2470c9', skin: '#c68642', hair: 'cap', hairColor: '#1e3a8a', extra: 'none', line: 'Heavy loads, light totals!' },
  { name: 'Madame Vela', stall: 'Candle & Wick Booth', life: 58, caution: 0.35, hue: '#8b3fc9', skin: '#f1c27d', hair: 'long', hairColor: '#312e81', extra: 'earring', line: 'The flame counts low.' },
  { name: 'Brother Quill', stall: 'Ink & Ledger Desk', life: 60, caution: 0.45, hue: '#334155', skin: '#ffdbac', hair: 'bald', hairColor: '#111827', extra: 'glasses', line: 'Every point is written down.' },
  { name: 'Auntie Saffron', stall: 'Spice Mountain Stall', life: 62, caution: 0.4, hue: '#e4572e', skin: '#7c4a21', hair: 'wrap', hairColor: '#dc2626', extra: 'earring', line: 'Taste first, pay after!' },
  { name: 'Captain Brine', stall: 'Salt & Sail Chandlery', life: 64, caution: 0.5, hue: '#0e7490', skin: '#e0ac69', hair: 'beard', hairColor: '#f8fafc', extra: 'hat', line: 'Low tide wins, sailor.' },
  { name: 'The Widow Lark', stall: 'Songbird Cage Row', life: 66, caution: 0.55, hue: '#2e9e4f', skin: '#f1c27d', hair: 'bun', hairColor: '#78350f', extra: 'earring', line: 'My birds sing the low notes.' },
  { name: 'Sister Solace', stall: 'Herb & Poultice Stall', life: 72, caution: 0.6, hue: '#0e9488', skin: '#8d5524', hair: 'wrap', hairColor: '#0f766e', extra: 'none', line: 'A small dose cuts deep.' },
  { name: 'Professor Marrow', stall: 'Bone & Brass Reliquary', life: 74, caution: 0.65, hue: '#b45309', skin: '#ffdbac', hair: 'wild', hairColor: '#f8fafc', extra: 'glasses', line: 'Fascinating. Under by four?' },
  { name: 'Kingfisher Kate', stall: 'River Pearl Counter', life: 78, caution: 0.7, hue: '#0284c7', skin: '#c68642', hair: 'long', hairColor: '#082f49', extra: 'earring', line: 'Dive low or go home.' },
  { name: 'The Night Auditor', stall: 'Midnight Accounts Office', life: 82, caution: 0.8, hue: '#4c1d95', skin: '#e0ac69', hair: 'hood', hairColor: '#1e1b4b', extra: 'none', line: 'Your ledger does not balance.' },
  { name: 'Mother Abacus', stall: 'The First Stall, Always', life: 88, caution: 0.9, hue: '#be185d', skin: '#7c4a21', hair: 'bun', hairColor: '#111827', extra: 'glasses', line: 'Count again, child. Lower.' },
];
export const KEEPER_COUNT = KEEPERS.length; // 12

// Three temper phases by life thirds: sharper answers and bonus damage.
export const PHASES = [
  { name: 'CALM', bonus: 0, sharpness: 0.35 },
  { name: 'HAGGLING', bonus: 2, sharpness: 0.55 },
  { name: 'FURIOUS', bonus: 4, sharpness: 0.78 },
];
export function phaseFor(life, maxLife) {
  const frac = maxLife > 0 ? life / maxLife : 0;
  if (frac > 2 / 3) return 0;
  if (frac > 1 / 3) return 1;
  return 2;
}
