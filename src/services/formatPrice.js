const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// Converts integer cents to a display currency string.
export default function formatPrice(cents) {
  const value = Number.isFinite(cents) ? cents : 0;
  return formatter.format(value / 100);
}
