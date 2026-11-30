import ProductCard from './ProductCard';

export default function ProductList({ products }) {
  const list = Array.isArray(products) ? products : [];
  return (
    <section className="product-list-section" aria-label="Product catalog">
      <ul className="product-list">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </ul>
    </section>
  );
}
