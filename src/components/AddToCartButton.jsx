import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { addToCart, resetAddStatus, selectAddStatus } from '../store/cartSlice';
import { GENERIC_ERROR_MESSAGE } from '../services/cartService';

export const ADDED_DURATION_MS = 2000;
export const SUCCESS_MESSAGE = 'Item added to cart!';

// Pure helper: maps (inStock, status) to the UI state described in design.json button_states.
export function getButtonState(inStock, status) {
  if (!inStock || status === 'out_of_stock') {
    return { key: 'out_of_stock', label: 'Out of Stock', disabled: true };
  }
  switch (status) {
    case 'adding':
      return { key: 'adding', label: 'Adding...', disabled: true };
    case 'added':
      return { key: 'added', label: 'Added ✓', disabled: true };
    case 'error':
      return { key: 'error', label: 'Try again', disabled: false };
    default:
      return { key: 'idle', label: 'Add to Cart', disabled: false };
  }
}

// Static inline SVG glyphs (no user-controlled markup); decorative, hidden from assistive tech.
function CartPlusIcon() {
  return (
    <svg
      className="add-to-cart-btn__icon"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM1 2v2h2l3.6 7.6-1.4 2.4A2 2 0 0 0 7 17h12v-2H7.4l1.1-2h7.5a2 2 0 0 0 1.7-1l3.6-6.5A1 1 0 0 0 20.4 4H5.2l-.9-2H1zm11 3h2v2h2v2h-2v2h-2V9h-2V7h2V5z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="add-to-cart-btn__icon"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
    </svg>
  );
}

// Accessible name per state (design.json button_states): 'Add to cart: <product>' when idle.
function getAriaLabel(key, label, name) {
  if (key === 'idle') return `Add to cart: ${name}`;
  return `${label}: ${name}`;
}

export function AddToCartButton({ product }) {
  const dispatch = useDispatch();
  const status = useSelector(selectAddStatus(product.id));
  const { key, label, disabled } = getButtonState(product.inStock, status);

  useEffect(() => {
    if (status !== 'added') return undefined;
    const timer = setTimeout(() => dispatch(resetAddStatus(product.id)), ADDED_DURATION_MS);
    return () => clearTimeout(timer);
  }, [status, product.id, dispatch]);

  const handleClick = async () => {
    if (disabled) return;
    const result = await dispatch(addToCart({ productId: product.id, quantity: 1 }));
    if (addToCart.fulfilled.match(result)) {
      toast.success(SUCCESS_MESSAGE);
    } else if (!(result.payload && result.payload.code === 'OUT_OF_STOCK')) {
      toast.error(GENERIC_ERROR_MESSAGE);
    }
  };

  return (
    <>
      <button
        type="button"
        className={`add-to-cart-btn add-to-cart-btn--${key}`}
        disabled={disabled}
        aria-disabled={disabled}
        aria-busy={key === 'adding'}
        aria-label={getAriaLabel(key, label, product.name)}
        onClick={handleClick}
      >
        {key === 'out_of_stock' ? (
          <span className="add-to-cart-btn__text">{label}</span>
        ) : key === 'added' ? (
          <CheckIcon />
        ) : (
          <CartPlusIcon />
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {key === 'added' ? SUCCESS_MESSAGE : ''}
      </span>
    </>
  );
}

export default AddToCartButton;
