import { useDispatch } from 'react-redux';
import { addItem } from '../store/cartSlice';

export default function AddToCartButton({ product }) {
  const dispatch = useDispatch();
  return (
    <button
      type="button"
      className="add-to-cart"
      aria-label={`Add ${product.title} to cart`}
      onClick={() => dispatch(addItem(product.id))}
    >
      Add to Cart
    </button>
  );
}
