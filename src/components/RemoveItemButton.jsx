import { useDispatch } from 'react-redux';
import { removeFromCart } from '../services/cartService';

/** Trash-icon button that removes one line item (AC5). */
export default function RemoveItemButton({ item }) {
  const dispatch = useDispatch();

  return (
    <button
      type="button"
      className="remove-btn"
      onClick={() => removeFromCart(dispatch, item.id)}
      aria-label={`Remove ${item.title}`}
    >
      <span aria-hidden="true">🗑️</span>
      <span className="remove-btn__text">Remove</span>
    </button>
  );
}
