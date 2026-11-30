import AddToCartButton from './AddToCartButton';
import { formatPrice } from '../utils/priceFormatter';

export default function ProductCard({ product }) {
  return (
    <li className="product-card">
      <img src={product.image} alt={product.title} width="120" height="120" />
      <h3 className="product-title">{product.title}</h3>
      <p className="product-price">{formatPrice(product.priceCents)}</p>
      <AddToCartButton product={product} />
    </li>
  );
}
