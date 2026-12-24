// Limit total fragments on large monitors as well as high-DPI phones.
export function renderRatio(width, height, dpr = 1, reduced = false) {
  const budget = reduced ? 850000 : 1550000;
  return Math.min(dpr || 1, reduced ? 1 : 1.5, Math.sqrt(budget / (width * height)));
}
