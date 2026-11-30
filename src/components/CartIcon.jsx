import { useSelector } from 'react-redux';
import { selectCartCount } from '../utils/cartSelectors';

export default function CartIcon() {
  const count = useSelector(selectCartCount);
  return (
    <div className="cart-icon">
      <span aria-hidden="true">Cart</span>{' '}
      <span className="cart-count" aria-label={`Cart items: ${count}`}>
        {count}
      </span>
    </div>
  );
}
