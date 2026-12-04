import { useDispatch } from 'react-redux';
import { addItem } from '../store/cartSlice';
import formatPrice from '../services/formatPrice';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  return (
    <li className="product-card" data-testid="product-card">
      <img src={product.image} alt={product.imageAlt} width="120" height="120" />
      <h3>{product.title}</h3>
      <p>{formatPrice(product.priceCents)}</p>
      <button type="button" onClick={() => dispatch(addItem(product.id))}>
        Add to Cart
      </button>
    </li>
  );
}
