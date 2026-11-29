import { useDispatch } from 'react-redux';
import { closeDrawer } from '../store/cartSlice';
import { navigateTo, ROUTES } from '../services/navigation';

/** Friendly empty cart message with a Continue Shopping button (AC6). */
export default function EmptyCartState() {
  const dispatch = useDispatch();

  const handleContinue = () => {
    dispatch(closeDrawer());
    navigateTo(ROUTES.HOME);
  };

  return (
    <div className="empty-cart" data-testid="empty-cart">
      <div className="empty-cart__art" aria-hidden="true">
        🧸
      </div>
      <h3 className="empty-cart__title">Your cart is empty!</h3>
      <p className="empty-cart__text">Let&apos;s find some fun things to put in it.</p>
      <button type="button" className="btn btn--primary" onClick={handleContinue}>
        Continue Shopping
      </button>
    </div>
  );
}
