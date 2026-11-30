import { isSafeImageUrl } from '../utils/validators';
import { toCents, formatCents } from '../utils/money';
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product }) {
  if (!product) return null;
  const safeImage = isSafeImageUrl(product.imageUrl);
  return (
    <li className="product-card" data-testid="product-card">
      {safeImage ? (
        <img className="product-image" src={product.imageUrl} alt={product.name} loading="lazy" width="120" height="120" />
      ) : (
        <div className="product-image placeholder" data-testid="image-placeholder" aria-hidden="true" />
      )}
      <h3 className="product-title">{product.name}</h3>
      <p className="product-price">{formatCents(toCents(product.price))}</p>
      <AddToCartButton product={product} />
    </li>
  );
}
