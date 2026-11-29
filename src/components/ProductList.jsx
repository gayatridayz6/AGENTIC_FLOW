import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';

/** Demo product list (the shopping context behind the cart drawer). */
export default function ProductList() {
  return (
    <section aria-labelledby="products-title">
      <h1 id="products-title" className="page-title">
        Fun Stuff for Kids ✨
      </h1>
      <ul className="product-grid">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
