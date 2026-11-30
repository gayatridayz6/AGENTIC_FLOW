import { useSelector } from 'react-redux';
import { selectCartLines, selectCartTotalCents } from '../store/cartSlice';
import { formatCents } from '../utils/money';

export default function CartSummary({ products }) {
  const lines = useSelector((state) => selectCartLines(state, products));
  const totalCents = useSelector((state) => selectCartTotalCents(state, products));

  return (
    <section className="cart-summary" aria-label="Cart summary">
      <h2>Cart summary</h2>
      {lines.length === 0 ? (
        <p className="cart-empty">Your cart is empty</p>
      ) : (
        <ul className="cart-lines">
          {lines.map((line) => (
            <li key={line.productId} className="cart-line">
              <span className="cart-line-name">{line.name}</span>
              <span className="cart-line-qty">x {line.quantity}</span>
              <span className="cart-line-total">{formatCents(line.lineCents)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="cart-total" aria-live="polite">
        Total: <span data-testid="cart-total">{formatCents(totalCents)}</span>
      </p>
    </section>
  );
}
