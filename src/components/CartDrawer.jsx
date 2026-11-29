import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  closeDrawer,
  selectCartItems,
  selectDrawerOpen,
  selectStorageWarning,
} from '../store/cartSlice';
import CartItemRow from './CartItemRow';
import CartSummary from './CartSummary';
import EmptyCartState from './EmptyCartState';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Slide-out cart drawer with dialog semantics, focus trap, Escape to close and
 * focus restoration (AC1, AC2, AC6, AC7).
 */
export default function CartDrawer() {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectDrawerOpen);
  const items = useSelector(selectCartItems);
  const storageWarning = useSelector(selectStorageWarning);
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    if (closeButtonRef.current) closeButtonRef.current.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dispatch(closeDrawer());
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  return (
    <div className="drawer-root">
      <div
        className="drawer-backdrop"
        data-testid="drawer-backdrop"
        onClick={() => dispatch(closeDrawer())}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        data-testid="cart-drawer"
      >
        <header className="drawer__header">
          <h2 id="cart-drawer-title" className="drawer__title">
            Your Cart 🛒
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="drawer__close"
            onClick={() => dispatch(closeDrawer())}
            aria-label="Close cart"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </header>

        {storageWarning && (
          <p className="drawer__notice" role="status">
            We couldn&apos;t save your cart on this device, so it may be empty next time.
          </p>
        )}

        <div className="drawer__body">
          {items.length === 0 ? (
            <EmptyCartState />
          ) : (
            <ul className="cart-list" aria-label="Items in your cart">
              {items.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}
            </ul>
          )}
        </div>

        <footer className="drawer__footer">
          <CartSummary />
        </footer>
      </aside>
    </div>
  );
}
