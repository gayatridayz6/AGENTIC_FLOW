// The only place that converts integer cents to a decimal display string (A7).
export function formatPrice(cents) {
  const value = Number.isInteger(cents) ? cents : 0;
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const whole = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, '0');
  return `${sign}$${whole}.${fraction}`;
}

export default formatPrice;
