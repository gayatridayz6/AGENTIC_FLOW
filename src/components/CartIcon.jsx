import { useSelector } from 'react-redux';
import { selectCartCount } from '../store/cartSlice';

export default function CartIcon() {
  const count = useSelector(selectCartCount);
  return (
    <div className="cart-icon" role="status" aria-live="polite" aria-label={`Cart with ${count} items`}>
      <span aria-hidden="true">Cart</span>
      <span className="cart-count" data-testid="cart-count">{count}</span>
    </div>
  );
}
