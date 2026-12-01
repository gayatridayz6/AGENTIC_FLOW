import React from 'react';
import products from '../data/products';
import ProductCard from './ProductCard';

export default function ProductList() {
  return (
    <section aria-label="Product catalog">
      <h2>Kids Products</h2>
      <ul className="product-list">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
