// Money helpers: all arithmetic is done in integer cents; format only at the edge.

export function toCents(price) {
  const n = Number(price);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

export function formatCents(cents) {
  const n = Number(cents);
  if (!Number.isFinite(n) || n < 0) return '$0.00';
  return `$${(Math.round(n) / 100).toFixed(2)}`;
}

export function sumCents(lines) {
  if (!Array.isArray(lines)) return 0;
  return lines.reduce((total, line) => {
    const c = Number(line && line.lineCents);
    return total + (Number.isFinite(c) && c > 0 ? Math.round(c) : 0);
  }, 0);
}
