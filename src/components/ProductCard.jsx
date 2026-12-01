import React from 'react';
import AddToCartButton from './AddToCartButton';
import { formatPrice } from '../utils/priceUtils';

export default function ProductCard({ product }) {
  return (
    <li className="product-card" data-testid={`product-${product.id}`}>
      <img className="product-image" src={product.image} alt={product.title} width="240" height="180" />
      <h3 className="product-title">{product.title}</h3>
      <p className="product-price">{formatPrice(product.price)}</p>
      <AddToCartButton product={product} />
    </li>
  );
}
