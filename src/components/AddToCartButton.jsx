import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { addLocalItem } from '../store/cartSlice';

export default function AddToCartButton({ product }) {
  const dispatch = useDispatch();
  if (!product) return null;

  const handleClick = () => {
    dispatch(addLocalItem(product.id));
    toast.success('Added to cart');
  };

  return (
    <button type="button" className="add-to-cart" onClick={handleClick} aria-label={`Add ${product.name} to cart`}>
      Add to Cart
    </button>
  );
}
