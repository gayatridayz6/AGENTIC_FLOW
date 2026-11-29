import { useDispatch, useSelector } from 'react-redux';
import { closeDrawer, selectCartTotal, selectItemCount } from '../store/cartSlice';
import { formatPrice } from '../services/cartService';
import { navigateTo, ROUTES } from '../services/navigation';

/** Drawer footer: total price and the Proceed to Checkout button (AC4, AC7). */
export default function CartSummary() {
  const dispatch = useDispatch();
  const totalCents = useSelector(selectCartTotal);
  const count = useSelector(selectItemCount);
  const isEmpty = count === 0;

  const handleCheckout = () => {
    if (isEmpty) return;
    dispatch(closeDrawer());
    navigateTo(ROUTES.CHECKOUT);
  };

  return (
    <div className="cart-summary">
      <p className="cart-summary__total">
        <span>Total</span>
        <strong data-testid="cart-total" aria-live="polite">
          {formatPrice(totalCents)}
        </strong>
      </p>
      <button
        type="button"
        className="btn btn--cta"
        onClick={handleCheckout}
        disabled={isEmpty}
        aria-disabled={isEmpty}
      >
        Proceed to Checkout
      </button>
    </div>
  );
}
