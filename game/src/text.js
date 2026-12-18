// Canvas text that always fits its box: shrink until measured width fits.
export function fitText(ctx, text, x, y, maxWidth, size, opts = {}) {
  const { weight = 800, family = 'Georgia, "Times New Roman", serif', color = '#1c1917',
    align = 'left', min = 11 } = opts;
  let s = size;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  while (s > min) {
    ctx.font = `${weight} ${s}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    s -= 1;
  }
  ctx.font = `${weight} ${s}px ${family}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return s;
}
export const SANS = '"Trebuchet MS", Verdana, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
