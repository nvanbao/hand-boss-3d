// Limit total fragments on large monitors as well as high-DPI phones.
export function renderRatio(width, height, dpr = 1, reduced = false, high = false) {
  const budget = reduced ? 850000 : high ? 2470000 : 1550000;
  return Math.min(dpr || 1, reduced ? 1 : high ? 2 : 1.5, Math.sqrt(budget / (width * height)));
}
