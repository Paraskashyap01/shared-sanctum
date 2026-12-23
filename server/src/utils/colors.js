/* Palette of high-contrast presence colours that read well on the dark arcane theme. */
export const PRESENCE_COLORS = [
  '#ff5e3a',
  '#ffb347',
  '#e63946',
  '#f4d35e',
  '#9b5de5',
  '#00bbf9',
  '#00f5d4',
  '#f15bb5',
  '#8ac926',
  '#ff924c',
];

export function colorForSeed(seed) {
  let hash = 0;
  for (const ch of String(seed)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PRESENCE_COLORS[hash % PRESENCE_COLORS.length];
}