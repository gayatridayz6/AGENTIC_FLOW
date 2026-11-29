import { useDispatch, useSelector } from 'react-redux';
import { closeDrawer, openDrawer, selectDrawerOpen, selectItemCount } from '../store/cartSlice';
import { describeCartCount } from '../services/cartService';

/** Cart icon button with a live item-count badge. Toggles the drawer (AC1). */
export default function CartIcon() {
  const dispatch = useDispatch();
  const count = useSelector(selectItemCount);
  const isOpen = useSelector(selectDrawerOpen);

  const handleClick = () => {
    dispatch(isOpen ? closeDrawer() : openDrawer());
  };

  return (
    <button
      type="button"
      className="cart-icon"
      onClick={handleClick}
      aria-label={describeCartCount(count)}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      data-testid="cart-icon"
    >
      <span className="cart-icon__glyph" aria-hidden="true">
        🛒
      </span>
      {count > 0 && (
        <span className="cart-icon__badge" data-testid="cart-badge" aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
