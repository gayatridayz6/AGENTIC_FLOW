import products from '../data/products';
import ProductCard from './ProductCard';

export default function ProductList() {
  return (
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading">Products</h2>
      <ul className="product-list">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
