import { useSelector } from 'react-redux';
import { selectCartItems, selectCartCount, selectCartTotal } from '../store/cartSelectors';
import formatPrice from '../services/formatPrice';

export default function CartSummary() {
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const totalCents = useSelector(selectCartTotal);

  return (
    <section aria-labelledby="cart-heading">
      <h2 id="cart-heading">Cart Summary</h2>
      <p aria-live="polite" data-testid="cart-count">
        Cart items: {count}
      </p>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul aria-label="Cart items">
            {items.map((item) => (
              <li key={item.productId}>
                {item.title} x {item.quantity} - {formatPrice(item.lineCents)}
              </li>
            ))}
          </ul>
          <p data-testid="cart-total">Total: {formatPrice(totalCents)}</p>
        </>
      )}
    </section>
  );
}
