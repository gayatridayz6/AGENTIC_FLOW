import { getProducts } from '../services/productService';
import ProductCard from './ProductCard';

export default function ProductCatalog() {
  const products = getProducts();
  return (
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading">Product Catalog</h2>
      <ul className="product-list" style={{ listStyle: 'none', padding: 0, display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
