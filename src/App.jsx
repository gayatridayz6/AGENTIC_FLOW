import ProductCatalog from './components/ProductCatalog';
import CartSummary from './components/CartSummary';

export default function App() {
  return (
    <main>
      <h1>Kids Toy Store</h1>
      <ProductCatalog />
      <CartSummary />
    </main>
  );
}
