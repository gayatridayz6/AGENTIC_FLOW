import { useDispatch } from 'react-redux';
import { changeQuantity } from '../services/cartService';
import { MAX_QTY, MIN_QTY } from '../utils/validators';

/** "+" / "-" buttons with a read-only quantity display (AC4). */
export default function QuantityControl({ item }) {
  const dispatch = useDispatch();
  const atMin = item.quantity <= MIN_QTY;
  const atMax = item.quantity >= MAX_QTY;

  return (
    <div className="qty" role="group" aria-label={`Quantity for ${item.title}`}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => changeQuantity(dispatch, item, -1)}
        disabled={atMin}
        aria-label={`Decrease quantity of ${item.title}`}
      >
        <span aria-hidden="true">&minus;</span>
      </button>
      <output className="qty__value" aria-live="polite" data-testid={`qty-${item.id}`}>
        {item.quantity}
      </output>
      <button
        type="button"
        className="qty__btn"
        onClick={() => changeQuantity(dispatch, item, 1)}
        disabled={atMax}
        aria-label={`Increase quantity of ${item.title}`}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
