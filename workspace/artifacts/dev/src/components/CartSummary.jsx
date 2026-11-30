import { useSelector } from 'react-redux';
import { selectCartItems, selectCartTotalCents } from '../utils/cartSelectors';
import { formatPrice } from '../utils/priceFormatter';

export default function CartSummary() {
  const items = useSelector(selectCartItems);
  const totalCents = useSelector(selectCartTotalCents);
  return (
    <section className="cart-summary" aria-labelledby="cart-heading">
      <h2 id="cart-heading">Cart Summary</h2>
      {items.length === 0 ? (
        <p className="cart-empty">Your cart is empty.</p>
      ) : (
        <ul className="cart-lines">
          {items.map((line) => (
            <li key={line.id} className="cart-line">
              <span className="cart-line-title">{line.title}</span>
              <span className="cart-line-unit">{formatPrice(line.unitPriceCents)}</span>
              <span className="cart-line-qty">Qty: {line.quantity}</span>
              <span className="cart-line-total">{formatPrice(line.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="cart-total">
        Total: <strong>{formatPrice(totalCents)}</strong>
      </p>
    </section>
  );
}
