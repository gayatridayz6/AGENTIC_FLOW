import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart, formatPrice } from '../services/cartService';
import { openDrawer } from '../store/cartSlice';

/** Demo product tile so the cart can be exercised end to end. */
export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const [size, setSize] = useState(product.sizes[0] || '');
  const [color, setColor] = useState(product.colors[0] || '');

  const handleAdd = () => {
    const variant = {};
    if (product.sizes.length > 0) variant.size = size;
    if (product.colors.length > 0) variant.color = color;
    addToCart(dispatch, product.id, variant, 1);
    dispatch(openDrawer());
  };

  return (
    <li className="product-card">
      <img className="product-card__image" src={product.image} alt={product.title} width="120" height="120" />
      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__price">{formatPrice(product.priceCents)}</p>

      {product.sizes.length > 0 && (
        <label className="field">
          <span>Size</span>
          <select value={size} onChange={(event) => setSize(event.target.value)}>
            {product.sizes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )}
      {product.colors.length > 0 && (
        <label className="field">
          <span>Color</span>
          <select value={color} onChange={(event) => setColor(event.target.value)}>
            {product.colors.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )}

      <button
        type="button"
        className="btn btn--primary"
        onClick={handleAdd}
        aria-label={`Add ${product.title} to cart`}
      >
        Add to Cart
      </button>
    </li>
  );
}
